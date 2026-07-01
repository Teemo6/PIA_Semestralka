import { Document, DocumentState } from '@document/document.entity';
import { UtilUUID } from '@util/util.uuid';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';
import { RequireDocumentDto } from '@document/dto/document.require.dto';
import { mockDamages } from './mock.repository.damage';

/**
 * Id of the new document
 */
export const mockNewDocumentId = 'aab2e3d4-5a6b-7c8d-9e0f-123456789abc';

/**
 * .create(), .save()
 */
export const mockRepositoryDocument = {
  create: jest.fn().mockImplementation(
    (dto: RequireDocumentDto): Document =>
      <Document>{
        id: UtilUUID.binarify(mockNewDocumentId) as Buffer,
        belongsToImpaired: dto.belongsToImpaired,
        description: dto.description ?? 'Please upload relevant document',
        timestamp: new Date('2024-01-01T12:00:00Z'),
        data: Buffer.from([]),
        state: DocumentState.REQUESTED,
      },
  ),

  save: jest.fn().mockImplementation(
    (document: Document): Promise<Document> =>
      Promise.resolve(<Document>{
        ...document,
        timestamp: new Date('2024-02-15T09:30:00Z'),
      }),
  ),

  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
};

/**
 * 0 = REQUESTED INSURED,
 * 1 = UPLOADED INSURED,
 * 2 = APPROVED INSURED,
 * 3 = REJECTED INSURED,
 * 4 = REVOKED INSURED,
 * 5 = REQUESTED IMPAIRED,
 */
export const mockDocuments: Document[] = [
  <Document>{
    id: UtilUUID.binarify('e4a6c9d2-8c1f-47a5-8d2b-7c5ab1b0c8f2') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-01-01T12:00:00Z'),
    description: 'Insurance document for the flood damage claim.',
    data: Buffer.from('mock document data 1'),
    state: DocumentState.REQUESTED,
    belongsToImpaired: false,
  },
  <Document>{
    id: UtilUUID.binarify('e9a29eaf-b35c-4a89-b70b-05f6be2ff064') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-02-15T09:30:00Z'),
    description: 'Report for the car accident.',
    data: Buffer.from('mock document data 2'),
    state: DocumentState.UPLOADED,
    belongsToImpaired: false,
  },
  <Document>{
    id: UtilUUID.binarify('ff420e18-bae3-490b-a876-00e4d6b441cb') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-03-01T16:45:00Z'),
    description: 'Storm damage claim document.',
    data: Buffer.from('mock document data 3'),
    state: DocumentState.APPROVED,
    belongsToImpaired: false,
  },
  <Document>{
    id: UtilUUID.binarify('1c89a47d-7ed2-4c0d-8326-78edbdbf65bb') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-04-10T18:00:00Z'),
    description: 'Vandalism damage report.',
    data: Buffer.from('mock document data 4'),
    state: DocumentState.REJECTED,
    belongsToImpaired: false,
  },
  <Document>{
    id: UtilUUID.binarify('1d088a92-86b3-4d6d-9a6c-b7e50b8f9cd2') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-04-10T18:00:00Z'),
    description: 'Some report.',
    data: Buffer.from('mock document data 5'),
    state: DocumentState.REVOKED,
    belongsToImpaired: false,
  },
  <Document>{
    id: UtilUUID.binarify('e4a6c9d2-8c1f-47a5-8d2b-7c5ab1b0c8f2') as Buffer,
    damage: mockDamages[1],
    timestamp: new Date('2024-01-01T12:00:00Z'),
    description: 'Insurance document for the flood damage claim.',
    data: Buffer.from('mock document data 1'),
    state: DocumentState.REQUESTED,
    belongsToImpaired: true,
  },
];

/**
 * 0 = REQUESTED INSURED,
 * 1 = UPLOADED INSURED,
 * 2 = APPROVED INSURED,
 * 3 = REJECTED INSURED,
 * 4 = REVOKED INSURED,
 * 5 = REQUESTED IMPAIRED,
 */
export const mockDocumentApiReturnDto: DocumentApiReturnDto[] = [
  <DocumentApiReturnDto>{
    id: 'e4a6c9d2-8c1f-47a5-8d2b-7c5ab1b0c8f2',
    timestamp: new Date('2024-01-01T12:00:00Z'),
    description: 'Insurance document for the flood damage claim.',
    data: Buffer.from('mock document data 1'),
    state: 'REQUESTED',
    belongsToImpaired: false,
  },
  <DocumentApiReturnDto>{
    id: 'e9a29eaf-b35c-4a89-b70b-05f6be2ff064',
    timestamp: new Date('2024-02-15T09:30:00Z'),
    description: 'Report for the car accident.',
    data: Buffer.from('mock document data 2'),
    state: DocumentState.UPLOADED,
    belongsToImpaired: false,
  },
  <DocumentApiReturnDto>{
    id: 'ff420e18-bae3-490b-a876-00e4d6b441cb',
    timestamp: new Date('2024-03-01T16:45:00Z'),
    description: 'Storm damage claim document.',
    data: Buffer.from('mock document data 3'),
    state: DocumentState.APPROVED,
    belongsToImpaired: false,
  },
  <DocumentApiReturnDto>{
    id: '1c89a47d-7ed2-4c0d-8326-78edbdbf65bb',
    timestamp: new Date('2024-04-10T18:00:00Z'),
    description: 'Vandalism damage report.',
    data: Buffer.from('mock document data 4'),
    state: DocumentState.REJECTED,
    belongsToImpaired: false,
  },
  <DocumentApiReturnDto>{
    id: '1d088a92-86b3-4d6d-9a6c-b7e50b8f9cd2',
    timestamp: new Date('2024-04-10T18:00:00Z'),
    description: 'Some report.',
    data: Buffer.from('mock document data 5'),
    state: DocumentState.REVOKED,
    belongsToImpaired: false,
  },
  <DocumentApiReturnDto>{
    id: 'e4a6c9d2-8c1f-47a5-8d2b-7c5ab1b0c8f2',
    timestamp: new Date('2024-01-01T12:00:00Z'),
    description: 'Insurance document for the flood damage claim.',
    data: Buffer.from('mock document data 1'),
    state: 'REQUESTED',
    belongsToImpaired: true,
  },
];
