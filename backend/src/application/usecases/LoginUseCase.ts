import {
    IUserRepository
} from '../../domain/repositories/IUserRepository';

export interface PasswordVerifier {
    compare(password: string, hash: string): Promise<boolean>;
}

export interface TokenGenerator {
    generateToken(userId: number): string;
}

export class LoginUseCase {

    constructor(
        private userRepository: IUserRepository,
        private passwordVerifier: PasswordVerifier,
        private tokenGenerator: TokenGenerator
    ) {}

    async execute(correo: string, password: string) {

        const user = await this.userRepository.findByEmail(
            correo.trim().toLowerCase()
        );

        if (!user) {
            throw new Error('Credenciales incorrectas');
        }

        const validPassword = await this.passwordVerifier.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            throw new Error('Credenciales incorrectas');
        }

        const token = this.tokenGenerator.generateToken(user.id);

        return {
            token,
            usuario: {
                id: user.id,
                correo: user.correo,
                nombre_completo: user.nombre_completo,
                telefono: user.telefono,
                cargo: user.cargo,
                zona: user.zona,
                carne: user.carne
            }
        };
    }
}