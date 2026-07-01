import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentState } from '@document/document.entity';

/**
 * DTO for changing state of a document by an investigator.
 * Used in the REST API.
 * client -> server.
 */
export class PatchDocumentDto {
  @IsNotEmpty()
  @IsEnum([DocumentState.APPROVED, DocumentState.REJECTED, DocumentState.REVOKED])
  @ApiProperty({
    description: 'State that should the document change into.',
    enum: [DocumentState.APPROVED, DocumentState.REJECTED, DocumentState.REVOKED],
  })
  state: DocumentState;
}
