import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for sending a chat message to this API.
 * Used in the REST API.
 * client -> server.
 */
export class PusherPostDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'Message to be sent from the client',
    example: 'Hello, I need help with something...',
  })
  message: string;
}
