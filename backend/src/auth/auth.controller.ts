import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards, Version } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from '@auth/auth.service';
import { AuthLoginDto } from '@auth/dto/auth.login.dto';
import { SkipAuth } from '@auth/auth.decorator';
import { GoogleGuard } from '@auth/google/google.guard';
import { AuthReturnDto } from '@auth/dto/auth.return.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @Version('1')
  @SkipAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login user with email and password',
    description: 'Authenticate an user and return an access token.',
  })
  @ApiBody({
    description: 'Login credentials (email and password)',
    type: AuthLoginDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged in.',
    type: AuthReturnDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. DTO is missing some parameters.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid email or password.',
  })
  async login(@Body() authLoginDto: AuthLoginDto): Promise<AuthReturnDto> {
    return await this.authService.login(authLoginDto);
  }

  @Get('google/login')
  @Version('1')
  @SkipAuth()
  @UseGuards(GoogleGuard)
  @ApiOperation({
    summary: 'Redirect to Google login',
    description: 'Redirect the user to Google’s OAuth login page.',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirecting to Google for authentication.',
  })
  async googleLogin(): Promise<void> {}

  @Get('google/callback')
  @Version('1')
  @SkipAuth()
  @UseGuards(GoogleGuard)
  @ApiOperation({
    summary: 'Google OAuth callback',
    description: 'After Google OAuth process, this endpoint is called to authenticate the user and return a JWT token.',
  })
  @ApiResponse({
    status: 302,
    description: 'Redirects to the frontend with the JWT token.',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request. Required Google OAuth data is missing or invalid.',
  })
  @ApiResponse({
    status: 401,
    description: 'Authentication failed. Invalid Google OAuth data or user not found.',
  })
  async googleCallback(@Req() req: Request, @Res() res: Response): Promise<void> {
    await this.authService.googleLogin(req, res);
  }
}
