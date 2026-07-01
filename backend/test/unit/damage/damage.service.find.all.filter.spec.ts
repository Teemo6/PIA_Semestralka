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

describe('DamageService - findAllFilter', (): void => {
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
  const filterResolved = 'resolved';
  const filterUnresolved = 'unresolved';
  const filterUnknown = 'unknown';

  const damagesUnresolved: Damage[] = [mockDamages[0], mockDamages[1]];
  const damagesResolved: Damage[] = [mockDamages[2], mockDamages[3]];

  it('unknown filter', async (): Promise<void> => {
    await expect(damageService.findAllFilter(authId, filterUnknown)).rejects.toThrow('Unknown filter');
  });

  it('resolved damages for anonymous users', async (): Promise<void> => {
    jest.spyOn(damageRepository, 'find').mockResolvedValue(damagesResolved);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAllFilter(anonymousAuthId, filterResolved);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual(mockDamageApiReturnStateDto[2]);
    expect(result[1]).toEqual(mockDamageApiReturnStateDto[3]);
  });

  it('authenticated user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);
    await expect(damageService.findAllFilter(authId, filterResolved)).rejects.toThrow('Could not find currently logged user');
  });

  it('user resolved damages for authenticated users', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageRepository, 'find').mockResolvedValue(damagesResolved);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAllFilter(authId, filterResolved);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual(mockDamageApiReturnDto[2]);
    expect(result[1]).toEqual(mockDamageApiReturnDto[3]);
  });

  it('should return all unresolved damages for investigators', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageRepository, 'find').mockResolvedValue(damagesUnresolved);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAllFilter(authId, filterUnresolved);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual(mockDamageApiReturnDto[0]);
    expect(result[1]).toEqual(mockDamageApiReturnDto[1]);
  });

  it('unresolved damage states for anonymous users', async (): Promise<void> => {
    jest.spyOn(damageRepository, 'find').mockResolvedValue(damagesUnresolved);

    const result: DamageApiReturnDto[] | DamageApiReturnStateDto[] = await damageService.findAllFilter(anonymousAuthId, filterUnresolved);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual(mockDamageApiReturnStateDto[0]);
    expect(result[1]).toEqual(mockDamageApiReturnStateDto[1]);
  });
});
