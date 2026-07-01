import { IsInt, IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO for decoded authentication token.
 * Used internally.
 */
export class AuthTokenDto {
  /**
   * String UUID of the user
   */
  @IsNotEmpty()
  @IsString()
  id: string;

  /**
   * Issued timestamp
   */
  @IsNotEmpty()
  @IsInt()
  iat: number;

  /**
   * Expiration timestamp
   */
  @IsNotEmpty()
  @IsInt()
  exp: number;
}
