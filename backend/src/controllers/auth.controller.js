const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = (req, res) => {
    const { correo, password } = req.body;

    if (
        typeof correo !== 'string' ||
        typeof password !== 'string' ||
        !correo.trim() ||
        !password
    ) {
        return res.status(422).json({
            mensaje: 'Correo y contraseña obligatorios'
        });
    }

    const usuario = db.prepare(`
        SELECT *
        FROM usuarios
        WHERE correo = ?
    `).get(correo.trim().toLowerCase());

    if (
        !usuario ||
        !bcrypt.compareSync(
            password,
            usuario.password_hash
        )
    ) {
        return res.status(401).json({
            mensaje: 'Credenciales incorrectas'
        });
    }

    const token = jwt.sign(
        { id: usuario.id },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        }
    );

    return res.json({
        mensaje: 'Inicio de sesión exitoso',
        token,
        usuario: {
            id: usuario.id,
            nombre_completo: usuario.nombre_completo,
            correo: usuario.correo,
            carne: usuario.carne
        }
    });
};