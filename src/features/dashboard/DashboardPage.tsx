import React from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { DoorOpen, CalendarDays, LayoutDashboard } from 'lucide-react';

export const DashboardPage = () => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-slate-500 mb-1">Salles Totales</div>
            <div className="text-3xl font-bold text-slate-900">24</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-slate-500 mb-1">Disponibles Maintenant</div>
            <div className="text-3xl font-bold text-green-600">12</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-slate-500 mb-1">Réservations Aujourd'hui</div>
            <div className="text-3xl font-bold text-slate-900">48</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Réservations Récentes</h2>
            <Button variant="ghost" className="text-sm">Voir tout</Button>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                  <tr>
                    <th className="px-6 py-3">Utilisateur</th>
                    <th className="px-6 py-3">Salle</th>
                    <th className="px-6 py-3">Créneau</th>
                    <th className="px-6 py-3">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">Jean Dupont</td>
                    <td className="px-6 py-4 text-slate-600">Amphi A</td>
                    <td className="px-6 py-4 text-slate-600">08:00 - 10:00</td>
                    <td className="px-6 py-4"><Badge variant="success">Confirmée</Badge></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-slate-900">Marie Curie</td>
                    <td className="px-6 py-4 text-slate-600">Salle 204</td>
                    <td className="px-6 py-4 text-slate-600">10:30 - 12:00</td>
                    <td className="px-6 py-4"><Badge variant="warning">En attente</Badge></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Accès Rapide</h2>
          <div className="grid grid-cols-1 gap-4">
            <Card className="hover:border-primary transition-colors cursor-pointer group" onClick={() => window.location.href = '/rooms'}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <DoorOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Salles</div>
                  <div className="text-xs text-slate-500">Consulter les disponibilités</div>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:border-primary transition-colors cursor-pointer group" onClick={() => window.location.href = '/reservations'}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Réservations</div>
                  <div className="text-xs text-slate-500">Gérer vos créneaux</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
