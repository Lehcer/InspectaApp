const path = require('path');

require('dotenv').config({
    path: path.join(__dirname, '../.env')
});

if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET ===
        'REEMPLAZAR_CON_CLAVE_ALEATORIA'
) {
    throw new Error('Configura un JWT_SECRET seguro');
}

const express = require('express');
const cors = require('cors');

const apiRoutes = require('./routes/api');

const app = express();

app.use(cors());

app.use(express.json({
    limit: '15mb'
}));

app.use('/api', apiRoutes);

app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        mensaje: 'Error al procesar la solicitud'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log('================================');
    console.log('InspectaApp API REST');
    console.log(`http://localhost:${PORT}/api`);
    console.log('================================');
});