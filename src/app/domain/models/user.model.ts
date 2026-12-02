export interface User {
    id: number;
    correo: string;
    nombre_completo: string;
    telefono: string;
    cargo: string;
    zona: string;
    carne: string;
}

export interface LoginRequest {
    correo: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    usuario: User;
}

export interface UpdateProfile {
    nombre_completo: string;
    telefono: string;
    cargo: string;
    zona: string;
}