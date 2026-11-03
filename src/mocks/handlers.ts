import { http, HttpResponse } from 'msw';

export const handlers = [
  // Health Check
  http.get('/api/health', () => {
    return HttpResponse.json({ status: 'UP' });
  }),

  // Auth
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json() as any;

    if (email === 'etudiant@smartcampus.ma' && password === '123456') {
      return HttpResponse.json({
        token: 'mock-jwt-token-123',
        user: { id: 'u1', name: 'Etudiant Test', email: 'etudiant@smartcampus.ma', role: 'ETUDIANT' }
      });
    }

    return new HttpResponse(
      JSON.stringify({ error: { code: 'AUTH_INVALID', message: 'Email ou mot de passe incorrect' } }),
      { status: 401 }
    );
  }),

  http.get('/api/auth/me', ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    if (authHeader) {
      return HttpResponse.json({
        user: { id: 'u1', name: 'Etudiant Test', email: 'etudiant@smartcampus.ma', role: 'ETUDIANT' }
      });
    }
    return new HttpResponse(
      JSON.stringify({ error: { code: 'AUTH_INVALID', message: 'Session expirée' } }),
      { status: 401 }
    );
  }),

  http.post('/api/auth/logout', () => {
    return HttpResponse.json({ success: true });
  }),

  // Rooms
  http.get('/api/rooms', () => {
    return HttpResponse.json([
      { id: 'r1', name: 'Amphi A', location: 'Bâtiment A, RDC', capacity: 100, type: 'Amphi', status: 'ACTIVE', description: 'Grand amphi pour cours magistraux' },
      { id: 'r2', name: 'Salle 102', location: 'Bâtiment B, 1er étage', capacity: 30, type: 'TD', status: 'ACTIVE', description: 'Salle de travaux dirigés' },
      { id: 'r3', name: 'Labo Info 1', location: 'Bâtiment C, RDC', capacity: 20, type: 'Labo', status: 'INACTIVE', description: 'Laboratoire informatique' },
    ]);
  }),

  http.get('/api/rooms/:id', ({ params }) => {
    const room = [
      { id: 'r1', name: 'Amphi A', location: 'Bâtiment A, RDC', capacity: 100, type: 'Amphi', status: 'ACTIVE', description: 'Grand amphi pour cours magistraux' },
      { id: 'r2', name: 'Salle 102', location: 'Bâtiment B, 1er étage', capacity: 30, type: 'TD', status: 'ACTIVE', description: 'Salle de travaux dirigés' },
      { id: 'r3', name: 'Labo Info 1', location: 'Bâtiment C, RDC', capacity: 20, type: 'Labo', status: 'INACTIVE', description: 'Laboratoire informatique' },
    ].find(r => r.id === params.id);

    if (!room) {
      return new HttpResponse(
        JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Salle introuvable' } }),
        { status: 404 }
      );
    }
    return HttpResponse.json(room);
  }),

  http.get('/api/rooms/:id/reservations', ({ request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');

    if (!date) {
      return new HttpResponse(
        JSON.stringify({ error: { code: 'INVALID_TIME_RANGE', message: 'La date est obligatoire' } }),
        { status: 400 }
      );
    }

    return HttpResponse.json([
      { id: 'res1', startTime: `${date}T08:00:00Z`, endTime: `${date}T10:00:00Z`, userName: 'Professeur Martin' },
      { id: 'res2', startTime: `${date}T14:00:00Z`, endTime: `${date}T16:00:00Z`, userName: 'Dr. Sarah' },
    ]);
  }),

  // Reservations
  http.get('/api/reservations', () => {
    return HttpResponse.json([
      { id: 'res1', roomId: 'r1', roomName: 'Amphi A', startTime: '2026-11-02T08:00:00Z', endTime: '2026-11-02T10:00:00Z', userId: 'u1', userName: 'Etudiant Test', status: 'CONFIRMED' },
    ]);
  }),

  http.post('/api/reservations', async ({ request }) => {
    const body = await request.json() as any;
    if (body.roomId === 'r3') {
      return new HttpResponse(
        JSON.stringify({ error: { code: 'ROOM_INACTIVE', message: 'La salle choisie n\'est pas active' } }),
        { status: 400 }
      );
    }
    return HttpResponse.json({
      id: 'res_new',
      roomId: body.roomId,
      roomName: 'Salle Test',
      startTime: body.startTime,
      endTime: body.endTime,
      userId: 'u1',
      userName: 'Etudiant Test',
      status: 'CONFIRMED'
    }, { status: 201 });
  }),

  http.patch('/api/reservations/:id/cancel', () => {
    return HttpResponse.json({ success: true });
  }),
];
