import { UtilUUID } from '@util/util.uuid';
import { Damage, DamageState } from '@damage/damage.entity';
import { mockUserApiReturnDto, mockUsers } from './mock.repository.user';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';

/**
 * Id of the new damage
 */
export const mockNewDamageId = 'aab2e3d4-5a6b-7c8d-9e0f-123456789abc';

/**
 * .create(), .save()
 */
export const mockRepositoryDamage = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
};

/**
 * 0 = STARTED,
 * 1 = PROCESSING,
 * 2 = APPROVED,
 * 3 = REJECTED,
 */
export const mockDamages: Damage[] = [
  <Damage>{
    id: UtilUUID.binarify('b0b2e3d4-5a6b-7c8d-9e0f-123456789abc') as Buffer,
    insured: mockUsers[0],
    impaired: mockUsers[1],
    documents: [],
    timestamp: new Date('2024-01-01T12:00:00Z'),
    location: 'POINT(40.7128 -74.0060)',
    description: 'Car accident at intersection.',
    state: DamageState.STARTED,
  },
  <Damage>{
    id: UtilUUID.binarify('9fd53016-cbfa-4d82-9a71-0de528b0caa3') as Buffer,
    insured: mockUsers[0],
    impaired: mockUsers[1],
    documents: [],
    timestamp: new Date('2024-02-15T09:30:00Z'),
    location: 'POINT(34.0522 -118.2437)',
    description: 'Vandalism reported in downtown area.',
    state: DamageState.PROCESSING,
  },
  <Damage>{
    id: UtilUUID.binarify('8e5d0c2b-6d1a-4b43-aecf-8e75f5e92f76') as Buffer,
    insured: mockUsers[0],
    impaired: mockUsers[1],
    documents: [],
    timestamp: new Date('2024-03-01T16:45:00Z'),
    location: 'POINT(51.5074 -0.1278)',
    description: 'Broken window from storm.',
    state: DamageState.APPROVED,
  },
  <Damage>{
    id: UtilUUID.binarify('1d088a92-86b3-4d6d-9a6c-b7e50b8f9cd2') as Buffer,
    insured: mockUsers[0],
    impaired: mockUsers[1],
    documents: [],
    timestamp: new Date('2024-04-10T18:00:00Z'),
    location: 'POINT(48.8566 2.3522)',
    description: 'Vandalism reported in downtown area.',
    state: DamageState.REJECTED,
  },
];

/**
 * 0 = STARTED,
 * 1 = PROCESSING,
 * 2 = APPROVED,
 * 3 = REJECTED,
 */
export const mockDamageApiReturnDto: DamageApiReturnDto[] = [
  <DamageApiReturnDto>{
    id: 'b0b2e3d4-5a6b-7c8d-9e0f-123456789abc',
    insured: mockUserApiReturnDto[0],
    impaired: mockUserApiReturnDto[1],
    documents: [],
    timestamp: new Date('2024-01-01T12:00:00Z'),
    location: 'POINT(40.7128 -74.0060)',
    description: 'Car accident at intersection.',
    state: 'STARTED',
  },
  <DamageApiReturnDto>{
    id: '9fd53016-cbfa-4d82-9a71-0de528b0caa3',
    insured: mockUserApiReturnDto[0],
    impaired: mockUserApiReturnDto[1],
    documents: [],
    timestamp: new Date('2024-02-15T09:30:00Z'),
    location: 'POINT(34.0522 -118.2437)',
    description: 'Vandalism reported in downtown area.',
    state: 'PROCESSING',
  },
  <DamageApiReturnDto>{
    id: '8e5d0c2b-6d1a-4b43-aecf-8e75f5e92f76',
    insured: mockUserApiReturnDto[0],
    impaired: mockUserApiReturnDto[1],
    documents: [],
    timestamp: new Date('2024-03-01T16:45:00Z'),
    location: 'POINT(51.5074 -0.1278)',
    description: 'Broken window from storm.',
    state: 'APPROVED',
  },
  <DamageApiReturnDto>{
    id: '1d088a92-86b3-4d6d-9a6c-b7e50b8f9cd2',
    insured: mockUserApiReturnDto[0],
    impaired: mockUserApiReturnDto[1],
    documents: [],
    timestamp: new Date('2024-04-10T18:00:00Z'),
    location: 'POINT(48.8566 2.3522)',
    description: 'Vandalism reported in downtown area.',
    state: 'REJECTED',
  },
];

/**
 * 0 = STARTED,
 * 1 = PROCESSING,
 * 2 = APPROVED,
 * 3 = REJECTED,
 */
export const mockDamageApiReturnStateDto: DamageApiReturnStateDto[] = [
  <DamageApiReturnDto>{
    id: 'b0b2e3d4-5a6b-7c8d-9e0f-123456789abc',
    state: 'STARTED',
  },
  <DamageApiReturnDto>{
    id: '9fd53016-cbfa-4d82-9a71-0de528b0caa3',
    state: 'PROCESSING',
  },
  <DamageApiReturnDto>{
    id: '8e5d0c2b-6d1a-4b43-aecf-8e75f5e92f76',
    state: 'APPROVED',
  },
  <DamageApiReturnDto>{
    id: '1d088a92-86b3-4d6d-9a6c-b7e50b8f9cd2',
    state: 'REJECTED',
  },
];
