import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';

/**
 * DTO for reporting (creating) new damage by an insured.
 * Used in the REST API.
 * client -> server.
 */
export class CreateDamageDto {
  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({
    description: 'The UUID of the impaired individual',
    example: 'b89c82d9-0902-459a-b80b-c25f66a53765',
  })
  impairedId: string;

  @IsNotEmpty()
  @IsDateString()
  @ApiProperty({
    description: 'The timestamp when the damage occurred',
    example: '2024-11-05T15:00:00.000Z',
  })
  timestamp: Date;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'Longitude and latitude, where the damage occurred (optional)',
    example: 'Point(49.746316 13.370865)',
    required: true,
  })
  location: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'A detailed description of the damage (optional)',
    example: 'The vehicle was rear-ended by another car.',
    required: true,
  })
  description: string;
}
