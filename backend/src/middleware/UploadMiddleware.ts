import multer from 'multer';

export const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        files: 3,
        fileSize: 5 * 1024 * 1024,
        fields: 15,
        fieldSize: 64 * 1024
    },

    fileFilter: (_req, file, callback) => {

        const allowedTypes = [
            'image/jpeg',
            'image/png'
        ];

        if (!allowedTypes.includes(file.mimetype)) {

            callback(
                new Error('Solo se permiten imagenes JPEG o PNG')
            );

            return;
        }

        callback(null, true);
    }

});