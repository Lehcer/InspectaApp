import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({
    path: path.resolve(__dirname, '../../../.env')
});

export const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,

    charset: 'utf8mb4',
    dateStrings: true,

    allowPublicKeyRetrieval:
        process.env.DB_SSH_TUNNEL === 'true'
        && process.env.DB_HOST === '127.0.0.1'
        && Number(process.env.DB_PORT) === 3307
});

export async function verificarConexion(): Promise<void> {
    const connection = await pool.getConnection();

    try {
        await connection.ping();

        console.log(
            'Conexion MySQL establecida correctamente'
        );
    } finally {
        connection.release();
    }
}