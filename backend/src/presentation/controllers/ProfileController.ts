import { Response } from 'express';

import {
    AuthRequest
} from '../middleware/AuthMiddleware';

import {
    IUserRepository
} from '../../domain/repositories/IUserRepository';

import {
    UpdateProfileUseCase
} from '../../application/usecases/UpdateProfileUseCase';

export class ProfileController {

    constructor(
        private userRepository: IUserRepository,
        private updateProfileUseCase: UpdateProfileUseCase
    ) {}

    getProfile = async (
        req: AuthRequest,
        res: Response
    ) => {

        try {

            const user = await this.userRepository.findById(
                req.userId!
            );

            if (!user) {
                res.status(404).json({
                    mensaje: 'Usuario no encontrado'
                });
                return;
            }

            res.status(200).json(user);

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al consultar perfil'
            });
        }
    };

    updateProfile = async (
        req: AuthRequest,
        res: Response
    ) => {

        try {

            const {
                nombre_completo,
                telefono,
                cargo,
                zona
            } = req.body;

            if (
                typeof nombre_completo !== 'string' ||
                !nombre_completo.trim() ||
                nombre_completo.length > 150 ||
                typeof telefono !== 'string' ||
                telefono.length > 20 ||
                typeof cargo !== 'string' ||
                cargo.length > 100 ||
                typeof zona !== 'string' ||
                zona.length > 100
            ) {

                res.status(400).json({
                    mensaje: 'Datos del perfil invalidos'
                });

                return;
            }

            const user = await this.updateProfileUseCase.execute(
                req.userId!,
                {
                    nombre_completo,
                    telefono,
                    cargo,
                    zona
                }
            );

            res.status(200).json({
                mensaje: 'Perfil actualizado correctamente',
                usuario: user
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                mensaje: 'Error al actualizar perfil'
            });
        }
    };
}