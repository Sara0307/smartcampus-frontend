import type { UserRole } from '../api/types';

export const ROLE_LABEL: Record<UserRole, string> = {
  ETUDIANT: 'Étudiant',
  ENSEIGNANT: 'Enseignant',
  ADMIN: 'Administrateur',
};

export const ROOM_TYPE_OPTIONS = [
  { value: 'AMPHITHEATRE', label: 'Amphithéâtre' },
  { value: 'CLASSROOM', label: 'Salle de cours' },
  { value: 'LAB', label: 'Laboratoire' },
] as const;

export function roomTypeLabel(type: string) {
  return ROOM_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function isAdmin(role?: string | null) {
  return role === 'ADMIN';
}
