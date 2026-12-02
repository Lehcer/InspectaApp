import {
    User,
    UserProfile,
    UpdateProfile
} from '../entities/User';

export interface IUserRepository {

    findByEmail(
        correo: string
    ): Promise<User | null>;

    findById(
        id: number
    ): Promise<UserProfile | null>;

    updateProfile(
        id: number,
        profile: UpdateProfile
    ): Promise<boolean>;

}