import { SetMetadata } from '@nestjs/common';
import { users_role } from '../../../generated/prisma/enums';
export const ROLES_KEY = 'roles';

export const Roles = (...roles: users_role[]) =>
  SetMetadata(ROLES_KEY, roles);