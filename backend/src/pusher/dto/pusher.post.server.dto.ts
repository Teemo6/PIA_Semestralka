import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for sending a chat message to the Pusher server.
 * This DTO defines the content of messages get from pusher.subscribe() on the frontend.
 * server -> Pusher -> client
 */
export class PusherPostServerDto {
  constructor(id: string, username: string, message: string) {
    this.id = id;
    this.username = username;
    this.message = message;
  }

  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({
    description: 'The unique identifier of the user sending the message.',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'The username of the user sending the message. Format is firstName lastName I/U (investigator/user) and first 4 characters of UUID',
    example: 'John Doe U-42a2',
  })
  username: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'The content of the chat message.',
    example: 'Hello, I need help with something...',
  })
  message: string;
}
