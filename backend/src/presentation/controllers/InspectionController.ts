import { Response } from 'express';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

import {
    AuthRequest
} from '../middleware/AuthMiddleware';

import {
    CreateInspectionUseCase
} from '../../application/usecases/CreateInspectionUseCase';

import {
    GetInspectionsUseCase
} from '../../application/usecases/GetInspectionsUseCase';

export const UPLOAD_DIR = path.resolve(
    __dirname,
    '../../../uploads'
);

export class InspectionController {

    constructor(
        private createUseCase: CreateInspectionUseCase,
        private getUseCase: GetInspectionsUseCase
    ) {}

    getTypes = async (
        _req: AuthRequest,
        res: Response
    ) => {

        try {

            const types = await this.getUseCase.getTypes();

            res.json(types);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al consultar tipos'
            });
        }
    };

    getAll = async (
        req: AuthRequest,
        res: Response
    ) => {

        try {

            const estado = req.query.estado;
            if (estado !== undefined && estado !== 'Conforme' && estado !== 'No conforme') {
                res.status(400).json({ mensaje: 'Estado invalido' });
                return;
            }
            const inspections = await this.getUseCase.execute(req.userId!, estado);

            res.json(inspections);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al consultar inspecciones'
            });
        }
    };

    getById = async (
        req: AuthRequest,
        res: Response
    ) => {

        try {

            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {

                res.status(400).json({
                    mensaje: 'Identificador invalido'
                });

                return;
            }

            const inspection =
                await this.getUseCase.getById(
                    req.userId!,
                    id
                );

            if (!inspection) {

                res.status(404).json({
                    mensaje: 'Inspeccion no encontrada'
                });

                return;
            }

            res.json(inspection);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al consultar inspeccion'
            });
        }
    };

    create = async (
        req: AuthRequest,
        res: Response
    ) => {

        const savedFiles: string[] = [];

        let databaseStarted = false;

        try {

            const files =
                (req.files || []) as Express.Multer.File[];

            await fs.mkdir(
                UPLOAD_DIR,
                { recursive: true }
            );

            const fotografias: string[] = [];

            for (const file of files) {

                const isJpeg =
                    file.buffer.length > 3 &&
                    file.buffer[0] === 0xff &&
                    file.buffer[1] === 0xd8 &&
                    file.buffer[2] === 0xff;

                const isPng =
                    file.buffer.subarray(0, 8).equals(
                        Buffer.from([
                            137, 80, 78, 71,
                            13, 10, 26, 10
                        ])
                    );

                if (!isJpeg && !isPng) {
                    throw new Error('Imagen invalida');
                }

                const extension =
                    isPng ? '.png' : '.jpg';

                const filename =
                    randomUUID() + extension;

                const fullPath = path.join(
                    UPLOAD_DIR,
                    filename
                );

                await fs.writeFile(
                    fullPath,
                    file.buffer
                );

                savedFiles.push(fullPath);

                fotografias.push(filename);
            }

            const body = req.body;

            const inspection =
                await this.createUseCase.execute(
                    req.userId!,
                    {
                        tipo_id: Number(body.tipo_id),
                        sitio: body.sitio,
                        fecha: body.fecha,
                        estado: body.estado,
                        severidad: body.severidad || null,
                        observaciones: body.observaciones || '',
                        seguimiento: body.seguimiento === 'true',
                        fecha_seguimiento:
                            body.fecha_seguimiento || null,
                        fotografias
                    }
                );

            databaseStarted = true;

            res.status(201).json({
                mensaje: 'Inspeccion registrada correctamente',
                codigo: inspection.codigo,
                inspeccion: inspection
            });

        } catch (error) {

            const databaseError =
                error instanceof Error &&
                'code' in error;

            if (!databaseStarted && !databaseError) {

                await Promise.allSettled(
                    savedFiles.map(file => fs.unlink(file))
                );
            }

            console.error(error);

            res.status(databaseError ? 500 : 400).json({
                mensaje: databaseError
                    ? 'Error interno al registrar inspeccion'
                    : error instanceof Error
                        ? error.message
                        : 'Error al registrar inspeccion'
            });
        }
    };

    delete = async (req: AuthRequest, res: Response) => {
        try {
            const id = Number(req.params.id);
            if (!Number.isSafeInteger(id) || id <= 0) {
                res.status(400).json({ mensaje: 'Identificador invalido' }); return;
            }
            const photos = await this.getUseCase.delete(req.userId!, id);
            if (photos === null) {
                res.status(404).json({ mensaje: 'Inspeccion no encontrada' }); return;
            }
            const results = await Promise.allSettled(photos.filter(name => /^[a-f0-9-]{36}\.(jpg|png)$/.test(name)).map(name => fs.unlink(path.join(UPLOAD_DIR, name))));
            for (const result of results) if (result.status === 'rejected') console.error('Limpieza de foto:', result.reason);
            res.json({ mensaje: 'Inspeccion eliminada correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ mensaje: 'Error al eliminar inspeccion' });
        }
    };
}
