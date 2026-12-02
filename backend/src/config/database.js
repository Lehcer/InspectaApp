const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '../../data');

fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(
    path.join(dataDir, 'inspectaapp.db')
);

db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        correo TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        nombre_completo TEXT NOT NULL,
        telefono TEXT DEFAULT '',
        cargo TEXT DEFAULT 'Inspector de campo',
        zona TEXT DEFAULT '',
        carne TEXT NOT NULL,
        correlativo INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tipos_inspeccion (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS inspecciones (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        tipo_id INTEGER NOT NULL,
        codigo TEXT NOT NULL,
        sitio TEXT NOT NULL,
        fecha TEXT NOT NULL,
        estado TEXT NOT NULL CHECK (
            estado IN ('Conforme', 'No conforme')
        ),
        severidad TEXT CHECK (
            severidad IN ('Baja', 'Media', 'Alta', 'Crítica')
        ),
        observaciones TEXT,
        seguimiento INTEGER NOT NULL DEFAULT 0,
        fecha_seguimiento TEXT,
        fecha_creacion TEXT DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(usuario_id, codigo),

        FOREIGN KEY (usuario_id)
            REFERENCES usuarios(id),

        FOREIGN KEY (tipo_id)
            REFERENCES tipos_inspeccion(id)
    );

    CREATE TABLE IF NOT EXISTS fotografias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        inspeccion_id INTEGER NOT NULL,
        ruta_imagen TEXT NOT NULL,

        FOREIGN KEY (inspeccion_id)
            REFERENCES inspecciones(id)
            ON DELETE CASCADE
    );
`);

const tipos = [
    'Extintores',
    'Instalaciones eléctricas',
    'Bodegas',
    'Maquinaria'
];

const insertarTipo = db.prepare(`
    INSERT OR IGNORE INTO tipos_inspeccion (nombre)
    VALUES (?)
`);

for (const tipo of tipos) {
    insertarTipo.run(tipo);
}

const correo = process.env.INSPECTOR_EMAIL;
const password = process.env.INSPECTOR_PASSWORD;
const carne = process.env.INSPECTOR_CARNE;

if (
    !correo ||
    !password ||
    password === 'REEMPLAZAR_CON_PASSWORD' ||
    !/^\d{4}$/.test(carne || '')
) {
    throw new Error(
        'Configura correctamente el inspector en .env'
    );
}

const usuario = db.prepare(`
    SELECT id FROM usuarios WHERE correo = ?
`).get(correo);

if (!usuario) {
    const hash = bcrypt.hashSync(password, 12);

    db.prepare(`
        INSERT INTO usuarios (
            correo,
            password_hash,
            nombre_completo,
            carne
        )
        VALUES (?, ?, ?, ?)
    `).run(
        correo,
        hash,
        process.env.INSPECTOR_NOMBRE || 'Inspector',
        carne
    );
}

console.log('Base de datos InspectaApp inicializada');

module.exports = db;