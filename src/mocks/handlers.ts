import { http, HttpResponse } from 'msw';
import type { Reservation, Room, UserRole } from '../api/types';
import { rangesOverlap } from '../lib/dates';
import { buildStats } from '../lib/stats';
import {
  createSession,
  nextId,
  notifications,
  publicUser,
  pushNotification,
  reservations,
  resetTokens,
  rooms,
  sessions,
  userFromRequest,
  users,
  type StoredUser,
} from './store';

function error(status: number, code: string, message: string) {
  return HttpResponse.json({ error: { code, message } }, { status });
}

function requireUser(request: Request) {
  const user = userFromRequest(request);
  if (!user || !user.active) return { user: undefined as StoredUser | undefined, response: error(401, 'AUTH_INVALID', 'Session expirée') };
  return { user, response: undefined };
}

function roomById(id: string) {
  return rooms.find((room) => room.id === id);
}

function assertSlot(roomId: string, startTime: string, endTime: string, ignoreId?: string) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start || start <= new Date()) {
    return error(400, 'INVALID_TIME_RANGE', "L'heure de fin doit être après l'heure de début");
  }
  const room = roomById(roomId);
  if (!room) return error(404, 'NOT_FOUND', 'Salle introuvable');
  if (room.status !== 'ACTIVE') return error(400, 'ROOM_INACTIVE', "La salle choisie n'est pas active");
  const conflict = reservations.some(
    (item) =>
      item.id !== ignoreId &&
      item.status === 'CONFIRMED' &&
      item.roomId === roomId &&
      rangesOverlap(start, end, new Date(item.startTime), new Date(item.endTime)),
  );
  if (conflict) return error(409, 'RESERVATION_OVERLAP', 'Ce créneau est déjà réservé');
  return undefined;
}

