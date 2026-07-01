import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Damage } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockDamageApiReturnDto, mockDamageApiReturnStateDto, mockDamages, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { User } from '@user/user.entity';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { UtilUUID } from '@util/util.uuid';

describe('DamageService - findOne', (): void => {
  let damageService: DamageService;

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

    userService = module.get<UserService>(UserService);
  });

  const authId: string = mockUserApiReturnDto[0].id;
  const damageId: string = mockDamageApiReturnDto[0].id;
  const anonymousAuthId = null;

  it('damage is not found', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(null);
    await expect(damageService.findOne(authId, damageId)).rejects.toThrow('Damage not found');
  });

  it('return damage state for anonymous user', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);

    const result: DamageApiReturnDto | DamageApiReturnStateDto = await damageService.findOne(anonymousAuthId, damageId);

    expect(result).toEqual(mockDamageApiReturnStateDto[0]);
  });

  it('authenticated user is not found', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.findOne(authId, damageId)).rejects.toThrow('Current user not found');
  });

  it('return damage state if user is not insured or impaired', async (): Promise<void> => {
    const damage: Damage = {
      ...mockDamages[0],
      insured: {
        ...mockDamages[0].insured,
        id: mockUsers[1].id,
      },
      impaired: {
        ...mockDamages[0].impaired,
        id: mockUsers[1].id,
      },
    };
    const currentUser: User = mockUsers[0];

    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(damage);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(currentUser);
    jest.spyOn(UtilUUID, 'equal').mockImplementation((id1: Buffer, id2: Buffer): boolean => id1 === id2);

    const result: DamageApiReturnDto | DamageApiReturnStateDto = await damageService.findOne(authId, damageId);

    expect(result).toEqual(mockDamageApiReturnStateDto[0]);
  });

  it('return full damage if user is insured', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(UtilUUID, 'equal').mockImplementation((id1: Buffer, id2: Buffer): boolean => id1 === id2);

    const result: DamageApiReturnDto | DamageApiReturnStateDto = await damageService.findOne(authId, damageId);

    expect(result).toEqual(mockDamageApiReturnDto[0]);
  });

  it('return full damage if user is impaired', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[1]);
    jest.spyOn(UtilUUID, 'equal').mockImplementation((id1: Buffer, id2: Buffer): boolean => id1 === id2);

    const result: DamageApiReturnDto | DamageApiReturnStateDto = await damageService.findOne(authId, damageId);

    expect(result).toEqual(mockDamageApiReturnDto[0]);
  });

  it('return full damage if user is investigator', async (): Promise<void> => {
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(UtilUUID, 'equal').mockImplementation((id1: Buffer, id2: Buffer): boolean => id1 === id2);

    const result: DamageApiReturnDto | DamageApiReturnStateDto = await damageService.findOne(authId, damageId);

    expect(result).toEqual(mockDamageApiReturnDto[0]);
  });
});
