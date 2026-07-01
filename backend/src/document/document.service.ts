import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { UploadDocumentDto } from '@document/dto/document.upload.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Document, DocumentState } from '@document/document.entity';
import { Repository } from 'typeorm';
import { DamageService } from '@damage/damage.service';
import { UtilUUID } from '@util/util.uuid';
import { Damage, DamageState } from '@damage/damage.entity';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';
import { User } from '@user/user.entity';
import { UserService } from '@user/user.service';
import { RequireDocumentDto } from '@document/dto/document.require.dto';
import { PatchDocumentDto } from '@document/dto/document.patch.dto';

@Injectable()
export class DocumentService {
  private readonly logger: Logger = new Logger(DocumentService.name);

  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
    private readonly damageService: DamageService,
    private readonly userService: UserService,
  ) {}

  /**
   * Request (create) new document for chosen damage.
   * Only investigator can request document.
   * @param authId authenticated user UUID string
   * @param requireDocumentDto specifies the requested document
   */
  async createRequest(authId: string, requireDocumentDto: RequireDocumentDto): Promise<DocumentApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Insured/impaired cannot request new document
    if (!current.isInvestigator) {
      this.logger.error('Unauthorized to request documents');
      throw new ForbiddenException('Unauthorized to request documents');
    }

    // Find damage
    const damage: Damage | null = await this.damageService.findOneService(requireDocumentDto.damageId);
    if (!damage) {
      this.logger.error('Damage not found');
      throw new NotFoundException('Damage not found');
    }

    // Documents can be required only if the damage is processed
    if (damage.state != DamageState.PROCESSING) {
      this.logger.error('Cannot require documents for damage that is not being processed');
      throw new ForbiddenException('Cannot require documents for damage that is not being processed');
    }

    // Create and save
    const newDocument: Document = this.documentRepository.create({
      ...requireDocumentDto,
      damage: damage,
      state: DocumentState.REQUESTED,
      data: Buffer.from([]),
    });

    const document: Document = await this.documentRepository.save(newDocument);
    return new DocumentApiReturnDto(document);
  }

  /**
   * Upload document based on authorization level.
   * Only insured/impaired can upload document.
   * @param authId authenticated user UUID string
   * @param documentId document string UUID to be modified
   * @param updateDocumentDto DTO containing the update
   */
  async updateUserUpload(authId: string, documentId: string, updateDocumentDto: UploadDocumentDto): Promise<DocumentApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Investigator cannot upload, only request
    if (current.isInvestigator) {
      this.logger.error('Investigator cannot upload documents as insured/impaired');
      throw new ForbiddenException('Investigator cannot upload documents as insured/impaired');
    }

    const document: Document | null = await this.findOneService(documentId, 'damage');
    if (!document) {
      this.logger.error('Could not find document');
      throw new NotFoundException('Could not find document');
    }

    // Current user is impaired
    if (!document.belongsToImpaired && UtilUUID.equal(document.damage.impaired.id, current.id)) {
      this.logger.error('Cannot upload document, belongs to impaired');
      this.logger.debug(`this     = ${UtilUUID.stringify(current.id)}`);
      this.logger.debug(`impaired = ${UtilUUID.stringify(document.damage.impaired.id)}`);
      throw new ForbiddenException('Cannot upload document, belongs to insured');
    }

    // Current user is insured
    if (document.belongsToImpaired && UtilUUID.equal(document.damage.insured.id, current.id)) {
      this.logger.error('Cannot upload document, belongs to insured');
      this.logger.debug(`this    = ${UtilUUID.stringify(current.id)}`);
      this.logger.debug(`insured = ${UtilUUID.stringify(document.damage.insured.id)}`);
      throw new ForbiddenException('Cannot upload document, belongs to impaired');
    }

    // Document is already uploaded
    if (document.state == DocumentState.UPLOADED) {
      this.logger.error('Document is already uploaded');
      throw new ForbiddenException('Document is already uploaded');
    }

    // Document is reviewed
    if (document.state == DocumentState.APPROVED || document.state == DocumentState.REJECTED) {
      this.logger.error('Cannot update reviewed document');
      throw new ForbiddenException('Cannot update reviewed document');
    }

    // Update and save
    const updated: Document = Object.assign(new Document(), document, {
      data: Buffer.from(updateDocumentDto.data),
      description: updateDocumentDto.description,
      state: DocumentState.UPLOADED,
    });

    const saved: Document = await this.documentRepository.save(updated);
    return new DocumentApiReturnDto(saved);
  }

  /**
   * Update document state based on authorization.
   * Only investigator can update state.
   * @param authId authenticated user UUID string
   * @param documentId document string UUID to be modified
   * @param patchDocumentDto DTO containing which state should the document be switched to
   */
  async updateInvestigatorDocumentState(authId: string, documentId: string, patchDocumentDto: PatchDocumentDto): Promise<DocumentApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Insured/impaired are not authorized
    if (!current.isInvestigator) {
      this.logger.error('Only investigator can change document state');
      throw new ForbiddenException('Only investigator can change document state');
    }

    const document: Document | null = await this.findOneService(documentId);
    if (!document) {
      this.logger.error('Could not find document');
      throw new NotFoundException('Could not find document');
    }

    // Document was not uploaded yet
    if (document.state == DocumentState.REQUESTED || document.state == DocumentState.REVOKED) {
      this.logger.error('Document was not uploaded yet');
      throw new ForbiddenException('Document was not uploaded yet');
    }

    // After approving/rejecting, investigator cannot change his mind
    if (document.state == DocumentState.APPROVED || document.state == DocumentState.REJECTED) {
      this.logger.error('Cannot change final decision');
      throw new ForbiddenException('Cannot change final decision');
    }

    // States are equal (so far this applies only to UPLOADED -> UPLOADED)
    if (document.state == patchDocumentDto.state) {
      this.logger.error('Document is already in this state');
      throw new ForbiddenException('Document is already in this state');
    }

    // Update and save
    const updated: Document = <Document>{
      ...document,
      state: patchDocumentDto.state,
    };

    const saved: Document = await this.documentRepository.save(updated);
    return new DocumentApiReturnDto(saved);
  }

  /**
   * Used internally to fetch Document from the repository.
   * @param id string UUID
   * @param relations what relations should be loaded
   */
  async findOneService(id: string, ...relations: string[]): Promise<Document | null> {
    const binaryId: Buffer | null = UtilUUID.binarify(id);
    if (!binaryId) {
      return null;
    }
    if (relations.length != 0) {
      return await this.documentRepository.findOne({
        where: { id: binaryId },
        relations: relations,
      });
    }
    return await this.documentRepository.findOneBy({ id: binaryId });
  }
}
