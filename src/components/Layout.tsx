import React, { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  DoorOpen,
  CalendarDays,
  Settings,
  LogOut,
  Menu,
  X,
  UserCircle
} from 'lucide-react';
import { Button } from './ui/Button';
import { useAuth } from '../features/auth/AuthContext';
import { cn } from '../lib/utils';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    {
      label: 'Accueil',
      href: '/',
      icon: LayoutDashboard,
      role: 'all'
    },
    {
      label: 'Salles',
      href: '/rooms',
      icon: DoorOpen,
      role: 'all'
    },
    {
      label: 'Calendrier',
      href: '/calendar',
      icon: CalendarDays,
      role: 'all'
    },
    {
      label: 'Mes réservations',
      href: '/reservations',
      icon: CalendarDays,
      role: 'all'
    },
    {
      label: 'Administration',
      href: '/admin',
      icon: Settings,
      role: 'admin'
    },
  ];

  const filteredNavItems = navItems.filter(item =>
    item.role === 'all' || (user?.role === 'admin' && item.role === 'admin')
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">SC</div>
          <span className="text-xl font-bold text-slate-900">SmartCampus</span>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                'hover:bg-slate-100 text-slate-600 hover:text-primary'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2 mb-4">
            <UserCircle className="h-8 w-8 text-slate-400" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.name || 'Utilisateur'}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role || 'User'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-slate-600 hover:text-red-600 hover:bg-red-50"
            onClick={logout}
          >
            <LogOut className="h-5 w-5" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">SC</div>
            <span className="text-xl font-bold text-slate-900">SmartCampus</span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-md text-slate-600 hover:bg-slate-100"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </header>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <nav className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-1">
            {filteredNavItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-primary"
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-slate-600"
                onClick={logout}
              >
                <LogOut className="h-5 w-5" />
                Déconnexion
              </Button>
            </div>
          </nav>
        )}

        <main className="p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
