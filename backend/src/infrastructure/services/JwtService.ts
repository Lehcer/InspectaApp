import jwt, { SignOptions } from 'jsonwebtoken';

export class JwtService {

    private getSecret(): string {

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error('JWT_SECRET no configurado');
        }

        return secret;
    }

    generateToken(userId: number): string {

        const options: SignOptions = {
            expiresIn: (
                process.env.JWT_EXPIRES_IN || '24h'
            ) as SignOptions['expiresIn']
        };

        return jwt.sign(
            { id: userId },
            this.getSecret(),
            options
        );
    }

    verifyToken(token: string): { id: number } {

        const payload = jwt.verify(
            token,
            this.getSecret()
        );

        if (
            typeof payload === 'string' ||
            typeof payload.id !== 'number'
        ) {
            throw new Error('Token invalido');
        }

        return { id: payload.id };
    }
}