import {
    Request,
    Response,
    NextFunction
} from 'express';

import {
    JwtService
} from '../../infrastructure/services/JwtService';

export interface AuthRequest extends Request {
    userId?: number;
}

const jwtService = new JwtService();

export function authMiddleware(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void {

    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {

        res.status(401).json({
            mensaje: 'Token requerido'
        });

        return;
    }

    try {

        const token = authorization.substring(7);

        const payload = jwtService.verifyToken(token);

        req.userId = payload.id;

        next();

    } catch {

        res.status(401).json({
            mensaje: 'Token invalido o expirado'
        });
    }
}