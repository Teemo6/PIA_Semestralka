import { Body, Controller, Param, Patch, Post, Put, Version } from '@nestjs/common';
import { DocumentService } from '@document/document.service';
import { UploadDocumentDto } from '@document/dto/document.upload.dto';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '@auth/auth.decorator';
import { DocumentApiReturnDto } from '@document/dto/document.return.dto';
import { RequireDocumentDto } from '@document/dto/document.require.dto';
import { PatchDocumentDto } from '@document/dto/document.patch.dto';

@ApiTags('documents')
@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('')
  @Version('1')
  @ApiOperation({
    summary: 'Request a new document by an investigator',
    description: 'Allows an investigator to request a new document related to a damage record. Only investigators can make this request.',
  })
  @ApiBody({
    type: RequireDocumentDto,
    description:
      'Data for requesting a new document related to a damage record. ' +
      'Investigator must provide the damage ID, whether the document belongs to the impaired or insured party, and an optional description. ',
  })
  @ApiResponse({
    status: 201,
    description: 'Successfully created a new document.',
    type: DocumentApiReturnDto,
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
    description: 'Forbidden. Only an investigator can request a document.',
  })
  @ApiResponse({
    status: 404,
    description: 'Damage was not found.',
  })
  async createRequest(@AuthUser() authId: string, @Body() requireDocumentDto: RequireDocumentDto): Promise<DocumentApiReturnDto> {
    return await this.documentService.createRequest(authId, requireDocumentDto);
  }

  @Put(':id')
  @Version('1')
  @ApiOperation({
    summary: 'Upload a document',
    description:
      'Allows an insured or impaired user to upload a document. ' +
      'Only the user associated with the document can perform this action (indicated by belongsToImpaired). ',
  })
  @ApiBody({
    type: UploadDocumentDto,
    description: 'Data for uploading a document, including the document description and the binary data.',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully uploaded the document.',
    type: DocumentApiReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be insured or impaired.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only the user associated with the document can upload.',
  })
  @ApiResponse({
    status: 404,
    description: 'Document was not found.',
  })
  async updateUserUpload(
    @AuthUser() authId: string,
    @Param('id') documentId: string,
    @Body() updateDocumentDto: UploadDocumentDto,
  ): Promise<DocumentApiReturnDto> {
    return await this.documentService.updateUserUpload(authId, documentId, updateDocumentDto);
  }

  @Patch(':id')
  @Version('1')
  @ApiOperation({
    summary: 'Change state of the document',
    description: 'Allows an investigator to accept, reject or revoke a document. Only investigators can perform this action.',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully changed state of the document.',
    type: DocumentApiReturnDto,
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
    description: 'Forbidden. Only an investigator can change state of document.',
  })
  @ApiResponse({
    status: 404,
    description: 'Document was not found.',
  })
  async updateInvestigatorAccept(
    @AuthUser() authId: string,
    @Param('id') documentId: string,
    @Body() patchDocumentDto: PatchDocumentDto,
  ): Promise<DocumentApiReturnDto> {
    return await this.documentService.updateInvestigatorDocumentState(authId, documentId, patchDocumentDto);
  }
}
