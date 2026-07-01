import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';
import { UtilUUID } from '@util/util.uuid';
import { Damage, DamageState } from '@damage/damage.entity';

/**
 * DTO representing damage state to the open world.
 * Used in the REST API.
 * server -> client.
 */
export class DamageApiReturnStateDto {
  constructor(damage: Damage) {
    this.id = UtilUUID.stringify(damage.id);
    this.state = damage.state;
  }

  @IsUUID()
  @ApiProperty({
    description: 'Unique identifier for the damage record',
    type: String,
    example: '1b2d17b6-1a64-4f4b-8e3c-cc84a8c764ab',
  })
  id: string;

  @IsEnum(DamageState)
  @ApiProperty({
    description: 'Current state of the damage report',
    enum: DamageState,
    example: DamageState.STARTED,
  })
  state: DamageState;
}
