import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsDateString, IsEnum, IsInstance, IsString, IsUUID, ValidateNested } from 'class-validator';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import { UtilUUID } from '@util/util.uuid';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';
import { Document } from '@document/document.entity';
import { Damage, DamageState } from '@damage/damage.entity';

/**
 * DTO representing damage to the open world.
 * Used in the REST API.
 * server -> client.
 */
export class DamageApiReturnDto {
  constructor(damage: Damage) {
    this.id = UtilUUID.stringify(damage.id);
    this.state = damage.state;
    this.insured = new UserApiReturnDto(damage.insured);
    this.impaired = new UserApiReturnDto(damage.impaired);
    this.documents = (damage.documents || []).map((document: Document): DocumentApiReturnDto => new DocumentApiReturnDto(document));
    this.timestamp = damage.timestamp;
    this.location = damage.location;
    this.description = damage.description;
    this.state = damage.state;
  }

  @IsUUID()
  @ApiProperty({
    description: 'Unique identifier for the damage record',
    type: String,
    example: '1b2d17b6-1a64-4f4b-8e3c-cc84a8c764ab',
  })
  id: string;

  @IsInstance(UserApiReturnDto)
  @ApiProperty({
    description: 'The insured user related to the damage',
    type: UserApiReturnDto,
  })
  insured: UserApiReturnDto;

  @IsInstance(UserApiReturnDto)
  @ApiProperty({
    description: 'The impaired user related to the damage',
    type: UserApiReturnDto,
  })
  impaired: UserApiReturnDto;

  @IsArray()
  @ValidateNested({ each: true })
  @IsInstance(DocumentApiReturnDto, { each: true })
  @ApiProperty({
    description: 'Documents related to the damage (such as photos, reports, etc.)',
    type: DocumentApiReturnDto,
  })
  documents: DocumentApiReturnDto[];

  @IsDateString()
  @ApiProperty({
    description: 'Timestamp of when the damage has happened',
    type: String,
    example: '2024-10-10T12:00:00.000Z',
  })
  timestamp: Date;

  @IsString()
  @ApiProperty({
    description: 'Longitude and latitude, where the damage occurred',
    type: String,
    example: 'Point(49.746316 13.370865)',
  })
  location: string;

  @IsString()
  @ApiProperty({
    description: 'A detailed description of the damage',
    type: String,
    example: 'The car was damaged in a collision with another vehicle.',
  })
  description: string;

  @IsEnum(DamageState)
  @ApiProperty({
    description: 'Current state of the damage report',
    enum: DamageState,
    example: DamageState.STARTED,
  })
  state: DamageState;
}
