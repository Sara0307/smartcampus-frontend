import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { apiErrorMessage } from '../../lib/apiError';
import { useAuth } from './AuthContext';
import { AuthShell } from './AuthShell';

const loginSchema = z.object({
  email: z.string().min(1, "L'email est requis").email('Email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  const onSubmit = async (data: LoginFormValues) => {
    setFormError(null);
    try {
      const { data: authData } = await apiClient.post('/auth/login', data);
      login(authData.token, authData.user);
      navigate('/', { replace: true });
    } catch (error) {
      setFormError(apiErrorMessage(error, 'Une erreur est survenue'));
    }
  };

  return (
    <AuthShell title="Connexion" subtitle="Entrez vos identifiants pour accéder à votre espace.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        )}
        <Input
          label="Email"
          id="email"
          type="email"
          autoComplete="username"
          placeholder="etudiant@smartcampus.ma"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Mot de passe"
          id="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-primary hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Se connecter
        </Button>
        <p className="text-center text-sm text-slate-500">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Créer un compte
          </Link>
        </p>
        {import.meta.env.VITE_USE_MOCK === 'true' && (
          <p className="text-xs leading-relaxed text-slate-500">
            Comptes de démonstration, mot de passe 123456 : etudiant@smartcampus.ma, enseignant@smartcampus.ma, admin@smartcampus.ma.
          </p>
        )}
      </form>
    </AuthShell>
  );
}
