import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Damage, DamageState } from '@damage/damage.entity';
import { CreateDamageDto } from '@damage/dto/damage.create.dto';
import { UtilUUID } from '@util/util.uuid';
import { User } from '@user/user.entity';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';
import { UserService } from '@user/user.service';
import { Document, DocumentState } from '@document/document.entity';
import { UpdateDamageDto } from '@damage/dto/damage.update.dto';
import { PatchDamageDto } from '@damage/dto/damage.patch.dto';

@Injectable()
export class DamageService {
  private readonly logger: Logger = new Logger(DamageService.name);

  constructor(
    @InjectRepository(Damage)
    private readonly damageRepository: Repository<Damage>,
    private readonly userService: UserService,
  ) {}

  /**
   * Report (create) new damage as an insured party.
   * Investigator cannot be responsible for the damage.
   * @param authId  authenticated user UUID string.
   * @param createDamageDto details of the reported damage including impaired party.
   */
  async reportDamage(authId: string, createDamageDto: CreateDamageDto): Promise<DamageApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Impaired has same id as the user reporting the damage
    if (authId == createDamageDto.impairedId) {
      this.logger.error('Cannot report damage as both insured and impaired');
      throw new BadRequestException('Cannot report damage as both insured and impaired');
    }

    // Find impaired
    const impaired: User | null = await this.userService.findOneService(createDamageDto.impairedId);
    if (!impaired) {
      this.logger.error('Impaired not found');
      throw new NotFoundException('Impaired not found');
    }

    // Investigator cannot report the damage, impaired cannot be investigator
    if (current.isInvestigator || impaired.isInvestigator) {
      this.logger.error('Investigator cannot be responsible for the damage');
      throw new ForbiddenException('Investigator cannot be responsible for the damage');
    }

    // Create and save
    const newDamage: Damage = this.damageRepository.create({
      ...createDamageDto,
      insured: current,
      impaired: impaired,
      state: DamageState.STARTED,
    });

