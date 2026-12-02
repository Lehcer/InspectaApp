import express, {
    Request,
    Response,
    NextFunction
} from 'express';

import cors from 'cors';
import multer from 'multer';

import {
    verificarConexion
} from './infrastructure/database/Database';

import apiRoutes from './presentation/routes/ApiRoutes';

const app = express();

const PORT = Number(process.env.PORT || 3001);

app.use(cors());

app.use(express.json());

app.get('/', (_req, res) => {

    res.json({
        sistema: 'InspectaApp',
        estado: 'Servidor activo',
        version: '1.0.0'
    });

});

app.use('/api', apiRoutes);

app.use((
    error: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {

    if (error instanceof multer.MulterError) {

        res.status(400).json({
            mensaje: 'Error al adjuntar fotografias',
            detalle: error.message
        });

        return;
    }

    if (
        error.message ===
        'Solo se permiten imagenes JPEG o PNG'
    ) {

        res.status(400).json({
            mensaje: error.message
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        mensaje: 'Error interno del servidor'
    });

});

async function iniciarServidor() {

    try {

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET no configurado');
        }

        await verificarConexion();

        app.listen(PORT, '0.0.0.0', () => {

            console.log('InspectaApp Backend iniciado');

            console.log(
                `Servidor: http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error(
            'Error al iniciar servidor:',
            error
        );

        process.exit(1);
    }
}

iniciarServidor();