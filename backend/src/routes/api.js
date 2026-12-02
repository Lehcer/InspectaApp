const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const db = require('../config/database');

const authController = require(
    '../controllers/auth.controller'
);

const perfilController = require(
    '../controllers/perfil.controller'
);

router.post('/auth/login', authController.login);

router.use(auth);

router.get(
    '/perfil',
    perfilController.obtenerPerfil
);

router.put(
    '/perfil',
    perfilController.actualizarPerfil
);

router.get('/tipos-inspeccion', (req, res) => {
    const tipos = db.prepare(`
        SELECT id, nombre
        FROM tipos_inspeccion
        ORDER BY id
    `).all();

    res.json(tipos);
});

module.exports = router;