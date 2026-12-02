export interface User {
    id: number;
    correo: string;
    password_hash: string;
    nombre_completo: string;
    telefono: string;
    cargo: string;
    zona: string;
    carne: string;
    correlativo: number;
}

export type UserProfile = Omit<
    User,
    'password_hash' | 'correlativo'
>;

export interface UpdateProfile {
    nombre_completo: string;
    telefono: string;
    cargo: string;
    zona: string;
}