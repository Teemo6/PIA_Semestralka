import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Damage, DamageState } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { mockNewDamageId, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { CreateDamageDto } from '@damage/dto/damage.create.dto';
import { UtilUUID } from '@util/util.uuid';
import { User } from '@user/user.entity';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';

describe('DamageService - reportDamage', (): void => {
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
  const impairedId: string = mockUserApiReturnDto[1].id;
  const createDamageDto: CreateDamageDto = {
    description: 'Damage description',
    location: 'POINT(10 20)',
    impairedId: impairedId,
    timestamp: new Date(),
  };

  it('happy day', async (): Promise<void> => {
    const currentUser: User = mockUsers[0];
    const impairedUser: User = mockUsers[1];
    const savedDamage: Damage = {
      id: UtilUUID.binarify(mockNewDamageId)!,
      insured: currentUser,
      impaired: impairedUser,
      state: DamageState.STARTED,
      description: createDamageDto.description,
      location: createDamageDto.location,
      timestamp: createDamageDto.timestamp,
      documents: [],
    };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(currentUser).mockResolvedValueOnce(impairedUser);

    jest.spyOn(damageRepository, 'create').mockReturnValue(savedDamage);
    jest.spyOn(damageRepository, 'save').mockResolvedValue(savedDamage);

    const result: DamageApiReturnDto = await damageService.reportDamage(authId, createDamageDto);

    expect(result).toMatchObject({
      insured: mockUserApiReturnDto[0],
      impaired: mockUserApiReturnDto[1],
      state: DamageState.STARTED,
      description: createDamageDto.description,
    });
    expect(damageRepository.create).toHaveBeenCalledWith({
      ...createDamageDto,
      insured: currentUser,
      impaired: impairedUser,
      state: DamageState.STARTED,
    });
    expect(damageRepository.save).toHaveBeenCalledWith(savedDamage);
  });

  it('current user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.reportDamage(authId, createDamageDto)).rejects.toThrow('Current user not found');
    expect(userService.findOneService).toHaveBeenCalledWith(authId);
  });

  it('authId is the same as impairedId', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValue(mockUsers[0]);

    const invalidCreateDamageDto = { ...createDamageDto, impairedId: authId };

    await expect(damageService.reportDamage(authId, invalidCreateDamageDto)).rejects.toThrow('Cannot report damage as both insured and impaired');
    expect(userService.findOneService).toHaveBeenCalledWith(authId);
  });

  it('impaired user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]).mockResolvedValueOnce(null);

    await expect(damageService.reportDamage(authId, createDamageDto)).rejects.toThrow('Impaired not found');
    expect(userService.findOneService).toHaveBeenCalledWith(createDamageDto.impairedId);
  });

  it('either current or impaired user is an investigator', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]).mockResolvedValueOnce(mockUsers[1]);
    await expect(damageService.reportDamage(authId, createDamageDto)).rejects.toThrow('Investigator cannot be responsible for the damage');

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]).mockResolvedValueOnce(mockUsers[2]);
    await expect(damageService.reportDamage(authId, createDamageDto)).rejects.toThrow('Investigator cannot be responsible for the damage');
  });
});
