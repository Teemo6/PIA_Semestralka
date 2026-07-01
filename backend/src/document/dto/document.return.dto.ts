import { UtilUUID } from '@util/util.uuid';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsEnum, IsString, IsUUID } from 'class-validator';
import { Document, DocumentState } from '@document/document.entity';

/**
 * DTO representing document to the open world.
 * Used in the REST API.
 * server -> client.
 */
export class DocumentApiReturnDto {
  constructor(document: Document) {
    this.id = UtilUUID.stringify(document.id);
    this.timestamp = document.timestamp;
    this.description = document.description;
    this.data = document.data;
    this.state = document.state;
    this.belongsToImpaired = document.belongsToImpaired;
  }

  @IsUUID()
  @ApiProperty({
    description: 'Unique identifier for the document',
    type: String,
    example: '4b1e1bc8-d6b5-4f6d-bc1f-6ed23553767e',
  })
  id: string;

  @IsDateString()
  @ApiProperty({
    description: 'Timestamp when the document was requested, created or last updated',
    type: String,
    example: '2025-01-22T12:00:00.000Z',
  })
  timestamp: Date;

  @IsString()
  @ApiProperty({
    description: 'Brief description of the document',
    type: String,
    example: 'Insurance claim document',
  })
  description: string;

  @ApiProperty({
    description: 'Raw data content of the document, typically a binary file',
    type: Buffer,
    example: 'Base64 encoded document content (hidden for clarity)',
  })
  data: Buffer;

  @IsEnum(DocumentState)
  @ApiProperty({
    description: 'Current state of the document, which represents the workflow status of the document.',
    enum: DocumentState,
    example: DocumentState.UPLOADED,
  })
  state: DocumentState;

  @IsBoolean()
  @ApiProperty({
    description: 'true = belongs to impaired, false = belongs to insured',
  })
  belongsToImpaired: boolean;
}
