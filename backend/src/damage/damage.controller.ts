import { Controller, Get, Post, Body, Put, Param, Query, Patch, Version } from '@nestjs/common';
import { ApiBody, ApiExtraModels, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags, refs } from '@nestjs/swagger';
import { SkipAuth, AuthUser } from '@auth/auth.decorator';
import { DamageService } from '@damage/damage.service';
import { CreateDamageDto } from '@damage/dto/damage.create.dto';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';
import { UpdateDamageDto } from '@damage/dto/damage.update.dto';
import { PatchDamageDto } from '@damage/dto/damage.patch.dto';

@ApiTags('damages')
@Controller('damages')
export class DamageController {
  constructor(private readonly damageService: DamageService) {}

  @Post()
  @Version('1')
  @ApiOperation({
    summary: 'Report a damage as insured',
    description:
      'Allows users to report a new damage as insured. ' +
      'It requires details about the damage, including the impaired party. ' +
      'Investigator cannot report a damage or be responsible for it. ',
  })
  @ApiBody({
    type: CreateDamageDto,
    description: 'Details of the damage being reported, including impaired party and damage description.',
  })
  @ApiResponse({
    status: 201,
    description: 'Successfully created a new damage.',
    type: DamageApiReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be authorized and not investigator.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Investigator cannot report damage or be responsible for it.',
  })
  @ApiResponse({
    status: 404,
    description: 'Impaired not found.',
  })
  async create(@AuthUser() authId: string, @Body() createDamageDto: CreateDamageDto): Promise<DamageApiReturnDto> {
    return await this.damageService.reportDamage(authId, createDamageDto);
  }

  @Get()
  @Version('1')
  @SkipAuth()
  @ApiExtraModels(DamageApiReturnDto, DamageApiReturnStateDto)
  @ApiOperation({
    summary: 'Retrieve damage records based on authorization',
    description: 'Retrieves all damage records, depending on the user authorization and state filter (optional).',
  })
  @ApiResponse({
    status: 200,
    description:
      "Success: returns damage records based on the user's privilege. " +
      'Anonymous users will receive a state-level view (DamageApiReturnStateDto). ' +
      'Authorized impaired or insured will receive their own damage records (DamageApiReturnDto). ' +
      'Authorized investigator will receive all damage records (DamageApiReturnDto).',
    schema: { oneOf: refs(DamageApiReturnDto, DamageApiReturnStateDto) },
    isArray: true,
  })
  @ApiQuery({
    name: 'state',
    required: false,
    description:
      "Filter for state. If omitted, all possible damages are returned. 'resolved' = ACCEPTED, REJECTED - 'unresolved' = STARTED, PROCESSING",
    enum: ['resolved', 'unresolved'],
  })
  @ApiResponse({
    status: 404,
    description: 'Not found. Provided filter query parameter has an invalid value.',
  })
  async findAll(@AuthUser() authId: string | null, @Query('filter') filter: string): Promise<DamageApiReturnDto[] | DamageApiReturnStateDto[]> {
    if (filter != null) {
      return await this.damageService.findAllFilter(authId, filter);
    }
    return await this.damageService.findAll(authId);
  }

  @Get(':id')
  @Version('1')
  @SkipAuth()
  @ApiOperation({
    summary: 'Retrieve a specific damage',
    description: 'Retrieves a damage by its ID.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the damage to retrieve',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved the damage.',
    type: DamageApiReturnDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Damage not found.',
  })
  async findOne(@AuthUser() authId: string | null, @Param('id') damageId: string): Promise<DamageApiReturnDto | DamageApiReturnStateDto> {
    return await this.damageService.findOne(authId, damageId);
  }

  @Put(':id')
  @Version('1')
  @ApiOperation({
    summary: 'Update a damage',
    description:
      'Allows insured to update an existing damage in STARTED state. ' +
      'Allows investigator to update an existing damage in PROCESSING state. ' +
      'Insured and investigator cannot update in any other state. ' +
      'Impaired cannot modify at all. ',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the damage to update',
  })
  @ApiBody({ type: UpdateDamageDto })
  @ApiResponse({
    status: 200,
    description: 'Successfully updated the damage.',
    type: DamageApiReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be insured/investigator.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Insured can update only in STARTED, investigator only in PROCESSING.',
  })
  @ApiResponse({
    status: 404,
    description: 'Damage not found.',
  })
  async updateDamage(
    @AuthUser() authId: string,
    @Param('id') damageId: string,
    @Body() updateDamageDto: UpdateDamageDto,
  ): Promise<DamageApiReturnDto> {
    return await this.damageService.updateDamage(authId, damageId, updateDamageDto);
  }

  @Patch(':id')
  @Version('1')
  @ApiOperation({
    summary: 'Change state of the damage',
    description:
      'Allows an investigator to process, accept or reject damage. ' +
      'Only investigators can perform this action. ' +
      'After processing, the damage can be modified only by investigator. ' +
      'Before accepting or rejecting, will check for any unresolved documents. ' +
      'After accepting or rejecting, the damage is closed and cannot be modified at all. ',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'UUID of the damage to update',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully updated the damage to REJECTED state.',
    type: DamageApiReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be investigator.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only an investigator can reject a damage. Damage also may have unresolved documents.',
  })
  @ApiResponse({
    status: 404,
    description: 'Damage not found.',
  })
  async updateInvestigatorState(
    @AuthUser() authId: string,
    @Param('id') damageId: string,
    @Body() patchDamageDto: PatchDamageDto,
  ): Promise<DamageApiReturnDto> {
    return await this.damageService.updateInvestigatorDamageState(authId, damageId, patchDamageDto);
  }
}
