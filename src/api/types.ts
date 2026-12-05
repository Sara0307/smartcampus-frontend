export type UserRole = 'ETUDIANT' | 'ENSEIGNANT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  active?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Room {
  id: string;
  name: string;
  location: string;
  capacity: number;
  type: string;
  status: 'ACTIVE' | 'INACTIVE';
  description?: string;
}

export interface RoomReservation {
  id: string;
  startTime: string;
  endTime: string;
  userName: string;
}

export interface Reservation {
  id: string;
  roomId: string;
  roomName: string;
  startTime: string;
  endTime: string;
  userId: string;
  userName: string;
  userRole?: UserRole;
  status: 'CONFIRMED' | 'CANCELLED';
  purpose?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: 'RESERVATION_CREATED' | 'RESERVATION_UPDATED' | 'RESERVATION_CANCELLED';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  reservationId?: string;
}

export type StatsPeriod = 'day' | 'week' | 'month';

export interface DashboardStats {
  period: StatsPeriod;
  totalRooms: number;
  activeRooms: number;
  upcomingReservations: number;
  occupiedRooms: number;
  availableRooms: number;
  topRooms: { roomId: string; roomName: string; count: number }[];
  timeline: { label: string; count: number }[];
  byRole: { role: UserRole; count: number }[];
}

export interface ApiError {
  error: {
    code:
      | 'AUTH_INVALID'
      | 'FORBIDDEN'
      | 'ROOM_INACTIVE'
      | 'INVALID_TIME_RANGE'
      | 'RESERVATION_OVERLAP'
      | 'NOT_FOUND'
      | 'ACCOUNT_DISABLED'
      | 'EMAIL_TAKEN'
      | 'VALIDATION'
      | 'PASSWORD_INVALID';
    message: string;
  };
}

export interface HealthResponse {
  status: 'UP' | 'DOWN';
}