    const damage: Damage = await this.damageRepository.save(newDamage);
    return new DamageApiReturnDto(damage);
  }

  /**
   * Find all damages.
   * Anonymous will see only damage state.
   * Insured/impaired will see the damages they are associated with.
   * Investigator will see all damages.
   * @param authId authenticated user UUID string, can be null.
   */
  async findAll(authId: string | null): Promise<DamageApiReturnDto[] | DamageApiReturnStateDto[]> {
    // Anonymous, return only damage states
    if (!authId) {
      const damages: Damage[] = await this.damageRepository.find();
      return damages.map((damage: Damage): DamageApiReturnStateDto => new DamageApiReturnStateDto(damage));
    }

    // Authorized, check if user is valid
    const user: User | null = await this.userService.findOneService(authId);
    if (!user) {
      this.logger.error('Could not find currently logged user');
      throw new NotFoundException('Could not find currently logged user');
    }

    // Insured/impaired, return only their own damages
    if (!user.isInvestigator) {
      const damages: Damage[] = await this.damageRepository.find({
        where: [{ insured: { id: user.id } }, { impaired: { id: user.id } }],
        order: { timestamp: 'DESC' },
      });
      return damages.map((damage: Damage): DamageApiReturnDto => new DamageApiReturnDto(damage));
    }

    // Investigator, return all damages
    const damages: Damage[] = await this.damageRepository.find({ order: { timestamp: 'DESC' } });
    return damages.map((damage: Damage): DamageApiReturnDto => new DamageApiReturnDto(damage));
  }

  /**
   * Find all damages.
   * Anonymous will see only damage state.
   * Insured/impaired will see the damages they are associated with.
   * Investigator will see all damages.
   * Filter can be used to show resolved/unresolved damages.
   * @param authId authenticated user UUID string, can be null.
   * @param filter 'resolved', 'unresolved'.
   */
  async findAllFilter(authId: string | null, filter: string): Promise<DamageApiReturnDto[] | DamageApiReturnStateDto[]> {
    // Apply filter
    let damageFilter: DamageState[] = [];
    if (filter == 'resolved') {
      damageFilter = [DamageState.APPROVED, DamageState.REJECTED];
    } else if (filter == 'unresolved') {
      damageFilter = [DamageState.STARTED, DamageState.PROCESSING];
    } else {
      this.logger.error('Unknown filter');
      this.logger.debug(filter);
      throw new NotFoundException('Unknown filter');
    }

    // Anonymous, return only damage states
    if (!authId) {
      const damages: Damage[] = await this.damageRepository.find({ where: { state: In(damageFilter) } });
      return damages.map((damage: Damage): DamageApiReturnStateDto => new DamageApiReturnStateDto(damage));
    }

    // Authorized, check if user is valid
    const user: User | null = await this.userService.findOneService(authId);
    if (!user) {
      this.logger.error('Could not find currently logged user');
      throw new NotFoundException('Could not find currently logged user');
    }

    // Insured/impaired, return only their own damages
    if (!user.isInvestigator) {
      const damages: Damage[] = await this.damageRepository.find({
        where: [
          {
            state: In(damageFilter),
            insured: { id: user.id },
          },
          {
            state: In(damageFilter),
            impaired: { id: user.id },
          },
        ],
        order: { state: 'ASC', timestamp: 'DESC' },
      });
      return damages.map((damage: Damage): DamageApiReturnDto => new DamageApiReturnDto(damage));
    }

    // Investigator, return all damages
    const damages: Damage[] = await this.damageRepository.find({
      where: { state: In(damageFilter) },
      order: { state: 'ASC', timestamp: 'DESC' },
    });
    return damages.map((damage: Damage): DamageApiReturnDto => new DamageApiReturnDto(damage));
  }

  /**
   * Find one damage based on id.
   * Anonymous will see only damage state.
   * Insured/impaired will see the result only if they are associated with the damage.
   * Investigator can look at any damage.
   * @param authId authenticated user UUID string, can be null.
   * @param damageId damage string UUID to be fetched.
   */
  async findOne(authId: string | null, damageId: string): Promise<DamageApiReturnDto | DamageApiReturnStateDto> {
    // Fetch damage
    const damage: Damage | null = await this.findOneService(damageId);
    if (!damage) {
      this.logger.error('Damage not found ' + damageId);
      throw new NotFoundException('Damage not found');
    }

    // Anonymous, return damage state
    if (!authId) {
      return new DamageApiReturnStateDto(damage);
    }

    // Authorized, check if user is valid
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Not investigator and not interested in the damage, return state
    if (!current.isInvestigator && !UtilUUID.equal(damage.insured.id, current.id) && !UtilUUID.equal(damage.impaired.id, current.id)) {
      this.logger.debug(`insured  ${UtilUUID.stringify(damage.insured.id)}`);
      this.logger.debug(`impaired ${UtilUUID.stringify(damage.impaired.id)}`);
      this.logger.debug(`current  ${UtilUUID.stringify(current.id)}`);
      return new DamageApiReturnStateDto(damage);
    }

    // Insured/impaired/investigator, return full damage record
    return new DamageApiReturnDto(damage);
  }

  /**
   * Update damage information based on authorization level.
   * Insured can update only if the damage is in STARTED state.
   * Investigator can update only if the damage is in PROCESSING state.
   * Impaired cannot update at all.
   * @param authId authenticated user UUID string.
   * @param damageId damage string UUID to be modified.
   * @param updateDamageDto DTO containing the update.
   */
  async updateDamage(authId: string, damageId: string, updateDamageDto: UpdateDamageDto): Promise<DamageApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    const damage: Damage | null = await this.findOneService(damageId);
    if (!damage) {
      this.logger.error('Could not find damage');
      throw new NotFoundException('Could not find damage');
    }

    // Investigator
    if (current.isInvestigator) {
      // Investigator cannot modify if they haven't seen the report yet
      if (damage.state == DamageState.STARTED) {
        this.logger.error('Cannot modify before starting investigation');
        throw new ForbiddenException('Cannot modify before starting investigation');
      }
      // Investigator cannot modify closed case
      if (damage.state == DamageState.APPROVED || damage.state == DamageState.REJECTED) {
        this.logger.error('Cannot modify closed damage');
        throw new ForbiddenException('Cannot modify closed damage');
      }
    }
    // Insured / impaired
    else {
      // Insured can modify only in STARTED state
      if (damage.state != DamageState.STARTED) {
        this.logger.error('Cannot modify ongoing investigation');
        throw new ForbiddenException('Cannot modify ongoing investigation');
      }
      // Only insured can modify report
      if (!UtilUUID.equal(damage.insured.id, current.id)) {
        this.logger.error('Cannot modify as impaired');
        throw new ForbiddenException('Cannot modify as impaired');
      }
    }

    const updated: Damage = <Damage>{
      ...damage,
      timestamp: updateDamageDto.timestamp ?? damage.timestamp,
      description: updateDamageDto.description ?? damage.description,
      location: updateDamageDto.location ?? damage.location,
    };

    const saved: Damage = await this.damageRepository.save(updated);
    return new DamageApiReturnDto(saved);
  }

  /**
   * Update damage state based on authorization level.
   * Only investigator can update state.
   * @param authId authenticated user UUID string.
   * @param damageId damage string UUID to be modified.
   * @param patchDamageDto DTO containing which state should the damage be switched to
   */
  async updateInvestigatorDamageState(authId: string, damageId: string, patchDamageDto: PatchDamageDto): Promise<DamageApiReturnDto> {
    const current: User | null = await this.userService.findOneService(authId);
    if (!current) {
      this.logger.error('Current user not found');
      throw new NotFoundException('Current user not found');
    }

    // Insured/impaired are not authorized
    if (!current.isInvestigator) {
      this.logger.error('Only investigator can change damage state');
      throw new ForbiddenException('Only investigator can change damage state');
    }

    const damage: Damage | null = await this.findOneService(damageId);
    if (!damage) {
      this.logger.error('Could not find damage');
      throw new NotFoundException('Could not find damage');
    }

    // Start processing
    if (patchDamageDto.state == DamageState.PROCESSING) {
      if (damage.state != DamageState.STARTED) {
        this.logger.error('The damage has already been processed');
        throw new ForbiddenException('The damage has already been processed');
      }
    }
    // Approve/reject
    else if (patchDamageDto.state == DamageState.APPROVED || patchDamageDto.state == DamageState.REJECTED) {
      // Damage was not reviewed yet
      if (damage.state == DamageState.STARTED) {
        this.logger.error('Damage was not reviewed yet');
        throw new ForbiddenException('Damage was not reviewed yet');
      }

      // After approving/rejecting, investigator cannot change his mind
      if (damage.state == DamageState.APPROVED || damage.state == DamageState.REJECTED) {
        this.logger.error('Cannot change final decision');
        throw new ForbiddenException('Cannot change final decision');
      }

      // Check if all documents are also closed
      if (
        !damage.documents.every(
          (document: Document): boolean => document.state === DocumentState.REJECTED || document.state === DocumentState.APPROVED,
        )
      ) {
        this.logger.error('Some documents are still waiting for revision');
        throw new ForbiddenException('Some documents are still waiting for revision');
      }
    }
    // This should not happen, no controller is calling this function with DamageState.STARTED
    else {
      this.logger.error('Unsupported state change');
      this.logger.debug(patchDamageDto.state);
      throw new NotFoundException('Unsupported state change');
    }

    const updated: Damage = <Damage>{
      ...damage,
      state: patchDamageDto.state,
    };

    const saved: Damage = await this.damageRepository.save(updated);
    return new DamageApiReturnDto(saved);
  }

  /**
   * Used internally to fetch Damage from the repository.
   * The relations are automatically fetched because of eager loading.
   * @param id string UUID.
   */
  async findOneService(id: string): Promise<Damage | null> {
    const binaryId: Buffer | null = UtilUUID.binarify(id);
    if (!binaryId) {
      this.logger.error('Damage invalid UUID');
      throw new NotFoundException('Damage invalid UUID');
    }
    return await this.damageRepository.findOneBy({ id: binaryId });
  }
}
