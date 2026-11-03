import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../../api/client';
import type { Room } from '../../api/types';
import { ReservationForm } from './ReservationForm';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ArrowLeft } from 'lucide-react';

export function BookRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: room, isLoading, error } = useQuery<Room>({
    queryKey: ['room', id],
    queryFn: async () => {
      const response = await apiClient.get(`/rooms/${id}`);
      return response.data;
    },
  });

  if (isLoading) return <div className="p-8 text-center">Chargement...</div>;
  if (error || !room) return <div className="p-8 text-center text-red-500">Salle introuvable.</div>;

  if (room.status === 'INACTIVE') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <div className="p-4 bg-orange-100 text-orange-600 rounded-full">
          <ArrowLeft className="h-12 w-12" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Salle inactive</h1>
        <p className="text-slate-500 max-w-md">Désolé, la salle {room.name} est actuellement inactive et ne peut pas être réservée.</p>
        <Button onClick={() => navigate('/rooms')}>Retour aux salles</Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button
        variant="ghost"
        className="mb-4 text-slate-600 hover:text-primary gap-2"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-4 w-4" />
        Annuler
      </Button>

      <Card>
        <CardContent className="p-6">
          <div className="mb-8 text-center space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">Réserver la salle</h1>
            <p className="text-slate-500">Planifiez votre créneau pour : <span className="font-semibold text-primary">{room.name}</span></p>
          </div>
          <ReservationForm roomId={room.id} roomName={room.name} />
        </CardContent>
      </Card>
    </div>
  );
}
