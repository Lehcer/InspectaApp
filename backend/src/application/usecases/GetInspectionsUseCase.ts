import {
    IInspectionRepository
} from '../../domain/repositories/IInspectionRepository';

export class GetInspectionsUseCase {

    constructor(
        private repository: IInspectionRepository
    ) {}

    async execute(userId: number, estado?: string) {

        const items = await this.repository.findAll(userId);
        return estado ? items.filter(item => item.estado === estado) : items;

    }

    async getById(
        userId: number,
        inspectionId: number
    ) {

        return this.repository.findById(
            userId,
            inspectionId
        );

    }

    async getTypes() {

        return this.repository.getTypes();

    }


    async delete(userId: number, inspectionId: number) {
        return this.repository.delete(userId, inspectionId);
    }
}
