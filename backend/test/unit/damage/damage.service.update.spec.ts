import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Damage } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { mockDamageApiReturnDto, mockDamages, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { UtilUUID } from '@util/util.uuid';
import { User } from '@user/user.entity';
import { UpdateDamageDto } from '@damage/dto/damage.update.dto';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';

describe('DamageService - updateDamage', (): void => {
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
  const damageId: string = mockDamageApiReturnDto[0].id;
  const updateDamageDto: UpdateDamageDto = {
    description: 'Updated description',
    location: 'POINT(10 20)',
    timestamp: new Date(),
  };

  it('happy day', async (): Promise<void> => {
    const currentUser: User = mockUsers[0];
    const damage: Damage = mockDamages[0];

    const updatedDamage = {
      ...damage,
      ...updateDamageDto,
    };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(currentUser);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(damage);
    jest.spyOn(UtilUUID, 'equal').mockReturnValue(true);
    jest.spyOn(damageRepository, 'save').mockResolvedValue(updatedDamage);

    const result: DamageApiReturnDto = await damageService.updateDamage(authId, damageId, updateDamageDto);

    expect(result).toMatchObject({
      description: updateDamageDto.description,
      location: updateDamageDto.location,
      timestamp: updateDamageDto.timestamp,
    });
    expect(damageRepository.save).toHaveBeenCalledWith(expect.objectContaining(updatedDamage));
  });

  it('happy day with missing properties', async (): Promise<void> => {
    const damage: Damage = mockDamages[0];

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(damage);
    jest.spyOn(UtilUUID, 'equal').mockReturnValue(true);
    jest.spyOn(damageRepository, 'save').mockResolvedValue(damage);

    const result: DamageApiReturnDto = await damageService.updateDamage(authId, damageId, {});

    expect(result).toMatchObject({
      description: damage.description,
      location: damage.location,
      timestamp: damage.timestamp,
    });
    expect(damageRepository.save).toHaveBeenCalledWith(expect.objectContaining(damage));
  });

  it('current user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Current user not found');
    expect(userService.findOneService).toHaveBeenCalledWith(authId);
  });

  it('damage is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValue(mockUsers[0]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Could not find damage');
    expect(damageService.findOneService).toHaveBeenCalledWith(damageId);
  });

  it('investigator modifies a STARTED state damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify before starting investigation');
  });

  it('investigator modifies an APPROVED damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[2]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify closed damage');
  });

  it('investigator modifies a REJECTED damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[3]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify closed damage');
  });

  it('non-investigator modifies a PROCESSING damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[1]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify ongoing investigation');
  });

  it('non-investigator modifies an APPROVED damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[2]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify ongoing investigation');
  });

  it('non-investigator modifies a REJECTED damage', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[3]);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify ongoing investigation');
  });

  it('impaired user tries to modify', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[1]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(UtilUUID, 'equal').mockReturnValue(false);

    await expect(damageService.updateDamage(authId, damageId, updateDamageDto)).rejects.toThrow('Cannot modify as impaired');
  });
});
