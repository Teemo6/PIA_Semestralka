import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Damage } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockDamageApiReturnDto, mockDamageApiReturnStateDto, mockDamages, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';

describe('DamageService - findAll', (): void => {
  let damageService: DamageService;
  let damageRepository: Repository<Damage>;

  let userService: UserService;

  beforeEach(async (): Promise<void> => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DamageService,
        {
          provide: getRepositoryToken(Damage),
          useValue: mockRepositoryDamage,
        },
        {
          provide: UserService,
          useValue: {
            findOneService: jest.fn(),
          },
        },
      ],
    }).compile();

    damageService = module.get<DamageService>(DamageService);
    damageRepository = module.get<Repository<Damage>>(getRepositoryToken(Damage));

    userService = module.get<UserService>(UserService);
  });

  const authId: string = mockUserApiReturnDto[0].id;
  const anonymousAuthId = null;

  it('return only state for anonymous users', async (): Promise<void> => {
    jest.spyOn(damageRepository, 'find').mockResolvedValue(mockDamages);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAll(anonymousAuthId);

    expect(result).toHaveLength(4);
    expect(result[0]).toEqual(mockDamageApiReturnStateDto[0]);
    expect(result[1]).toEqual(mockDamageApiReturnStateDto[1]);
    expect(result[2]).toEqual(mockDamageApiReturnStateDto[2]);
    expect(result[3]).toEqual(mockDamageApiReturnStateDto[3]);
  });

  it('user not found for an authenticated request', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(damageService.findAll(authId)).rejects.toThrow('Could not find currently logged user');
  });

  it('insured/impaired return theirs', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageRepository, 'find').mockResolvedValue(mockDamages);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAll(authId);

    expect(result).toHaveLength(4);
    expect(result[0]).toEqual(mockDamageApiReturnDto[0]);
    expect(result[1]).toEqual(mockDamageApiReturnDto[1]);
    expect(result[2]).toEqual(mockDamageApiReturnDto[2]);
    expect(result[3]).toEqual(mockDamageApiReturnDto[3]);
  });

  it('investigator return all', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageRepository, 'find').mockResolvedValue(mockDamages);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAll(authId);

    expect(result).toHaveLength(4);
    expect(result[0]).toEqual(mockDamageApiReturnDto[0]);
    expect(result[1]).toEqual(mockDamageApiReturnDto[1]);
    expect(result[2]).toEqual(mockDamageApiReturnDto[2]);
    expect(result[3]).toEqual(mockDamageApiReturnDto[3]);
  });
});
