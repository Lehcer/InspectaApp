import bcrypt from 'bcryptjs';
import { pool } from './Database';

async function seed() {

    const correo = process.env.INSPECTOR_EMAIL;
    const password = process.env.INSPECTOR_PASSWORD;
    const nombre = process.env.INSPECTOR_NOMBRE;
    const carne = process.env.INSPECTOR_CARNE;

    if (!correo || !password || !nombre || !carne) {
        throw new Error('Faltan variables del inspector');
    }

    const hash = await bcrypt.hash(password, 12);

    await pool.execute(
        `INSERT INTO usuarios
            (correo, password_hash, nombre_completo,
             cargo, carne)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            correo = correo`,
        [
            correo.trim().toLowerCase(),
            hash,
            nombre,
            'Inspector de campo',
            carne
        ]
    );

    console.log('Usuario inspector registrado correctamente');
}

seed()
    .catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());