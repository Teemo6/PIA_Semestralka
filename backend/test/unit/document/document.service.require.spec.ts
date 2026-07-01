import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { DocumentService } from '@document/document.service';
import { Repository } from 'typeorm';
import { Document, DocumentState } from '@document/document.entity';
import { mockNewDocumentId, mockRepositoryDocument } from '../../mock/mock.repository.document';
import { RequireDocumentDto } from '@document/dto/document.require.dto';
import { mockDamageApiReturnDto, mockDamages } from '../../mock/mock.repository.damage';
import { UtilUUID } from '@util/util.uuid';
import { DamageService } from '@damage/damage.service';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';

describe('DocumentService - createRequest', (): void => {
  let documentService: DocumentService;
  let documentRepository: Repository<Document>;

  let userService: UserService;
  let damageService: DamageService;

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
    damageService = module.get<DamageService>(DamageService);
  });

  const authId: string = mockUserApiReturnDto[2].id;
  const requireDocumentDto: RequireDocumentDto = {
    damageId: mockDamageApiReturnDto[1].id,
    belongsToImpaired: true,
    description: 'DOCUMENT DESCRIPTION',
  };

  it('happy day', async (): Promise<void> => {
    const savedDocument: Document = {
      id: UtilUUID.binarify(mockNewDocumentId)!,
      damage: mockDamages[1],
      state: DocumentState.REQUESTED,
      description: requireDocumentDto.description!,
      belongsToImpaired: requireDocumentDto.belongsToImpaired,
      timestamp: new Date(),
      data: Buffer.from([]),
    };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[1]);

    jest.spyOn(documentRepository, 'create').mockReturnValue(savedDocument);
    jest.spyOn(documentRepository, 'save').mockResolvedValueOnce(savedDocument);

    const result: DocumentApiReturnDto = await documentService.createRequest(authId, requireDocumentDto);

    // DocumeptApiReturnDto does not return damage
    expect(result).toMatchObject({
      state: DocumentState.REQUESTED,
      belongsToImpaired: requireDocumentDto.belongsToImpaired,
      description: requireDocumentDto.description,
    });
    expect(documentRepository.create).toHaveBeenCalledWith({
      ...requireDocumentDto,
      damage: mockDamages[1],
      state: DocumentState.REQUESTED,
      data: Buffer.from([]),
    });
    expect(documentRepository.save).toHaveBeenCalledWith(savedDocument);
  });

  it('user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(documentService.createRequest(authId, requireDocumentDto)).rejects.toThrow('Current user not found');
  });

  it('user is not an investigator', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    await expect(documentService.createRequest(authId, requireDocumentDto)).rejects.toThrow('Unauthorized to request documents');
  });

  it('damage is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(null);

    await expect(documentService.createRequest(authId, requireDocumentDto)).rejects.toThrow('Damage not found');
  });

  it('damage is not being processed', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);

    await expect(documentService.createRequest(authId, requireDocumentDto)).rejects.toThrow(
      'Cannot require documents for damage that is not being processed',
    );
  });
});
