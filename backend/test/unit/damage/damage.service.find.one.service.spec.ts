import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Damage } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockDamageApiReturnDto, mockDamages, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { UserService } from '@user/user.service';
import { Repository } from 'typeorm';

describe('DamageService - findOneService', (): void => {
  let damageService: DamageService;
  let damageRepository: Repository<Damage>;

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
  });

  it('invalid UUID string', async (): Promise<void> => {
    await expect(damageService.findOneService('invalid')).rejects.toThrow('Damage invalid UUID');
  });

  it('valid UUID string', async (): Promise<void> => {
    jest.spyOn(damageRepository, 'findOneBy').mockResolvedValueOnce(mockDamages[0]);

    const result: Damage | null = await damageService.findOneService(mockDamageApiReturnDto[0].id);
    expect(result).toEqual(mockDamages[0]);
  });
});
