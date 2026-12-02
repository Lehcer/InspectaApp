require('dotenv').config({ quiet: true });

async function main() {

    const API = 'http://localhost:3001/api';

    // 1. Iniciar sesion
    const login = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            correo: process.env.INSPECTOR_EMAIL,
            password: process.env.INSPECTOR_PASSWORD
        })
    });

    const session = await login.json();

    if (!login.ok) {
        throw new Error('Error de autenticacion');
    }

    const headers = {
        Authorization: `Bearer ${session.token}`
    };

    console.log('LOGIN:', login.status);

    // 2. Preparar formulario
    const form = new FormData();

    const fecha = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Guatemala',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

    form.append('tipo_id', '1');
    form.append('sitio', 'Extintor edificio principal');
    form.append('fecha', fecha);
    form.append('estado', 'Conforme');
    form.append('observaciones', 'Inspeccion de prueba');
    form.append('seguimiento', 'false');

    // Imagen PNG de prueba
    const image = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=',
        'base64'
    );

    form.append(
        'fotografias',
        new Blob([image], { type: 'image/png' }),
        'prueba.png'
    );

    // 3. Registrar inspeccion
    const response = await fetch(
        `${API}/inspecciones`,
        {
            method: 'POST',
            headers,
            body: form
        }
    );

    const result = await response.json();

    console.log('REGISTRO:', response.status);
    console.log(result);

    if (!response.ok) {
        throw new Error('No se pudo registrar');
    }

    // 4. Consultar listado
    const listado = await fetch(
        `${API}/inspecciones`,
        { headers }
    );

    console.log('LISTADO:', listado.status);
    console.table(await listado.json());

    // 5. Consultar detalle
    const id = result.inspeccion.id;

    const detalle = await fetch(
        `${API}/inspecciones/${id}`,
        { headers }
    );

    const inspection = await detalle.json();

    console.log('DETALLE:', detalle.status);
    console.log(inspection);

    // 6. Consultar fotografia
    const filename = inspection.fotografias[0];

    const foto = await fetch(
        `${API}/fotografias/${filename}`,
        { headers }
    );

    console.log('FOTOGRAFIA:', foto.status);
    console.log(
        'Tipo de archivo:',
        foto.headers.get('content-type')
    );
}

main().catch(console.error);