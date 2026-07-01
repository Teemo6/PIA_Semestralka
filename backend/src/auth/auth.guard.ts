import { CanActivate, ExecutionContext, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { SKIP_AUTH_KEY } from '@auth/auth.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger: Logger = new Logger(AuthGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  /**
   * Guard that determines if the user is authenticated
   * @param context NestJS context
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isSkipped: boolean = this.reflector.getAllAndOverride<boolean>(SKIP_AUTH_KEY, [context.getHandler(), context.getClass()]);
    if (isSkipped) {
      return true;
    }

    const request: Request = context.switchToHttp().getRequest();
    const token: string | null = this.extractTokenFromHeader(request);

    if (!token) {
      this.logger.error('Unable to access this endpoint');
      throw new UnauthorizedException('Unable to access this endpoint');
    }

    try {
      request['user'] = await this.jwtService.verifyAsync(token);
    } catch {
      this.logger.error('Corrupted bearer token');
      throw new UnauthorizedException('Corrupted bearer token');
    }
    return true;
  }

  /**
   * Extracts JWT token from the request
   * @param req express Request
   * @private can be used only within this class
   */
  private extractTokenFromHeader(req: Request): string | null {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}
