import {
    Inspection,
    InspectionType,
    CreateInspection
} from '../entities/Inspection';

export interface IInspectionRepository {

    getTypes(): Promise<InspectionType[]>;

    create(
        userId: number,
        inspection: CreateInspection
    ): Promise<Inspection>;

    findAll(
        userId: number
    ): Promise<Inspection[]>;

    findById(
        userId: number,
        inspectionId: number
    ): Promise<Inspection | null>;


    delete(userId: number, inspectionId: number): Promise<string[] | null>;
}
