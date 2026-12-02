import { RowDataPacket, ResultSetHeader } from 'mysql2';

import { pool } from '../database/Database';

import {
    User,
    UserProfile,
    UpdateProfile
} from '../../domain/entities/User';

import {
    IUserRepository
} from '../../domain/repositories/IUserRepository';

export class UserRepository implements IUserRepository {

    async findByEmail(correo: string): Promise<User | null> {

        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM usuarios WHERE correo = ? LIMIT 1',
            [correo]
        );

        return rows.length > 0
            ? rows[0] as User
            : null;
    }

    async findById(id: number): Promise<UserProfile | null> {

        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT id, correo, nombre_completo,
                    telefono, cargo, zona, carne
             FROM usuarios
             WHERE id = ?`,
            [id]
        );

        return rows.length > 0
            ? rows[0] as UserProfile
            : null;
    }

    async updateProfile(
        id: number,
        profile: UpdateProfile
    ): Promise<boolean> {

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE usuarios
             SET nombre_completo = ?,
                 telefono = ?,
                 cargo = ?,
                 zona = ?
             WHERE id = ?`,
            [
                profile.nombre_completo,
                profile.telefono,
                profile.cargo,
                profile.zona,
                id
            ]
        );

        return result.affectedRows > 0;
    }
}