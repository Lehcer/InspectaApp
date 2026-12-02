import {
    IInspectionRepository
} from '../../domain/repositories/IInspectionRepository';

export class GetInspectionsUseCase {

    constructor(
        private repository: IInspectionRepository
    ) {}

    async execute(userId: number) {

        return this.repository.findAll(userId);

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

}