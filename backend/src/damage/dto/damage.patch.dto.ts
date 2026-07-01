import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DamageState } from '@damage/damage.entity';

/**
 * DTO for changing state of damage by an investigator.
 * Used in the REST API.
 * client -> server.
 */
export class PatchDamageDto {
  @IsNotEmpty()
  @IsEnum([DamageState.PROCESSING, DamageState.APPROVED, DamageState.REJECTED])
  @ApiProperty({
    description: 'State that should the document change into.',
    enum: [DamageState.PROCESSING, DamageState.APPROVED, DamageState.REJECTED],
  })
  state: DamageState;
}
