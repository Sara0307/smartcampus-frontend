export type UserRole = 'ETUDIANT' | 'ENSEIGNANT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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
  startTime: string; // ISO 8601 with timezone
  endTime: string;   // ISO 8601 with timezone
  userName: string;
}

export interface Reservation {
  id: string;
  roomId: string;
  roomName: string;
  startTime: string; // ISO 8601 with timezone
  endTime: string;   // ISO 8601 with timezone
  userId: string;
  userName: string;
  status: 'CONFIRMED' | 'CANCELLED';
}

export interface ApiError {
  error: {
    code: 'AUTH_INVALID' | 'FORBIDDEN' | 'ROOM_INACTIVE' | 'INVALID_TIME_RANGE' | 'RESERVATION_OVERLAP' | 'NOT_FOUND';
    message: string;
  };
}

export interface HealthResponse {
  status: 'UP' | 'DOWN';
}
