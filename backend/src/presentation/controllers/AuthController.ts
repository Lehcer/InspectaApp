import { Request, Response } from 'express';

import {
    LoginUseCase
} from '../../application/usecases/LoginUseCase';

export class AuthController {

    constructor(
        private loginUseCase: LoginUseCase
    ) {}

    login = async (req: Request, res: Response) => {

        try {

            const { correo, password } = req.body;

            if (
                typeof correo !== 'string' ||
                typeof password !== 'string' ||
                !correo.trim() ||
                !password
            ) {
                res.status(400).json({
                    mensaje: 'Correo y contraseña obligatorios'
                });
                return;
            }

            const result = await this.loginUseCase.execute(
                correo,
                password
            );

            res.status(200).json(result);

        } catch (error) {

            if (
                error instanceof Error &&
                error.message === 'Credenciales incorrectas'
            ) {
                res.status(401).json({
                    mensaje: error.message
                });
                return;
            }

            console.error(error);

            res.status(500).json({
                mensaje: 'Error interno del servidor'
            });
        }
    };
}