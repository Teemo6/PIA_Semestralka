import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { mockRepositoryUser, mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';

describe('UserService - findOne', (): void => {
  let userService: UserService;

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
  });

  const authId: string = mockUserApiReturnDto[0].id;

  it('find match', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[1]);

    expect(await userService.findOne(authId, mockUserApiReturnDto[1].id)).toEqual(mockUserApiReturnDto[1]);
  });

  it('auth not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(userService.findOne(authId, mockUserApiReturnDto[1].id)).rejects.toThrow('Current user not found');
  });

  it('find me', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    expect(await userService.findOne(authId, 'me')).toEqual(mockUserApiReturnDto[0]);
  });

  it('match not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);

    await expect(userService.findOne(authId, mockUserApiReturnDto[1].id)).rejects.toThrow('User not found');
  });
});
