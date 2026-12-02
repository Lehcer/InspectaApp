import { Router } from 'express';
import bcrypt from 'bcryptjs';
import path from 'node:path';

import {
    UserRepository
} from '../../infrastructure/repositories/UserRepository';

import {
    InspectionRepository
} from '../../infrastructure/repositories/InspectionRepository';

import {
    JwtService
} from '../../infrastructure/services/JwtService';

import {
    LoginUseCase
} from '../../application/usecases/LoginUseCase';

import {
    UpdateProfileUseCase
} from '../../application/usecases/UpdateProfileUseCase';

import {
    CreateInspectionUseCase
} from '../../application/usecases/CreateInspectionUseCase';

import {
    GetInspectionsUseCase
} from '../../application/usecases/GetInspectionsUseCase';

import {
    AuthController
} from '../controllers/AuthController';

import {
    ProfileController
} from '../controllers/ProfileController';

import {
    InspectionController,
    UPLOAD_DIR
} from '../controllers/InspectionController';

import {
    authMiddleware,
    AuthRequest
} from '../middleware/AuthMiddleware';

import {
    upload
} from '../middleware/UploadMiddleware';

import {
    pool
} from '../../infrastructure/database/Database';

import { RowDataPacket } from 'mysql2';

const router = Router();

// Repositorios
const userRepository = new UserRepository();

const inspectionRepository =
    new InspectionRepository();

// Servicios
const jwtService = new JwtService();

// Casos de uso
const loginUseCase = new LoginUseCase(
    userRepository,
    bcrypt,
    jwtService
);

const updateProfileUseCase =
    new UpdateProfileUseCase(userRepository);

const createInspectionUseCase =
    new CreateInspectionUseCase(
        inspectionRepository
    );

const getInspectionsUseCase =
    new GetInspectionsUseCase(
        inspectionRepository
    );

// Controladores
const authController =
    new AuthController(loginUseCase);

const profileController =
    new ProfileController(
        userRepository,
        updateProfileUseCase
    );

const inspectionController =
    new InspectionController(
        createInspectionUseCase,
        getInspectionsUseCase
    );

// Autenticacion
router.post(
    '/auth/login',
    authController.login
);

// Perfil
router.get(
    '/perfil',
    authMiddleware,
    profileController.getProfile
);

router.put(
    '/perfil',
    authMiddleware,
    profileController.updateProfile
);

// Tipos de inspeccion
router.get(
    '/tipos-inspeccion',
    authMiddleware,
    inspectionController.getTypes
);

// Listado
router.get(
    '/inspecciones',
    authMiddleware,
    inspectionController.getAll
);

// Registro
router.post(
    '/inspecciones',
    authMiddleware,
    upload.array('fotografias', 3),
    inspectionController.create
);

// Detalle
router.get(
    '/inspecciones/:id',
    authMiddleware,
    inspectionController.getById
);

// Fotografias protegidas
router.get(
    '/fotografias/:filename',
    authMiddleware,
    async (req: AuthRequest, res) => {

        try {

            const filename = String(req.params.filename);

            if (
                !/^[a-f0-9-]{36}\.(jpg|png)$/.test(filename)
            ) {
                res.status(400).json({
                    mensaje: 'Archivo invalido'
                });
                return;
            }

            const [rows] =
                await pool.execute<RowDataPacket[]>(
                    `SELECT f.ruta_imagen
                     FROM fotografias f
                     INNER JOIN inspecciones i
                        ON i.id = f.inspeccion_id
                     WHERE f.ruta_imagen = ?
                       AND i.usuario_id = ?`,
                    [filename, req.userId!]
                );

            if (!rows.length) {
                res.status(404).json({
                    mensaje: 'Fotografia no encontrada'
                });
                return;
            }

            res.sendFile(
                path.join(UPLOAD_DIR, filename)
            );

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al consultar fotografia'
            });
        }
    }
);

router.delete('/inspecciones/:id', authMiddleware, inspectionController.delete);

export default router;
