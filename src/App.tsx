import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { LoginPage } from './features/auth/LoginPage';
import { RoomsPage } from './features/rooms/RoomsPage';
import { RoomDetail } from './features/rooms/RoomDetail';
import { ReservationsPage } from './features/reservations/ReservationsPage';
import { BookRoomPage } from './features/reservations/BookRoomPage';
import Layout from './components/Layout';
import { Button } from './components/ui/Button';
import { Card, CardContent } from './components/ui/Card';
import { Badge } from './components/ui/Badge';
import { useAuth } from './features/auth/AuthContext';
import { LayoutDashboard, DoorOpen, CalendarDays } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Bonjour, {user?.name || 'Utilisateur'} 👋</h1>
        <p className="text-slate-500">Ravi de vous revoir sur SmartCampus. Voici un aperçu de vos activités.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => window.location.href = '/rooms'}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="p-3 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
              <DoorOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Réserver une salle</h3>
              <p className="text-sm text-slate-500">Trouvez l'espace idéal</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => window.location.href = '/reservations'}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="p-3 bg-accent/10 text-accent rounded-xl group-hover:bg-accent group-hover:text-white transition-colors">
              <CalendarDays className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Mes réservations</h3>
              <p className="text-sm text-slate-500">Gérez vos créneaux</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={() => window.location.href = '/rooms'}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <LayoutDashboard className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Vue d'ensemble</h3>
              <p className="text-sm text-slate-500">Statistiques d'usage</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Prochaines réservations</h2>
          <Button variant="ghost" className="text-sm" onClick={() => window.location.href = '/reservations'}>Voir tout</Button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <p className="text-slate-500">Vous n'avez aucune réservation pour le moment.</p>
          <Button variant="outline" className="mx-auto" onClick={() => window.location.href = '/rooms'}>
            Réserver ma première salle
          </Button>
        </div>
      </section>
    </div>
  );
};

const Unauthorized = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
    <div className="p-4 bg-red-100 text-red-600 rounded-full">
      <X className="h-12 w-12" />
    </div>
    <h1 className="text-2xl font-bold text-slate-900">Accès non autorisé</h1>
    <p className="text-slate-500">Vous ne disposez pas des droits nécessaires pour accéder à cette page.</p>
    <Button onClick={() => window.location.href = '/'}>Retour à l'accueil</Button>
  </div>
);
import { X } from 'lucide-react';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route path="/" element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route index element={<Home />} />
                  <Route path="rooms" element={<RoomsPage />} />
                  <Route path="rooms/:id" element={<RoomDetail />} />
                  <Route path="rooms/:id/book" element={<BookRoomPage />} />
                  <Route path="reservations" element={<ReservationsPage />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
