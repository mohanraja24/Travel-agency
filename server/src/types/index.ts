import { Request } from 'express';

export type UserRole = 'super_admin' | 'admin' | 'travel_manager' | 'customer';

export const ADMIN_ROLES: UserRole[] = ['super_admin', 'admin', 'travel_manager'];
export const SUPER_ADMIN_ROLES: UserRole[] = ['super_admin', 'admin'];

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}
