import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

/**
 * DTO for requesting (creating) a new document by an investigator.
 * Used in the REST API.
 * client -> server.
 */
export class RequireDocumentDto {
  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({
    description: 'The UUID of the damage record this document is associated with',
    example: 'd8c0b0c8-17f9-44ec-99e7-8f66e99a3b5e',
  })
  damageId: string;

  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({
    description: 'true = required by impaired, false = required by insured',
  })
  belongsToImpaired: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'A description of the document (optional)',
    example: 'A report describing the damage in detail.',
    required: false,
  })
  description?: string;
}
