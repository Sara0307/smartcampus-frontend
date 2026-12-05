import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { institutionalEmail, passwordField } from './schemas';

const schema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
  email: institutionalEmail,
  password: passwordField,
  confirmPassword: z.string().min(1, 'Confirmez le mot de passe'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setFormError(null);
    try {
      const { data: authData } = await apiClient.post('/auth/register', {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });
      login(authData.token, authData.user);
      navigate('/', { replace: true });
    } catch (error) {
      setFormError(apiErrorMessage(error, "L'inscription a échoué"));
    }
  };

  return (
    <AuthShell title="Inscription" subtitle="Le compte créé a le rôle étudiant. Un administrateur peut le modifier ensuite.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Prénom" id="firstName" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Nom" id="lastName" error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input label="E-mail institutionnel" id="email" type="email" placeholder="prenom.nom@smartcampus.ma" error={errors.email?.message} {...register('email')} />
        <PasswordInput label="Mot de passe" id="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <PasswordInput label="Confirmation" id="confirmPassword" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>Créer mon compte</Button>
        <p className="text-center text-sm text-slate-500">
          Déjà inscrit ? <Link to="/login" className="font-medium text-primary hover:underline">Se connecter</Link>
        </p>
      </form>
    </AuthShell>
  );
}
