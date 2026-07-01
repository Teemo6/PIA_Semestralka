import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for encoded JWT authentication token.
 * Used in the REST API.
 * server -> client.
 */
export class AuthReturnDto {
  constructor(access_token: string) {
    this.access_token = access_token;
  }

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'JWT access token for API authentication',
    example: 'JWT generated token (hidden for clarity)',
  })
  access_token: string;
}
