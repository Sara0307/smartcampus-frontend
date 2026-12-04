import React from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Calendar as CalendarIcon, Clock, User } from 'lucide-react';

interface Reservation {
  id: string;
  roomName: string;
  user: string;
  start: string;
  end: string;
  status: 'Confirmée' | 'En attente';
}

const MOCK_DAY_RESERVATIONS: Reservation[] = [
  { id: '1', roomName: 'Amphi A', user: 'Prof. Martin', start: '08:00', end: '10:00', status: 'Confirmée' },
  { id: '2', roomName: 'Salle 204', user: 'Jean Dupont', start: '10:30', end: '12:00', status: 'En attente' },
  { id: '3', roomName: 'Labo Info 1', user: 'Marie Curie', start: '14:00', end: '16:00', status: 'Confirmée' },
];

export const CalendarView = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Calendrier des Salles</h2>
          <p className="text-slate-500">Vue journalière des occupations</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">Jour</button>
          <button className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg shadow-sm">Semaine</button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-200 bg-slate-50">
            <div className="p-4 border-r border-slate-200 font-semibold text-slate-600 text-sm">Salles</div>
            {[...Array(12)].map((_, i) => (
              <div key={i} className="p-4 text-center font-semibold text-slate-600 text-sm border-r border-slate-200 last:border-r-0">
                {`${8 + i}:00`}
              </div>
            ))}
          </div>

          <div className="divide-y divide-slate-200">
            {['Amphi A', 'Salle 204', 'Labo Info 1'].map((room) => (
              <div key={room} className="grid grid-cols-1 lg:grid-cols-12 min-h-[80px]">
                <div className="p-4 border-r border-slate-200 font-medium text-slate-900 bg-slate-50/50 flex items-center">
                  {room}
                </div>
                <div className="col-span-11 relative bg-white">
                  {MOCK_DAY_RESERVATIONS
                    .filter(res => res.roomName === room)
                    .map(res => {
                      const startHour = parseInt(res.start.split(':')[0]);
                      const duration = 2; // Simplified to 2h for demo
                      const left = ((startHour - 8) * (100 / 12));
                      const width = (duration * (100 / 12));

                      return (
                        <div
                          key={res.id}
                          className="absolute top-2 bottom-2 rounded-md p-2 text-xs shadow-sm border border-blue-200 transition-all hover:shadow-md cursor-pointer"
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            backgroundColor: res.status === 'Confirmée' ? 'var(--accent-soft)' : '#fef3c7',
                            color: res.status === 'Confirmée' ? 'var(--accent)' : '#92400e'
                          }}
                        >
                          <div className="font-bold truncate">Occupée</div>
                          <div className="flex items-center gap-1 opacity-80">
                            <Clock className="h-3 w-3" /> {res.start} - {res.end}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
