import { ApiProperty } from '@nestjs/swagger';
import { IsAlpha, IsBoolean, IsEmail, IsUUID } from 'class-validator';
import { User } from '@user/user.entity';
import { UtilUUID } from '@util/util.uuid';

/**
 * DTO representing user to the open world.
 * Used in the REST API.
 * server -> client.
 */
export class UserApiReturnDto {
  constructor(user: User) {
    this.id = UtilUUID.stringify(user.id);
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.email = user.email;
    this.isInvestigator = user.isInvestigator;
  }

  @IsUUID()
  @ApiProperty({
    description: 'Unique identifier for the user',
    type: String,
    example: '4f56bfc1-50e8-4879-b392-b037e59db7be',
  })
  id: string;

  @IsAlpha()
  @ApiProperty({
    description: "User's first name",
    type: String,
    example: 'John',
  })
  firstName: string;

  @IsAlpha()
  @ApiProperty({
    description: "User's last name",
    type: String,
    example: 'Doe',
  })
  lastName: string;

  @IsEmail()
  @ApiProperty({
    description: "User's email address",
    type: String,
    example: 'john.doe@example.com',
  })
  email: string;

  @IsBoolean()
  @ApiProperty({
    description: 'Indicates whether the user is an investigator',
    type: Boolean,
    example: false,
  })
  isInvestigator: boolean;
}
