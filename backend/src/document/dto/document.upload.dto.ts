import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO for uploading (updating) a requested document by an insured/impaired.
 * Used in the REST API.
 * client -> server.
 */
export class UploadDocumentDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'A brief description of the document. This should explain what the document contains or its purpose.',
    example: 'Updated report describing the damage more accurately.',
  })
  description: string;

  @IsNotEmpty()
  @ApiProperty({
    description: 'The actual document data, which can either be a new file (e.g., PDF, DOCX) or content to be stored.',
    format: 'binary',
    example: 'data:application/pdf;base64,JVBERi0xLjQKJY...==',
  })
  data: Buffer;
}
