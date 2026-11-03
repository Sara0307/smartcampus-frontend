import { MyReservations } from './MyReservations';
import { Button } from '../../components/ui/Button';
import { CalendarDays } from 'lucide-react';

export function ReservationsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 text-primary rounded-lg">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Mes Réservations</h1>
        </div>
        <Button variant="outline" onClick={() => window.location.href = '/rooms'}>
          Nouvelle réservation
        </Button>
      </div>

      <MyReservations />
    </div>
  );
}
