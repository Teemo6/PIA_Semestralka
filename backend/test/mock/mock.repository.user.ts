import { RegisterUserDto } from '@user/dto/user.register.dto';
import { User } from '@user/user.entity';
import { UtilUUID } from '@util/util.uuid';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import { AuthLoginDto } from '@auth/dto/auth.login.dto';

export const mockNewUserId = 'aab2e3d4-5a6b-7c8d-9e0f-123456789abc';

export const mockRepositoryUser = {
  create: jest.fn().mockImplementation(
    (dto: RegisterUserDto): User =>
      <User>{
        id: UtilUUID.binarify(mockNewUserId) as Buffer,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: 'hashed123',
        isInvestigator: dto.isInvestigator ?? false,
      },
  ),

  save: jest.fn().mockImplementation(
    (user: User): Promise<User> =>
      Promise.resolve(<User>{
        ...user,
      }),
  ),

  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
};

/**
 * 0 = INSURED
 * 1 = IMPAIRED
 * 2 = INVESTIGATOR
 * 3 = NOT RELATED
 */
export const mockUsers: User[] = [
  <User>{
    id: UtilUUID.binarify('d231a4c5-60ab-4105-a5c9-62f2c3fc1bf4') as Buffer,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@doe.com',
    password: 'hashed123',
    isInvestigator: false,
  },
  <User>{
    id: UtilUUID.binarify('78901405-1701-4ecd-8301-df5488c18af4') as Buffer,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@doe.com',
    password: 'hashed123',
    isInvestigator: false,
  },
  <User>{
    id: UtilUUID.binarify('bf5c39cf-0460-4ac9-b5da-e65226450173') as Buffer,
    firstName: 'Investigator',
    lastName: 'Doe',
    email: 'investigator@doe.com',
    password: 'hashed123',
    isInvestigator: true,
  },
  <User>{
    id: UtilUUID.binarify('50811d2f-618a-45a2-8941-8689872f47c1') as Buffer,
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob@smith.com',
    password: 'hashed123',
    isInvestigator: false,
  },
];

/**
 * 0 = INSURED
 * 1 = IMPAIRED
 * 2 = INVESTIGATOR
 * 3 = NOT RELATED
 */
export const mockUserApiReturnDto: UserApiReturnDto[] = [
  <UserApiReturnDto>{
    id: 'd231a4c5-60ab-4105-a5c9-62f2c3fc1bf4',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@doe.com',
    isInvestigator: false,
  },
  <UserApiReturnDto>{
    id: '78901405-1701-4ecd-8301-df5488c18af4',
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane@doe.com',
    isInvestigator: false,
  },
  <UserApiReturnDto>{
    id: 'bf5c39cf-0460-4ac9-b5da-e65226450173',
    firstName: 'Investigator',
    lastName: 'Doe',
    email: 'investigator@doe.com',
    isInvestigator: true,
  },
  <UserApiReturnDto>{
    id: '50811d2f-618a-45a2-8941-8689872f47c1',
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob@smith.com',
    isInvestigator: false,
  },
];

/**
 * 0 = INSURED
 * 1 = IMPAIRED
 * 2 = INVESTIGATOR
 * 3 = NOT RELATED
 */
export const mockUserAuthLogin: AuthLoginDto[] = [
  <AuthLoginDto>{
    email: 'john@doe.com',
    password: '123',
  },
  <AuthLoginDto>{
    email: 'jane@doe.com',
    password: '123',
  },
  <AuthLoginDto>{
    email: 'investigator@doe.com',
    password: '123',
  },
  <AuthLoginDto>{
    email: 'bob@smith.com',
    password: '123',
  },
];