export const handlers = [
  http.get('/api/health', () => HttpResponse.json({ status: 'UP' })),

  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const user = users.find((item) => item.email.toLowerCase() === body.email?.toLowerCase());
    if (!user || user.password !== body.password) {
      return error(401, 'AUTH_INVALID', 'Email ou mot de passe incorrect');
    }
    if (!user.active) return error(403, 'ACCOUNT_DISABLED', 'Ce compte est désactivé');
    return HttpResponse.json({ token: createSession(user.id), user: publicUser(user) });
  }),

  http.post('/api/auth/register', async ({ request }) => {
    const body = (await request.json()) as { firstName?: string; lastName?: string; email?: string; password?: string };
    if (!body.firstName?.trim() || !body.lastName?.trim() || !body.email || !body.password) {
      return error(400, 'VALIDATION', 'Tous les champs sont requis');
    }
    if (!body.email.toLowerCase().endsWith('@smartcampus.ma')) {
      return error(400, 'VALIDATION', 'Utilisez votre adresse institutionnelle (@smartcampus.ma)');
    }
    if (body.password.length < 6) {
      return error(400, 'VALIDATION', 'Le mot de passe doit contenir au moins 6 caractères');
    }
    if (users.some((item) => item.email.toLowerCase() === body.email!.toLowerCase())) {
      return error(409, 'EMAIL_TAKEN', 'Un compte existe déjà avec cet e-mail');
    }
    const user: StoredUser = {
      id: nextId('u'),
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email: body.email.trim(),
      role: 'ETUDIANT',
      active: true,
      password: body.password,
    };
    users.push(user);
    return HttpResponse.json({ token: createSession(user.id), user: publicUser(user) }, { status: 201 });
  }),

  http.get('/api/auth/me', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    return HttpResponse.json({ user: publicUser(auth.user) });
  }),

  http.patch('/api/auth/me', async ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const body = (await request.json()) as { firstName?: string; lastName?: string };
    if (!body.firstName?.trim() || !body.lastName?.trim()) {
      return error(400, 'VALIDATION', 'Le nom et le prénom sont requis');
    }
    auth.user.firstName = body.firstName.trim();
    auth.user.lastName = body.lastName.trim();
    const name = publicUser(auth.user).name;
    for (const item of reservations) {
      if (item.userId === auth.user.id) item.userName = name;
    }
    return HttpResponse.json({ user: publicUser(auth.user) });
  }),

  http.post('/api/auth/change-password', async ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const body = (await request.json()) as { currentPassword?: string; newPassword?: string };
    if (body.currentPassword !== auth.user.password) {
      return error(400, 'PASSWORD_INVALID', 'Mot de passe actuel incorrect');
    }
    if (!body.newPassword || body.newPassword.length < 6) {
      return error(400, 'VALIDATION', 'Le nouveau mot de passe doit contenir au moins 6 caractères');
    }
    auth.user.password = body.newPassword;
    return HttpResponse.json({ success: true });
  }),

  http.post('/api/auth/forgot-password', async ({ request }) => {
    const body = (await request.json()) as { email?: string };
    const user = users.find((item) => item.email.toLowerCase() === body.email?.toLowerCase());
    const payload: { success: true; devResetPath?: string } = { success: true };
    if (user) {
      const token = nextId('reset');
      resetTokens.set(token, user.id);
      payload.devResetPath = `/reset-password?token=${token}`;
    }
    return HttpResponse.json(payload);
  }),

  http.post('/api/auth/reset-password', async ({ request }) => {
    const body = (await request.json()) as { token?: string; password?: string };
    const userId = body.token ? resetTokens.get(body.token) : undefined;
    const user = users.find((item) => item.id === userId);
    if (!user || !body.password || body.password.length < 6) {
      return error(400, 'VALIDATION', 'Lien de réinitialisation invalide ou expiré');
    }
    user.password = body.password;
    resetTokens.delete(body.token!);
    return HttpResponse.json({ success: true });
  }),

  http.post('/api/auth/logout', ({ request }) => {
    const header = request.headers.get('Authorization');
    if (header?.startsWith('Bearer ')) sessions.delete(header.slice('Bearer '.length));
    return HttpResponse.json({ success: true });
  }),

  http.get('/api/users', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const url = new URL(request.url);
    const search = url.searchParams.get('search')?.toLowerCase() ?? '';
    const role = url.searchParams.get('role');
    const active = url.searchParams.get('active');
    const list = users
      .filter((user) => {
        const haystack = `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase();
        if (search && !haystack.includes(search)) return false;
        if (role && role !== 'ALL' && user.role !== role) return false;
        if (active === 'true' && !user.active) return false;
        if (active === 'false' && user.active) return false;
        return true;
      })
      .map(publicUser);
    return HttpResponse.json(list);
  }),

  http.patch('/api/users/:id', async ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const user = users.find((item) => item.id === params.id);
    if (!user) return error(404, 'NOT_FOUND', 'Utilisateur introuvable');
    const body = (await request.json()) as { role?: UserRole; active?: boolean };
    if (user.id === auth.user.id && (body.role && body.role !== user.role || body.active === false)) {
      return error(400, 'VALIDATION', 'Vous ne pouvez pas modifier votre propre rôle ou désactiver votre compte');
    }
    if (body.role) user.role = body.role;
    if (typeof body.active === 'boolean') user.active = body.active;
    for (const item of reservations) {
      if (item.userId === user.id) item.userRole = user.role;
    }
    return HttpResponse.json(publicUser(user));
  }),

  http.get('/api/rooms', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search')?.toLowerCase() ?? '';
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    const minCapacity = Number(url.searchParams.get('minCapacity') || 0);
    const list = rooms.filter((room) => {
      if (search && !`${room.name} ${room.location}`.toLowerCase().includes(search)) return false;
      if (status && status !== 'ALL' && room.status !== status) return false;
      if (type && type !== 'ALL' && room.type !== type) return false;
      if (minCapacity && room.capacity < minCapacity) return false;
      return true;
    });
    return HttpResponse.json(list);
  }),

  http.get('/api/rooms/:id/reservations', ({ request, params }) => {
    const date = new URL(request.url).searchParams.get('date');
    if (!date) return error(400, 'INVALID_TIME_RANGE', 'La date est obligatoire');
    if (!roomById(String(params.id))) return error(404, 'NOT_FOUND', 'Salle introuvable');
    const list = reservations
      .filter((item) => item.roomId === params.id && item.status === 'CONFIRMED')
      .filter((item) => {
        const start = new Date(date+'T00:00:00');
        const end = new Date(start); end.setDate(end.getDate()+1);
        return new Date(item.startTime)<end && new Date(item.endTime)>start;
      })
      .map((item) => ({ id: item.id, startTime: item.startTime, endTime: item.endTime, userName: item.userName }));
    return HttpResponse.json(list);
  }),

  http.get('/api/rooms/:id', ({ params }) => {
    const room = roomById(String(params.id));
    if (!room) return error(404, 'NOT_FOUND', 'Salle introuvable');
    return HttpResponse.json(room);
  }),

  http.post('/api/rooms', async ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const body = (await request.json()) as Omit<Room, 'id'>;
    if (!body.name || !body.location || !body.capacity || !body.type) {
      return error(400, 'VALIDATION', 'Les informations de la salle sont incomplètes');
    }
    const room: Room = { ...body, id: nextId('r'), status: body.status ?? 'ACTIVE' };
    rooms.push(room);
    return HttpResponse.json(room, { status: 201 });
  }),

  http.put('/api/rooms/:id', async ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const room = roomById(String(params.id));
    if (!room) return error(404, 'NOT_FOUND', 'Salle introuvable');
    const body = (await request.json()) as Partial<Room>;
    Object.assign(room, body, { id: room.id });
    for (const item of reservations) {
      if (item.roomId === room.id) item.roomName = room.name;
    }
    return HttpResponse.json(room);
  }),

  http.patch('/api/rooms/:id/deactivate', ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const room = roomById(String(params.id));
    if (!room) return error(404, 'NOT_FOUND', 'Salle introuvable');
    room.status = 'INACTIVE';
    return HttpResponse.json({ success: true });
  }),

  http.get('/api/reservations', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const url = new URL(request.url);
    const mine = url.searchParams.get('mine') === 'true';
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');
    const roomId = url.searchParams.get('roomId');
    const userId = url.searchParams.get('userId');
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('search')?.toLowerCase() ?? '';
    const list = reservations.filter((item) => {
      if (mine && item.userId !== auth.user!.id) return false;
      if (from && new Date(item.endTime) <= new Date(from)) return false;
      if (to && new Date(item.startTime) >= new Date(to)) return false;
      if (roomId && item.roomId !== roomId) return false;
      if (userId && item.userId !== userId) return false;
      if (status && status !== 'ALL' && item.status !== status) return false;
      if (search && !`${item.roomName} ${item.userName} ${item.purpose ?? ''}`.toLowerCase().includes(search)) return false;
      return true;
    });
    return HttpResponse.json(list);
  }),

  http.get('/api/reservations/:id', ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const item = reservations.find((reservation) => reservation.id === params.id);
    if (!item) return error(404, 'NOT_FOUND', 'Réservation introuvable');
    if (auth.user.role !== 'ADMIN' && item.userId !== auth.user.id) {
      return error(403, 'FORBIDDEN', 'Vous ne pouvez pas consulter cette réservation');
    }
    return HttpResponse.json(item);
  }),

  http.post('/api/reservations', async ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const body = (await request.json()) as { roomId?: string; startTime?: string; endTime?: string; purpose?: string };
    if (!body.roomId || !body.startTime || !body.endTime) {
      return error(400, 'VALIDATION', 'Salle, début et fin sont requis');
    }
    const invalid = assertSlot(body.roomId, body.startTime, body.endTime);
    if (invalid) return invalid;
    const room = roomById(body.roomId)!;
    const created: Reservation = {
      id: nextId('res'),
      roomId: room.id,
      roomName: room.name,
      startTime: body.startTime,
      endTime: body.endTime,
      userId: auth.user.id,
      userName: publicUser(auth.user).name,
      userRole: auth.user.role,
      status: 'CONFIRMED',
      purpose: body.purpose?.trim() || undefined,
    };
    reservations.push(created);
    pushNotification(auth.user.id, 'RESERVATION_CREATED', 'Réservation confirmée', `${room.name} a été réservée.`, created.id);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch('/api/reservations/:id', async ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const item = reservations.find((reservation) => reservation.id === params.id);
    if (!item) return error(404, 'NOT_FOUND', 'Réservation introuvable');
    if (auth.user.role !== 'ADMIN' && item.userId !== auth.user.id) {
      return error(403, 'FORBIDDEN', 'Vous ne pouvez pas modifier cette réservation');
    }
    if (item.status !== 'CONFIRMED') return error(400, 'VALIDATION', 'Cette réservation ne peut plus être modifiée');
    const body = (await request.json()) as { roomId?: string; startTime?: string; endTime?: string; purpose?: string };
    const roomId = body.roomId ?? item.roomId;
    const startTime = body.startTime ?? item.startTime;
    const endTime = body.endTime ?? item.endTime;
    const invalid = assertSlot(roomId, startTime, endTime, item.id);
    if (invalid) return invalid;
    const room = roomById(roomId)!;
    item.roomId = room.id;
    item.roomName = room.name;
    item.startTime = startTime;
    item.endTime = endTime;
    item.purpose = body.purpose?.trim() || undefined;
    pushNotification(item.userId, 'RESERVATION_UPDATED', 'Réservation modifiée', `${room.name} a été mise à jour.`, item.id);
    return HttpResponse.json(item);
  }),

  http.patch('/api/reservations/:id/cancel', ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const item = reservations.find((reservation) => reservation.id === params.id);
    if (!item) return error(404, 'NOT_FOUND', 'Réservation introuvable');
    if (auth.user.role !== 'ADMIN' && item.userId !== auth.user.id) {
      return error(403, 'FORBIDDEN', 'Vous ne pouvez pas annuler cette réservation');
    }
    if (item.status === 'CANCELLED') return error(400, 'VALIDATION', 'Cette réservation est déjà annulée');
    item.status = 'CANCELLED';
    pushNotification(item.userId, 'RESERVATION_CANCELLED', 'Réservation annulée', `${item.roomName} a été libérée.`, item.id);
    return HttpResponse.json({ success: true });
  }),

  http.get('/api/notifications', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    return HttpResponse.json(notifications.filter((item) => item.userId === auth.user!.id));
  }),

  http.patch('/api/notifications/:id/read', ({ request, params }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    const item = notifications.find((notification) => notification.id === params.id && notification.userId === auth.user!.id);
    if (!item) return error(404, 'NOT_FOUND', 'Notification introuvable');
    item.read = true;
    return HttpResponse.json(item);
  }),

  http.post('/api/notifications/read-all', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    for (const item of notifications) {
      if (item.userId === auth.user.id) item.read = true;
    }
    return HttpResponse.json({ success: true });
  }),

  http.get('/api/stats', ({ request }) => {
    const auth = requireUser(request);
    if (!auth.user) return auth.response;
    if (auth.user.role !== 'ADMIN') return error(403, 'FORBIDDEN', 'Action réservée aux administrateurs');
    const period = new URL(request.url).searchParams.get('period');
    const safe = period === 'day' || period === 'month' ? period : 'week';
    return HttpResponse.json(buildStats(rooms, reservations, users.map(publicUser), safe));
  }),
];
