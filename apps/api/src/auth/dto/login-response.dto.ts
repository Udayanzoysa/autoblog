import { AuthenticatedUser } from '../types/authenticated-user';

export class LoginResponseDto {
  accessToken!: string;
  expiresIn!: string;
  user!: AuthenticatedUser;
}
