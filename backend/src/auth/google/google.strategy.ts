import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';
import { Injectable, Logger, NotAcceptableException, Req } from '@nestjs/common';
import { UserApiReturnDto } from '@user/dto/user.return.dto';
import { UtilUUID } from '@util/util.uuid';
import { AuthService } from '@auth/auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  private readonly logger: Logger = new Logger(GoogleStrategy.name);

  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_ID as string,
      clientSecret: process.env.GOOGLE_SECRET as string,
      callbackURL: process.env.GOOGLE_CALLBACK as string,
      scope: ['email', 'profile'],
      passReqToCallback: true,
    });
  }

  /**
   * Validate Google OAuth login and login/register the user
   * @param __req not used
   * @param __accessToken not used
   * @param __refreshToken not used
   * @param profile Google profile
   * @param done Google callback function
   */
  async validate(
    @Req() __req: Request,
    __accessToken: string,
    __refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<UserApiReturnDto> {
    if (!profile) {
      done(null, false);
      this.logger.error('Invalid Google OAuth login');
      throw new NotAcceptableException('Invalid Google OAuth login');
    }

    const { id, name, emails } = profile;
    if (!id || !name || !emails) {
      done(null, false);
      this.logger.error('Invalid Google OAuth login');
      throw new NotAcceptableException('Invalid Google OAuth login');
    }

    const user: UserApiReturnDto = await this.authService.googleValidateOrRegister({
      firstName: name.givenName,
      lastName: name.familyName,
      email: emails[0].value,
      password: UtilUUID.stringify(UtilUUID.generate()),
    });

    done(null, user);
    return user;
  }
}
