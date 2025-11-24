import { UserRole } from '../../types';

export const formatUserRole = (role: UserRole | string): string => {
  switch (role) {
    case UserRole.ADMIN:
      return 'Administrador';
    case UserRole.TECHNICIAN:
      return 'Técnico';
    case UserRole.CLIENT:
      return 'Cliente';
    default:
      return role;
  }
};