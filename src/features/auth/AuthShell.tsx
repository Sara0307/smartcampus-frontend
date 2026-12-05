import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white lg:flex-row">
      <div className="hidden flex-col justify-center bg-primary p-12 text-white lg:flex lg:w-1/2">
        <div className="max-w-md space-y-6">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl font-bold">SC</div>
          <h1 className="text-5xl font-bold leading-tight">SmartCampus</h1>
          <p className="text-lg text-blue-100">
            Réservez les salles de cours, consultez les disponibilités et suivez vos créneaux.
          </p>
          <Link to="/login" className="inline-block text-sm text-blue-100 underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
      <div className="flex w-full items-center justify-center bg-background p-8 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-sm space-y-8">
          <div>
            <h2 className="mb-2 text-3xl font-bold text-slate-900">{title}</h2>
            <p className="text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
