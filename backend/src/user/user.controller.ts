import { Controller, Get, Post, Body, Param, Version } from '@nestjs/common';
import { UserService } from '@user/user.service';
import { RegisterUserDto } from '@user/dto/user.register.dto';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, SkipAuth } from '@auth/auth.decorator';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Version('1')
  @SkipAuth()
  @ApiOperation({
    summary: 'Register new user',
    description:
      'Allows anyone to create a new account. ' +
      'Investigator account can also be created. ' +
      'The reason is for easier semester work evaluation. ' +
      'I would not implement this in real app. ',
  })
  @ApiBody({
    type: RegisterUserDto,
    description: 'Details of the user account.',
  })
  @ApiResponse({
    status: 201,
    description: 'Successfully created a new user.',
    type: DamageApiReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Email in use or missing password.',
  })
  async create(@Body() registerUserDto: RegisterUserDto): Promise<UserApiReturnDto> {
    return await this.userService.create(registerUserDto);
  }

  @Get()
  @Version('1')
  @ApiOperation({
    summary: 'Retrieve all users',
    description: 'Fetches all user details. Only authenticated user can do this action. Ordered list where first are non-investigators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved all users.',
    type: UserApiReturnDto,
    isArray: true,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be authorized (not anonymous).',
  })
  @ApiResponse({
    status: 404,
    description: 'Current user not found.',
  })
  async findAll(@AuthUser() authId: string): Promise<UserApiReturnDto[]> {
    return await this.userService.findAll(authId);
  }

  @Get(':id')
  @Version('1')
  @ApiOperation({
    summary: 'Retrieve single user',
    description:
      'Fetches user details by their ID. ' +
      'Only authenticated user can do this action. ' +
      "If the userId has value 'me', the function will return currently authenticated user info. ",
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: "UUID of the user to retrieve, or 'me' to return currently authenticated user",
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved the user.',
    type: UserApiReturnDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. User must be authorized (not anonymous).',
  })
  @ApiResponse({
    status: 404,
    description: 'Current user not found. Requested user not found',
  })
  async findOne(@Param('id') id: string, @AuthUser() authId: string): Promise<UserApiReturnDto | null> {
    return await this.userService.findOne(authId, id);
  }
}
