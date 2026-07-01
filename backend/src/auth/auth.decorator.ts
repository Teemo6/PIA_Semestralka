import { createParamDecorator, CustomDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { AuthTokenDto } from '@auth/dto/auth.token.dto';

/**
 * Anonymous action
 */
export const SkipAuth: () => CustomDecorator = (): CustomDecorator => SetMetadata(SKIP_AUTH_KEY, true);
export const SKIP_AUTH_KEY = 'skipAuth';

/**
 * Decode UUID of User from passed token
 */
export const AuthUser: () => ParameterDecorator = createParamDecorator((__data: unknown, context: ExecutionContext): string | null => {
  const request: Request = context.switchToHttp().getRequest();
  if (!request.headers.authorization) {
    return null;
  }

  // Parse token
  const token: string | undefined = request.headers.authorization.split(' ')[1];
  if (!token) {
    return null;
  }

  // Decode token and return
  const jwtService = new JwtService({ secret: process.env.JWT_SECRET });
  const decodedToken: AuthTokenDto = jwtService.decode(token);
  if (!decodedToken) {
    return null;
  }

  return decodedToken.id;
});
