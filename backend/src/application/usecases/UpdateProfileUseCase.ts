import {
    IUserRepository
} from '../../domain/repositories/IUserRepository';

import {
    UpdateProfile
} from '../../domain/entities/User';

export class UpdateProfileUseCase {

    constructor(
        private userRepository: IUserRepository
    ) {}

    async execute(id: number, profile: UpdateProfile) {

        if (!profile.nombre_completo?.trim()) {
            throw new Error('El nombre es obligatorio');
        }

        const updated = await this.userRepository.updateProfile(
            id,
            profile
        );

        if (!updated) {
            throw new Error('Usuario no encontrado');
        }

        return await this.userRepository.findById(id);
    }
}