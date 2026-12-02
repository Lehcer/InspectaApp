import {
    CreateInspection
} from '../../domain/entities/Inspection';

import {
    IInspectionRepository
} from '../../domain/repositories/IInspectionRepository';

export class CreateInspectionUseCase {

    constructor(
        private repository: IInspectionRepository
    ) {}

    private validDate(value: string): boolean {

        if (
            typeof value !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value)
        ) {
            return false;
        }

        const date = new Date(value + 'T00:00:00Z');

        return !isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    }

    async execute(
        userId: number,
        data: CreateInspection
    ) {

        if (typeof data.sitio !== 'string') {
            throw new Error('Sitio obligatorio');
        }

        const sitio = data.sitio.trim();

        if (sitio.length < 5 || sitio.length > 60) {
            throw new Error(
                'El sitio debe tener entre 5 y 60 caracteres'
            );
        }

        if (
            !Number.isInteger(data.tipo_id) ||
            data.tipo_id <= 0
        ) {
            throw new Error(
                'Tipo de inspeccion obligatorio'
            );
        }

        const types = await this.repository.getTypes();

        if (!types.some(t => t.id === data.tipo_id)) {
            throw new Error(
                'Tipo de inspeccion invalido'
            );
        }

        const today = new Intl.DateTimeFormat(
            'en-CA',
            {
                timeZone: 'America/Guatemala',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }
        ).format(new Date());

        if (
            !this.validDate(data.fecha) ||
            data.fecha > today
        ) {
            throw new Error(
                'La fecha no puede ser futura o invalida'
            );
        }

        if (
            data.estado !== 'Conforme' &&
            data.estado !== 'No conforme'
        ) {
            throw new Error('Estado invalido');
        }

        const observaciones =
            typeof data.observaciones === 'string'
                ? data.observaciones.trim()
                : '';

        if (data.estado === 'No conforme') {

            const severidades = [
                'Baja',
                'Media',
                'Alta',
                'Crítica'
            ];

            if (
                !data.severidad ||
                !severidades.includes(data.severidad)
            ) {
                throw new Error(
                    'La severidad es obligatoria'
                );
            }

            if (observaciones.length < 20) {
                throw new Error(
                    'Las observaciones requieren minimo 20 caracteres'
                );
            }

        } else {

            data.severidad = null;

        }

        if (typeof data.seguimiento !== 'boolean') {
            throw new Error('Seguimiento invalido');
        }

        if (data.seguimiento) {

            if (
                !data.fecha_seguimiento ||
                !this.validDate(data.fecha_seguimiento) ||
                data.fecha_seguimiento <= data.fecha
            ) {
                throw new Error(
                    'La fecha de seguimiento debe ser posterior'
                );
            }

        } else {

            data.fecha_seguimiento = null;

        }

        if (
            !Array.isArray(data.fotografias) ||
            data.fotografias.length < 1 ||
            data.fotografias.length > 3
        ) {
            throw new Error(
                'Debe adjuntar entre 1 y 3 fotografias'
            );
        }

        if (
            data.severidad === 'Crítica' &&
            data.fotografias.length < 2
        ) {
            throw new Error(
                'La severidad critica requiere 2 fotografias'
            );
        }

        return this.repository.create(
            userId,
            {
                ...data,
                sitio,
                observaciones
            }
        );

    }
}