import { UserService } from '@user/user.service';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Damage, DamageState } from '@damage/damage.entity';
import { DamageService } from '@damage/damage.service';
import { mockUserApiReturnDto, mockUsers } from '../../mock/mock.repository.user';
import { mockDamageApiReturnDto, mockDamages, mockRepositoryDamage } from '../../mock/mock.repository.damage';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { PatchDamageDto } from '@damage/dto/damage.patch.dto';
import { mockDocuments } from '../../mock/mock.repository.document';

describe('DamageService - updateInvestigatorDamageState', (): void => {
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
  const patchDamageDto: PatchDamageDto = {
    state: DamageState.PROCESSING,
  };

  it('happy day', async (): Promise<void> => {
    const updatedDamage: Damage = { ...mockDamages[0], state: DamageState.PROCESSING };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);
    jest.spyOn(damageRepository, 'save').mockResolvedValue(updatedDamage);

    const result: DamageApiReturnDto = await damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto);

    expect(result).toMatchObject({ state: DamageState.PROCESSING });
    expect(damageRepository.save).toHaveBeenCalledWith(expect.objectContaining({ state: DamageState.PROCESSING }));
  });

  it('current user is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto)).rejects.toThrow('Current user not found');
    expect(userService.findOneService).toHaveBeenCalledWith(authId);
  });

  it('current user is not an investigator', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[0]);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto)).rejects.toThrow(
      'Only investigator can change damage state',
    );
  });

  it('damage is not found', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(null);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto)).rejects.toThrow('Could not find damage');
  });

  it('damage state is already processed when changing to PROCESSING', async (): Promise<void> => {
    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[1]);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto)).rejects.toThrow(
      'The damage has already been processed',
    );
  });

  it('damage was not reviewed yet and trying to approve/reject', async (): Promise<void> => {
    const patchDtoApprove: PatchDamageDto = { state: DamageState.APPROVED };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[0]);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDtoApprove)).rejects.toThrow('Damage was not reviewed yet');
  });

  it('final decision has already been made and trying to approve/reject again', async (): Promise<void> => {
    const patchDtoReject: PatchDamageDto = { state: DamageState.REJECTED };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[2]);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDtoReject)).rejects.toThrow('Cannot change final decision');
  });

  it('unsupported state change', async (): Promise<void> => {
    const patchDtoReject: PatchDamageDto = { state: DamageState.STARTED };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(mockDamages[2]);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDtoReject)).rejects.toThrow('Unsupported state change');
  });

  it('some documents are still waiting for revision', async (): Promise<void> => {
    const damage: Damage = {
      ...mockDamages[1],
      documents: [mockDocuments[0]],
    };
    const patchDtoApprove: PatchDamageDto = { state: DamageState.APPROVED };

    jest.spyOn(userService, 'findOneService').mockResolvedValueOnce(mockUsers[2]);
    jest.spyOn(damageService, 'findOneService').mockResolvedValueOnce(damage);

    await expect(damageService.updateInvestigatorDamageState(authId, damageId, patchDtoApprove)).rejects.toThrow(
      'Some documents are still waiting for revision',
    );
  });
});
