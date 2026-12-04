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
import { DashboardPage } from './features/dashboard/DashboardPage';
import { CalendarView } from './features/calendar/CalendarView';



const Home = () => {
  const { user } = useAuth();

  if (user?.role === 'admin' || user?.role === 'ADMIN') {
    return <DashboardPage />;
  }

  return <RoomsPage />;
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

          <Route path="/*" element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route index element={<Home />} />
                  <Route path="calendar" element={<CalendarView />} />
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
