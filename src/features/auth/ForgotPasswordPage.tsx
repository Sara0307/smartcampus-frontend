import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiClient from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { apiErrorMessage } from '../../lib/apiError';
import { AuthShell } from './AuthShell';

const schema = z.object({
  email: z.string().min(1, "L'email est requis").email('Email invalide'),
});

export function ForgotPasswordPage() {
  const [sent, setSent] = useState<{ devResetPath?: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setFormError(null);
    try {
      const response = await apiClient.post('/auth/forgot-password', data);
      setSent({ devResetPath: import.meta.env.VITE_USE_MOCK === 'true' ? response.data.devResetPath : undefined });
    } catch (error) {
      setFormError(apiErrorMessage(error, "Impossible d'envoyer la demande"));
    }
  };

  return (
    <AuthShell title="Mot de passe oublié" subtitle="Indiquez l'adresse du compte. Aucun e-mail n'est envoyé tant que le backend ne le prend pas en charge.">
      {sent ? (
        <div className="space-y-4">
          <p className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-800">
            Si un compte correspond à cette adresse, une demande de réinitialisation a été enregistrée.
          </p>
          {sent.devResetPath && (
            <p className="text-sm text-slate-600">
              Mode démonstration : aucun e-mail n'est parti. Ouvrez le{' '}
              <Link to={sent.devResetPath} className="font-medium text-primary hover:underline">lien de réinitialisation</Link>.
            </p>
          )}
          <Link to="/login" className="block text-sm text-primary hover:underline">Retour à la connexion</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          <Input label="E-mail" id="email" type="email" error={errors.email?.message} {...register('email')} />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>Envoyer la demande</Button>
        </form>
      )}
    </AuthShell>
  );
}
