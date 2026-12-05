import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  CalendarDays,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import apiClient from '../api/client';
import type { AppNotification } from '../api/types';
import { useAuth } from '../features/auth/AuthContext';
import { ROLE_LABEL, isAdmin } from '../lib/labels';
import { cn } from '../lib/utils';
import { Button } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const admin = isAdmin(user?.role);

  const { data: notifications } = useQuery<AppNotification[]>({
    queryKey: ['notifications'],
    queryFn: async () => (await apiClient.get('/notifications')).data,
    enabled: !!user,
  });
  const unread = notifications?.filter((item) => !item.read).length ?? 0;

  const navItems = [
    { label: admin ? 'Tableau de bord' : 'Accueil', href: '/', icon: LayoutDashboard },
    { label: 'Salles', href: '/rooms', icon: DoorOpen },
    { label: 'Calendrier', href: '/calendar', icon: CalendarDays },
    { label: 'Mes réservations', href: '/reservations', icon: CalendarDays },
    { label: 'Notifications', href: '/notifications', icon: Bell },
    ...(admin
      ? [
          { label: 'Utilisateurs', href: '/admin/users', icon: Users },
          { label: 'Toutes les réservations', href: '/admin/reservations', icon: Settings },
        ]
      : []),
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    setConfirmLogout(false);
    navigate('/login', { replace: true });
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100 hover:text-primary',
    );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-3 p-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white">SC</div>
          <span className="text-xl font-bold text-slate-900">SmartCampus</span>
        </div>
        <nav className="flex-1 space-y-1 px-4">
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} end={item.href === '/'} className={linkClass}>
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-4">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-slate-600 hover:bg-red-50 hover:text-red-600"
            onClick={() => setConfirmLogout(true)}
          >
            <LogOut className="h-5 w-5" />
            Déconnexion
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <span className="text-lg font-bold text-slate-900 md:hidden">SmartCampus</span>
          </div>
          <div className="flex items-center gap-2">
            <NavLink
              to="/notifications"
              aria-label="Notifications"
              className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </NavLink>
            <NavLink to="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-slate-100">
              <UserCircle className="h-7 w-7 text-slate-400" />
              <span className="hidden text-left sm:block">
                <span className="block max-w-[160px] truncate text-sm font-semibold text-slate-900">{user?.name}</span>
                <span className="block text-xs text-slate-500">{user ? ROLE_LABEL[user.role] : ''}</span>
              </span>
            </NavLink>
          </div>
        </header>

        {menuOpen && (
          <nav className="space-y-1 border-b border-slate-200 bg-white px-4 py-4 md:hidden">
            {navItems.map((item) => (
              <NavLink key={item.href} to={item.href} end={item.href === '/'} className={linkClass} onClick={() => setMenuOpen(false)}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            ))}
            <Button variant="ghost" className="w-full justify-start gap-3" onClick={() => setConfirmLogout(true)}>
              <LogOut className="h-5 w-5" />
              Déconnexion
            </Button>
          </nav>
        )}

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <ConfirmDialog
        isOpen={confirmLogout}
        title="Se déconnecter"
        message="Vous allez quitter votre session SmartCampus."
        confirmLabel="Se déconnecter"
        danger
        isLoading={loggingOut}
        onConfirm={handleLogout}
        onClose={() => setConfirmLogout(false)}
      />
    </div>
  );
};

export default Layout;
