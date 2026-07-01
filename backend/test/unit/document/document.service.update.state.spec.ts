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

describe('DocumentService - updateInvestigatorDocumentState', (): void => {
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

  it('happy day (investigator UPLOADED -> APPROVED)', async (): Promise<void> => {
    const savedDocument: Document = {
      ...mockDocuments[1],
      state: DocumentState.APPROVED,
    };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentService, 'findOneService').mockResolvedValueOnce(mockDocuments[1]);

    jest.spyOn(documentRepository, 'save').mockResolvedValueOnce(savedDocument);

    const result: DocumentApiReturnDto = await documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[1].id, {
      state: DocumentState.APPROVED,
    });

    expect(result).toBeInstanceOf(DocumentApiReturnDto);
    expect(result.state).toBe(DocumentState.APPROVED);
    expect(documentRepository.save).toHaveBeenCalledWith(savedDocument);
  });

  it('user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[1].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Current user not found');
  });

  it('user is not an investigator', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[1]);
    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[1].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Only investigator can change document state');
  });

  it('document is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(null);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[1].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Could not find document');
  });

  it('document is in state UPLOADED or REVOKED', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[0]);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[0].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Document was not uploaded yet');

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[4]);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[4].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Document was not uploaded yet');
  });

  it('document is in state APPROVED or REJECTED', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[2]);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[2].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Cannot change final decision');

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[3]);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[3].id, { state: DocumentState.APPROVED }),
    ).rejects.toThrow('Cannot change final decision');
  });

  it('document state is the same as current', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(documentRepository, 'findOneBy').mockResolvedValueOnce(mockDocuments[1]);

    await expect(
      documentService.updateInvestigatorDocumentState(authId, mockDocumentApiReturnDto[1].id, { state: DocumentState.UPLOADED }),
    ).rejects.toThrow('Document is already in this state');
  });
});
