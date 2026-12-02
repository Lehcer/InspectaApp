const db = require('../config/database');

exports.obtenerPerfil = (req, res) => {
    const usuario = db.prepare(`
        SELECT
            id,
            correo,
            nombre_completo,
            telefono,
            cargo,
            zona,
            carne
        FROM usuarios
        WHERE id = ?
    `).get(req.usuario.id);

    if (!usuario) {
        return res.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    res.json(usuario);
};

exports.actualizarPerfil = (req, res) => {
    const {
        nombre_completo,
        telefono,
        cargo,
        zona
    } = req.body;

    const campos = [
        nombre_completo,
        telefono,
        cargo,
        zona
    ];

    if (
        campos.some(
            campo =>
                typeof campo !== 'string' ||
                !campo.trim()
        )
    ) {
        return res.status(422).json({
            mensaje: 'Complete todos los campos'
        });
    }

    const resultado = db.prepare(`
        UPDATE usuarios
        SET nombre_completo = ?,
            telefono = ?,
            cargo = ?,
            zona = ?
        WHERE id = ?
    `).run(
        nombre_completo.trim(),
        telefono.trim(),
        cargo.trim(),
        zona.trim(),
        req.usuario.id
    );

    if (!resultado.changes) {
        return res.status(404).json({
            mensaje: 'Usuario no encontrado'
        });
    }

    res.json({
        mensaje: 'Perfil actualizado correctamente'
    });
};