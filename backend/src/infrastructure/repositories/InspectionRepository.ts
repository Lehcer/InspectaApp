import {
    RowDataPacket,
    ResultSetHeader
} from 'mysql2';

import { pool } from '../database/Database';

import {
    Inspection,
    InspectionType,
    CreateInspection
} from '../../domain/entities/Inspection';

import {
    IInspectionRepository
} from '../../domain/repositories/IInspectionRepository';

export class InspectionRepository
    implements IInspectionRepository {

    async getTypes(): Promise<InspectionType[]> {

        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT id, nombre
             FROM tipos_inspeccion
             ORDER BY nombre`
        );

        return rows as InspectionType[];
    }

    async create(
        userId: number,
        data: CreateInspection
    ): Promise<Inspection> {

        const connection = await pool.getConnection();

        let inspectionId: number;

        try {

            await connection.beginTransaction();

            const [users] =
                await connection.execute<RowDataPacket[]>(
                    `SELECT carne, correlativo
                     FROM usuarios
                     WHERE id = ?
                     FOR UPDATE`,
                    [userId]
                );

            if (!users.length) {
                throw new Error('Usuario no encontrado');
            }

            const user = users[0];

            const correlativo =
                Number(user.correlativo) + 1;

            if (correlativo > 999) {
                throw new Error('Limite de correlativos alcanzado');
            }

            const codigo =
                `INS-${user.carne}-${String(correlativo).padStart(3, '0')}`;

            const [result] =
                await connection.execute<ResultSetHeader>(
                    `INSERT INTO inspecciones (
                        usuario_id,
                        tipo_id,
                        codigo,
                        sitio,
                        fecha,
                        estado,
                        severidad,
                        observaciones,
                        seguimiento,
                        fecha_seguimiento
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        userId,
                        data.tipo_id,
                        codigo,
                        data.sitio,
                        data.fecha,
                        data.estado,
                        data.severidad,
                        data.observaciones,
                        data.seguimiento ? 1 : 0,
                        data.fecha_seguimiento
                    ]
                );

            inspectionId = result.insertId;

            for (const fotografia of data.fotografias) {

                await connection.execute(
                    `INSERT INTO fotografias (
                        inspeccion_id,
                        ruta_imagen
                    )
                    VALUES (?, ?)`,
                    [
                        inspectionId,
                        fotografia
                    ]
                );
            }

            await connection.execute(
                `UPDATE usuarios
                 SET correlativo = ?
                 WHERE id = ?`,
                [correlativo, userId]
            );

            await connection.commit();

        } catch (error) {

            await connection.rollback();

            throw error;

        } finally {

            connection.release();

        }

        const inspection = await this.findById(
            userId,
            inspectionId
        );

        if (!inspection) {
            throw new Error(
                'No se pudo recuperar la inspeccion'
            );
        }

        return inspection;
    }

    private async mapInspection(
        row: RowDataPacket
    ): Promise<Inspection> {

        const [photos] =
            await pool.execute<RowDataPacket[]>(
                `SELECT ruta_imagen
                 FROM fotografias
                 WHERE inspeccion_id = ?
                 ORDER BY id`,
                [row.id]
            );

        return {
            id: row.id,
            usuario_id: row.usuario_id,
            tipo_id: row.tipo_id,
            codigo: row.codigo,
            sitio: row.sitio,
            tipo: row.tipo,
            fecha: row.fecha,
            estado: row.estado,
            severidad: row.severidad,
            observaciones: row.observaciones,
            seguimiento: Boolean(row.seguimiento),
            fecha_seguimiento: row.fecha_seguimiento,
            fecha_creacion: row.fecha_creacion,
            fotografias: photos.map(
                photo => photo.ruta_imagen
            )
        };
    }

    async findAll(
        userId: number
    ): Promise<Inspection[]> {

        const [rows] =
            await pool.execute<RowDataPacket[]>(
                `SELECT i.*, t.nombre AS tipo
                 FROM inspecciones i
                 INNER JOIN tipos_inspeccion t
                    ON t.id = i.tipo_id
                 WHERE i.usuario_id = ?
                 ORDER BY i.fecha DESC, i.id DESC`,
                [userId]
            );

        return Promise.all(
            rows.map(row => this.mapInspection(row))
        );
    }

    async findById(
        userId: number,
        inspectionId: number
    ): Promise<Inspection | null> {

        const [rows] =
            await pool.execute<RowDataPacket[]>(
                `SELECT i.*, t.nombre AS tipo
                 FROM inspecciones i
                 INNER JOIN tipos_inspeccion t
                    ON t.id = i.tipo_id
                 WHERE i.usuario_id = ?
                   AND i.id = ?`,
                [userId, inspectionId]
            );

        if (!rows.length) {
            return null;
        }

        return this.mapInspection(rows[0]);
    }

    async delete(userId: number, inspectionId: number): Promise<string[] | null> {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            const [rows] = await connection.execute<RowDataPacket[]>(
                'SELECT id FROM inspecciones WHERE id = ? AND usuario_id = ? FOR UPDATE',
                [inspectionId, userId]);
            if (!rows.length) { await connection.rollback(); return null; }
            const [photos] = await connection.execute<RowDataPacket[]>(
                'SELECT ruta_imagen FROM fotografias WHERE inspeccion_id = ?', [inspectionId]);
            await connection.execute('DELETE FROM fotografias WHERE inspeccion_id = ?', [inspectionId]);
            await connection.execute('DELETE FROM inspecciones WHERE id = ? AND usuario_id = ?', [inspectionId, userId]);
            await connection.commit();
            return photos.map(photo => String(photo.ruta_imagen));
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally { connection.release(); }
    }
}
