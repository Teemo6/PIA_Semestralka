import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@user/user.entity';
import { RegisterUserDto } from '@user/dto/user.register.dto';
import { ForbiddenException } from '@nestjs/common';
import { mockNewUserId, mockRepositoryUser, mockUsers } from '../../mock/mock.repository.user';
import SpyInstance = jest.SpyInstance;

describe('UserService - create', (): void => {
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

  const createUserDto: RegisterUserDto = {
    firstName: 'New',
    lastName: 'Doe',
    email: 'new@doe.com',
    password: '123',
    isInvestigator: false,
  };

  it('happy day', async (): Promise<void> => {
    expect(await userService.create(createUserDto)).toEqual({
      id: mockNewUserId,
      firstName: 'New',
      lastName: 'Doe',
      email: 'new@doe.com',
      isInvestigator: false,
    });
  });

  it('matching email', async (): Promise<void> => {
    const emailSpy: SpyInstance = jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(mockUsers[0]);

    await expect(userService.create(createUserDto)).rejects.toThrow(ForbiddenException);
    expect(emailSpy).toHaveBeenCalledWith('new@doe.com');
  });
});
