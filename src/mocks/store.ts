import type { AppNotification, Reservation, Room, User, UserRole } from '../api/types';
import { localIso, rangesOverlap } from '../lib/dates';

export interface StoredUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  active: boolean;
  password: string;
}

export function publicUser(user: StoredUser): User {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    role: user.role,
    active: user.active,
  };
}

let sequence = 100;

export function nextId(prefix: string) {
  sequence += 1;
  return `${prefix}${sequence}`;
}

export const users: StoredUser[] = [
  {
    id: 'u1',
    firstName: 'Etudiant',
    lastName: 'Test',
    email: 'etudiant@smartcampus.ma',
    role: 'ETUDIANT',
    active: true,
    password: '123456',
  },
  {
    id: 'u2',
    firstName: 'Enseignant',
    lastName: 'Test',
    email: 'enseignant@smartcampus.ma',
    role: 'ENSEIGNANT',
    active: true,
    password: '123456',
  },
  {
    id: 'u3',
    firstName: 'Admin',
    lastName: 'Test',
    email: 'admin@smartcampus.ma',
    role: 'ADMIN',
    active: true,
    password: '123456',
  },
];

export const rooms: Room[] = [
  {
    id: 'r1',
    name: 'Amphi A',
    location: 'Bâtiment A',
    capacity: 120,
    type: 'AMPHITHEATRE',
    status: 'ACTIVE',
    description: 'Amphithéâtre principal pour les cours magistraux.',
  },
  {
    id: 'r2',
    name: 'Salle 102',
    location: 'Bâtiment B',
    capacity: 30,
    type: 'CLASSROOM',
    status: 'ACTIVE',
    description: 'Salle de travaux dirigés, 30 places.',
  },
  {
    id: 'r3',
    name: 'Labo Info 1',
    location: 'Bâtiment C',
    capacity: 20,
    type: 'LAB',
    status: 'INACTIVE',
    description: 'Laboratoire informatique en maintenance.',
  },
  {
    id: 'r4',
    name: 'Salle 204',
    location: 'Bâtiment B',
    capacity: 40,
    type: 'CLASSROOM',
    status: 'ACTIVE',
    description: 'Salle de cours du deuxième étage.',
  },
  {
    id: 'r5',
    name: 'Amphi B',
    location: 'Bâtiment A',
    capacity: 80,
    type: 'AMPHITHEATRE',
    status: 'ACTIVE',
    description: 'Second amphithéâtre, équipé d’un vidéoprojecteur.',
  },
];

function reservation(
  id: string,
  roomId: string,
  userId: string,
  dayOffset: number,
  startHour: number,
  endHour: number,
  status: Reservation['status'],
  purpose?: string,
): Reservation {
  const room = rooms.find((item) => item.id === roomId)!;
  const user = users.find((item) => item.id === userId)!;
  return {
    id,
    roomId,
    roomName: room.name,
    startTime: localIso(dayOffset, startHour),
    endTime: localIso(dayOffset, endHour),
    userId,
    userName: publicUser(user).name,
    userRole: user.role,
    status,
    purpose,
  };
}

export const reservations: Reservation[] = [
  reservation('res1', 'r1', 'u2', 0, 8, 10, 'CONFIRMED', 'Cours magistral'),
  reservation('res2', 'r2', 'u1', 0, 14, 16, 'CONFIRMED', 'Travail de groupe'),
  reservation('res3', 'r4', 'u2', 1, 9, 11, 'CONFIRMED', 'Travaux dirigés'),
  reservation('res4', 'r5', 'u1', 2, 10, 12, 'CONFIRMED', 'Réunion de projet'),
  reservation('res5', 'r1', 'u1', -1, 8, 10, 'CANCELLED'),
  reservation('res6', 'r2', 'u2', 3, 15, 17, 'CONFIRMED', 'Soutenance'),
];

const now = new Date();
const slotStart = new Date(now);
slotStart.setMinutes(0, 0, 0);
const slotEnd = new Date(slotStart);
slotEnd.setHours(slotEnd.getHours() + 1);
const currentOverlaps = reservations.some(
  (item) =>
    item.status === 'CONFIRMED' &&
    item.roomId === 'r5' &&
    rangesOverlap(slotStart, slotEnd, new Date(item.startTime), new Date(item.endTime)),
);
if (!currentOverlaps) {
  reservations.push({
    id: 'res-now',
    roomId: 'r5',
    roomName: 'Amphi B',
    startTime: slotStart.toISOString(),
    endTime: slotEnd.toISOString(),
    userId: 'u2',
    userName: 'Enseignant Test',
    userRole: 'ENSEIGNANT',
    status: 'CONFIRMED',
    purpose: 'Créneau en cours',
  });
}

export const notifications: AppNotification[] = [
  {
    id: 'n1',
    userId: 'u1',
    type: 'RESERVATION_CREATED',
    title: 'Réservation confirmée',
    message: 'Votre réservation de la salle 102 est enregistrée.',
    read: false,
    createdAt: new Date().toISOString(),
    reservationId: 'res2',
  },
  {
    id: 'n2',
    userId: 'u2',
    type: 'RESERVATION_CREATED',
    title: 'Réservation confirmée',
    message: 'Votre réservation de l’Amphi A est enregistrée.',
    read: false,
    createdAt: new Date().toISOString(),
    reservationId: 'res1',
  },
];

export const sessions = new Map<string, string>();
export const resetTokens = new Map<string, string>();

export function createSession(userId: string) {
  const token = `mock.${userId}.${Math.random().toString(36).slice(2, 10)}`;
  sessions.set(token, userId);
  return token;
}

export function userFromRequest(request: Request) {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return undefined;
  const userId = sessions.get(header.slice('Bearer '.length));
  if (!userId) return undefined;
  return users.find((user) => user.id === userId);
}

export function pushNotification(userId: string, type: AppNotification['type'], title: string, message: string, reservationId?: string) {
  notifications.unshift({
    id: nextId('n'),
    userId,
    type,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
    reservationId,
  });
}
