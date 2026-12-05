import type { DashboardStats, Reservation, Room, StatsPeriod, User, UserRole } from '../api/types';
import { addDays, startOfDay, startOfMonth, startOfWeek } from './dates';

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

function periodRange(period: StatsPeriod, now: Date) {
  if (period === 'day') {
    const start = startOfDay(now);
    return { start, end: addDays(start, 1) };
  }
  if (period === 'month') {
    const start = startOfMonth(now);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start, end };
  }
  const start = startOfWeek(now);
  return { start, end: addDays(start, 7) };
}

function roleOf(reservation: Reservation, users: User[]): UserRole | undefined {
  return reservation.userRole ?? users.find((user) => user.id === reservation.userId)?.role;
}

export function buildStats(
  rooms: Room[],
  reservations: Reservation[],
  users: User[],
  period: StatsPeriod,
  now = new Date(),
): DashboardStats {
  const confirmed = reservations.filter((item) => item.status === 'CONFIRMED');
  const { start, end } = periodRange(period, now);
  const inPeriod = confirmed.filter((item) => {
    const when = new Date(item.startTime);
    return when >= start && when < end;
  });

  const occupiedIds = new Set(
    confirmed
      .filter((item) => new Date(item.startTime) <= now && new Date(item.endTime) > now)
      .map((item) => item.roomId),
  );
  const activeRooms = rooms.filter((room) => room.status === 'ACTIVE');

  const counts = new Map<string, { roomId: string; roomName: string; count: number }>();
  for (const item of inPeriod) {
    const current = counts.get(item.roomId) ?? { roomId: item.roomId, roomName: item.roomName, count: 0 };
    current.count += 1;
    counts.set(item.roomId, current);
  }

  const timeline = buildTimeline(period, start, end, inPeriod);
  const roleCounts = new Map<UserRole, number>();
  for (const item of inPeriod) {
    const role = roleOf(item, users);
    if (!role) continue;
    roleCounts.set(role, (roleCounts.get(role) ?? 0) + 1);
  }

  return {
    period,
    totalRooms: rooms.length,
    activeRooms: activeRooms.length,
    upcomingReservations: confirmed.filter((item) => new Date(item.startTime) >= now).length,
    occupiedRooms: occupiedIds.size,
    availableRooms: activeRooms.filter((room) => !occupiedIds.has(room.id)).length,
    topRooms: [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 5),
    timeline,
    byRole: [...roleCounts.entries()].map(([role, count]) => ({ role, count })),
  };
}

function buildTimeline(period: StatsPeriod, start: Date, end: Date, items: Reservation[]) {
  if (period === 'day') {
    return Array.from({ length: 12 }, (_, index) => {
      const hour = 8 + index;
      const count = items.filter((item) => new Date(item.startTime).getHours() === hour).length;
      return { label: `${hour}h`, count };
    });
  }

  if (period === 'week') {
    return WEEKDAYS.map((label, index) => {
      const day = addDays(start, index);
      const count = items.filter((item) => startOfDay(new Date(item.startTime)).getTime() === day.getTime()).length;
      return { label, count };
    });
  }

  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return Array.from({ length: days }, (_, index) => {
    const day = addDays(start, index);
    const count = items.filter((item) => startOfDay(new Date(item.startTime)).getTime() === day.getTime()).length;
    return { label: String(day.getDate()), count };
  });
}
