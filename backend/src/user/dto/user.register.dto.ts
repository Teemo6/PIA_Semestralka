import { ApiProperty } from '@nestjs/swagger';
import { IsAlpha, IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO for registering (creating) a new user.
 * Used in the REST API.
 * client -> server.
 */
export class RegisterUserDto {
  @IsNotEmpty()
  @IsAlpha()
  @MaxLength(64)
  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
  })
  firstName: string;

  @IsNotEmpty()
  @IsAlpha()
  @MaxLength(64)
  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
  })
  lastName: string;

  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({
    description: 'The email address of the user',
    example: 'john.doe@example.com',
  })
  email: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'The password for the user account',
    example: 'password123',
  })
  password: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    description: 'Indicates whether the user is an investigator (optional)',
    example: true,
    format: 'boolean',
    required: false,
    default: false,
  })
  isInvestigator?: boolean;
}
