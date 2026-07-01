import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

/**
 * DTO for updating damage by an insured or an investigator.
 * Used in the REST API.
 * client -> server.
 */
export class UpdateDamageDto {
  @IsOptional()
  @IsDateString()
  @ApiProperty({
    description: 'The timestamp when the damage occurred (optional)',
    example: '2024-11-05T15:00:00.000Z',
    required: false,
  })
  timestamp?: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Longitude and latitude, where the damage occurred (optional)',
    example: 'Point(49.746316 13.370865)',
    required: false,
  })
  location?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'A detailed description of the damage (optional)',
    example: 'The vehicle was rear-ended by another car.',
    required: false,
  })
  description?: string;
}
