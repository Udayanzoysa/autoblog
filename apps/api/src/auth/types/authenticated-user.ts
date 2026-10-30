import { UserRole } from '@prisma/client';

/** Shape attached to `request.user` after JWT validation. */
export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

/** Claims embedded in the signed JWT. */
export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}
