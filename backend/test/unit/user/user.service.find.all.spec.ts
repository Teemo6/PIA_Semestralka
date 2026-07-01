import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { Repository } from 'typeorm';
import { mockRepositoryUser, mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { UserApiReturnDto } from '@user/dto/user.return.dto';

describe('UserService - findAll', (): void => {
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

  const authId: string = mockUserApiReturnDto[0].id;

  it('happy day', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(userRepository, 'find').mockResolvedValue(mockUsers);

    const result: UserApiReturnDto[] = await userService.findAll(authId);

    expect(result).toHaveLength(4);
    expect(result[0]).toEqual(mockUserApiReturnDto[0]);
    expect(result[1]).toEqual(mockUserApiReturnDto[1]);
    expect(result[2]).toEqual(mockUserApiReturnDto[2]);
    expect(result[3]).toEqual(mockUserApiReturnDto[3]);
  });

  it('auth not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(userService.findAll(authId)).rejects.toThrow('Current user not found');
  });
});
