import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DocumentService } from '@document/document.service';
import { Document } from '@document/document.entity';
import { mockDocumentApiReturnDto, mockDocuments, mockRepositoryDocument } from '../../mock/mock.repository.document';
import { Repository } from 'typeorm';
import { DamageService } from '@damage/damage.service';

describe('DocumentService - findOneService', (): void => {
  let documentService: DocumentService;
  let documentRepository: Repository<Document>;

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
  });

  it('invalid UUID string', async (): Promise<void> => {
    const result: Document | null = await documentService.findOneService('invalid');
    expect(result).toEqual(null);
  });

  it('valid UUID string', async (): Promise<void> => {
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[0]);

    const result: Document | null = await documentService.findOneService(mockDocumentApiReturnDto[0].id);
    expect(result).toEqual(mockDocuments[0]);
  });

  it('relations', async (): Promise<void> => {
    jest.spyOn(documentRepository, 'findOne').mockResolvedValueOnce(mockDocuments[0]);

    const result: Document | null = await documentService.findOneService(mockDocumentApiReturnDto[0].id, 'damage');
    expect(result).toEqual(mockDocuments[0]);
  });
});
