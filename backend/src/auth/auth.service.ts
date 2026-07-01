import { Injectable, Logger, NotFoundException, Req, Res, UnauthorizedException } from '@nestjs/common';
import { UserService } from '@user/user.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '@user/user.entity';
import { RegisterUserDto } from '@user/dto/user.register.dto';
import { UtilUUID } from '@util/util.uuid';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import { Request, Response } from 'express';
import { AuthReturnDto } from '@auth/dto/auth.return.dto';
import { AuthLoginDto } from '@auth/dto/auth.login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private readonly logger: Logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Validates user information (email + password)
   * @param authLoginDto DTO containing login info
   */
  async login(authLoginDto: AuthLoginDto): Promise<AuthReturnDto> {
    if (!authLoginDto.email || !authLoginDto.password) {
      this.logger.error('Missing email or password');
      throw new UnauthorizedException('Missing email or password');
    }

    // Find user by email
    const user: User | null = await this.userService.findOneByEmail(authLoginDto.email);
    if (!user) {
      this.logger.error('Invalid email or password');
      throw new UnauthorizedException('Invalid email or password');
    }

    // Compare passwords
    const match: boolean = await bcrypt.compare(authLoginDto.password, user.password);
    if (!match) {
      this.logger.error('Invalid email or password');
      throw new UnauthorizedException('Invalid email or password');
    }

    // Sign in and return token
    const token: string = await this.jwtService.signAsync({ id: UtilUUID.stringify(user.id) });
    return new AuthReturnDto(token);
  }

  /**
   * Google callback that will provide user with token
   * @param req express Request with user object
   * @param res express Response
   */
  async googleLogin(@Req() req: Request, @Res() res: Response): Promise<void> {
    // Missing info, redirect to frontend
    if (!req.user) {
      res.redirect(`${process.env.FRONTEND_URI}`);
      return;
    }

    // Check if user is valid
    const user: User | null = await this.userService.findOneService((req.user as UserApiReturnDto).id);
    if (!user) {
      this.logger.error('User not found');
      throw new NotFoundException('User not found');
    }

    // Valid user, redirect with token
    const token: string = await this.jwtService.signAsync({ id: UtilUUID.stringify(user.id) });
    res.redirect(`${process.env.FRONTEND_URI}?access_token=${token}`);
  }

  /**
   * Validates google login or creates new user
   * @param googleUser DTO containing user info
   */
  async googleValidateOrRegister(googleUser: RegisterUserDto): Promise<UserApiReturnDto> {
    const user: User | null = await this.userService.findOneByEmail(googleUser.email);
    if (user) {
      return new UserApiReturnDto(user);
    }
    return await this.userService.create(googleUser);
  }
}
