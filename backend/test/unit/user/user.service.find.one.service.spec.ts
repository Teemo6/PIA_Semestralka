import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { Repository } from 'typeorm';
import { mockRepositoryUser, mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';

describe('UserService - findOneService', (): void => {
  let userService: UserService;
  let userRepository: Repository<User>;

  beforeEach(async (): Promise<void> => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepositoryUser,
        },
      ],
    }).compile();

    userService = module.get<UserService>(UserService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('invalid UUID string', async (): Promise<void> => {
    const result: User | null = await userService.findOneService('invalid');
    expect(result).toEqual(null);
  });

  it('valid UUID string', async (): Promise<void> => {
    jest.spyOn(userRepository, 'findOneBy').mockResolvedValueOnce(mockUsers[0]);

    const result: User | null = await userService.findOneService(mockUserApiReturnDto[0].id);
    expect(result).toEqual(mockUsers[0]);
  });

  it('relations', async (): Promise<void> => {
    jest.spyOn(userRepository, 'findOne').mockResolvedValueOnce(mockUsers[0]);

    const result: User | null = await userService.findOneService(mockUserApiReturnDto[0].id, 'damage');
    expect(result).toEqual(mockUsers[0]);
  });
});
