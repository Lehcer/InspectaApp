export type InspectionStatus =
    'Conforme' | 'No conforme';

export type Severity =
    'Baja' | 'Media' | 'Alta' | 'Crítica';

export interface InspectionType {
    id: number;
    nombre: string;
}

export interface Inspection {

    id: number;
    usuario_id: number;
    tipo_id: number;
    codigo: string;
    sitio: string;
    tipo: string;
    fecha: string;
    estado: InspectionStatus;
    severidad: Severity | null;
    observaciones: string;
    seguimiento: boolean;
    fecha_seguimiento: string | null;
    fecha_creacion: string;
    fotografias: string[];

}

export interface CreateInspection {

    tipo_id: number;
    sitio: string;
    fecha: string;
    estado: InspectionStatus;
    severidad: Severity | null;
    observaciones: string;
    seguimiento: boolean;
    fecha_seguimiento: string | null;
    fotografias: string[];

}