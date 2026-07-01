import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { DocumentService } from '@document/document.service';
import { Repository } from 'typeorm';
import { Document, DocumentState } from '@document/document.entity';
import { mockDocumentApiReturnDto, mockDocuments, mockRepositoryDocument } from '../../mock/mock.repository.document';
import { DamageService } from '@damage/damage.service';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';
import { UploadDocumentDto } from '@document/dto/document.upload.dto';

describe('DocumentService - updateUserUpload', (): void => {
  let documentService: DocumentService;
  let documentRepository: Repository<Document>;

  let userService: UserService;

  beforeEach(async (): Promise<void> => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentService,
        {
          provide: getRepositoryToken(Document),
          useValue: mockRepositoryDocument,
        },
        {
          provide: UserService,
          useValue: {
            findOneService: jest.fn(),
          },
        },
        {
          provide: DamageService,
          useValue: {
            findOneService: jest.fn(),
          },
        },
      ],
    }).compile();

    documentService = module.get<DocumentService>(DocumentService);
    documentRepository = module.get<Repository<Document>>(getRepositoryToken(Document));

    userService = module.get<UserService>(UserService);
  });

  const authId: string = mockUserApiReturnDto[2].id;
  const uploadDocumentDto: UploadDocumentDto = {
    description: 'ANOTHER INSURED UPLOAD',
    data: Buffer.from('data'),
  };

  it('happy day (insured REQUIRED -> UPLOADED)', async (): Promise<void> => {
    const savedDocument: Document = {
      ...mockDocuments[0],
      state: DocumentState.UPLOADED,
      description: uploadDocumentDto.description,
      data: uploadDocumentDto.data,
    };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[0]);

    jest.spyOn(documentRepository, 'save').mockResolvedValueOnce(savedDocument);

    const result: DocumentApiReturnDto = await documentService.updateUserUpload(authId, mockDocumentApiReturnDto[0].id, uploadDocumentDto);

    expect(result).toBeInstanceOf(DocumentApiReturnDto);
    expect(result.state).toBe(DocumentState.UPLOADED);
    expect(documentRepository.save).toHaveBeenCalledWith(savedDocument);
  });

  it('user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[1].id, uploadDocumentDto)).rejects.toThrow(
      'Current user not found',
    );
  });

  it('user is an investigator', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[1].id, uploadDocumentDto)).rejects.toThrow(
      'Investigator cannot upload documents as insured/impaired',
    );
  });

  it('document is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(null);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[1].id, uploadDocumentDto)).rejects.toThrow(
      'Could not find document',
    );
  });

  it('insured document, uploaded by impaired', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[1]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[0]);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[0].id, uploadDocumentDto)).rejects.toThrow(
      'Cannot upload document, belongs to insured',
    );
  });

  it('impaired document, uploaded by insured', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[5]);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[5].id, uploadDocumentDto)).rejects.toThrow(
      'Cannot upload document, belongs to impaired',
    );
  });

  it('document is already uploaded', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[1]);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[1].id, uploadDocumentDto)).rejects.toThrow(
      'Document is already uploaded',
    );
  });

  it('document is closed', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[2]);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[2].id, uploadDocumentDto)).rejects.toThrow(
      'Cannot update reviewed document',
    );

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[3]);

    await expect(documentService.updateUserUpload(authId, mockDocumentApiReturnDto[3].id, uploadDocumentDto)).rejects.toThrow(
      'Cannot update reviewed document',
    );
  });
});
