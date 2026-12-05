import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../../api/client';
import { Button } from '../../components/ui/Button';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { apiErrorMessage } from '../../lib/apiError';
import { AuthShell } from './AuthShell';
import { passwordField } from './schemas';

const schema = z.object({
  password: passwordField,
  confirmPassword: z.string().min(1, 'Confirmez le mot de passe'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setFormError(null);
    try {
      await apiClient.post('/auth/reset-password', { token, password: data.password });
      setDone(true);
    } catch (error) {
      setFormError(apiErrorMessage(error, 'Le lien est invalide ou expiré'));
    }
  };

  return (
    <AuthShell title="Nouveau mot de passe" subtitle="Choisissez un mot de passe d'au moins 6 caractères.">
      {!token && <p className="text-sm text-red-700">Ce lien de réinitialisation est incomplet.</p>}
      {done ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-800">Mot de passe mis à jour. Vous pouvez vous connecter.</p>
          <Link to="/login" className="text-sm font-medium text-primary hover:underline">Aller à la connexion</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          <PasswordInput label="Nouveau mot de passe" id="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <PasswordInput label="Confirmation" id="confirmPassword" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          <Button type="submit" className="w-full" isLoading={isSubmitting} disabled={!token}>Enregistrer</Button>
        </form>
      )}
    </AuthShell>
  );
}
