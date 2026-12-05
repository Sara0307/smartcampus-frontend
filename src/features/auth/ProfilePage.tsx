import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { PageHeader } from '../../components/ui/PageHeader';
import { apiErrorMessage } from '../../lib/apiError';
import { ROLE_LABEL } from '../../lib/labels';
import { useToast } from '../ui/ToastContext';
import { useAuth } from './AuthContext';
import { passwordField } from './schemas';

const profileSchema = z.object({
  firstName: z.string().min(1, 'Le prénom est requis'),
  lastName: z.string().min(1, 'Le nom est requis'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Le mot de passe actuel est requis'),
  newPassword: passwordField,
  confirmPassword: z.string().min(1, 'Confirmez le mot de passe'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
});

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { notify } = useToast();
  const [firstName, ...rest] = (user?.name ?? '').split(' ');
  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: {
      firstName: user?.firstName || firstName || '',
      lastName: user?.lastName || rest.join(' '),
    },
  });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
  });

  const profileMutation = useMutation({
    mutationFn: async (data: z.infer<typeof profileSchema>) => (await apiClient.patch('/auth/me', data)).data,
    onSuccess: (data) => {
      updateUser(data.user);
      notify('Profil mis à jour', 'success');
    },
    onError: (error) => notify(apiErrorMessage(error, 'Impossible de mettre à jour le profil'), 'error'),
  });

  const passwordMutation = useMutation({
    mutationFn: async (data: z.infer<typeof passwordSchema>) =>
      apiClient.post('/auth/change-password', { currentPassword: data.currentPassword, newPassword: data.newPassword }),
    onSuccess: () => {
      passwordForm.reset();
      notify('Mot de passe modifié', 'success');
    },
    onError: (error) => notify(apiErrorMessage(error, 'Impossible de modifier le mot de passe'), 'error'),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Mon profil" subtitle="Le rôle est attribué par un administrateur." />
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Informations</h2>
        <form onSubmit={profileForm.handleSubmit((data) => profileMutation.mutate(data))} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Prénom" id="profile-first" error={profileForm.formState.errors.firstName?.message} {...profileForm.register('firstName')} />
            <Input label="Nom" id="profile-last" error={profileForm.formState.errors.lastName?.message} {...profileForm.register('lastName')} />
          </div>
          <Input label="E-mail" value={user?.email ?? ''} disabled />
          <Input label="Rôle" value={user ? ROLE_LABEL[user.role] : ''} disabled />
          <div className="flex justify-end">
            <Button type="submit" isLoading={profileMutation.isPending}>Enregistrer</Button>
          </div>
        </form>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Mot de passe</h2>
        <form onSubmit={passwordForm.handleSubmit((data) => passwordMutation.mutate(data))} className="space-y-4">
          <PasswordInput label="Mot de passe actuel" id="current-password" error={passwordForm.formState.errors.currentPassword?.message} {...passwordForm.register('currentPassword')} />
          <PasswordInput label="Nouveau mot de passe" id="new-password" error={passwordForm.formState.errors.newPassword?.message} {...passwordForm.register('newPassword')} />
          <PasswordInput label="Confirmation" id="confirm-new-password" error={passwordForm.formState.errors.confirmPassword?.message} {...passwordForm.register('confirmPassword')} />
          <div className="flex justify-end">
            <Button type="submit" isLoading={passwordMutation.isPending}>Changer le mot de passe</Button>
          </div>
        </form>
      </section>
    </div>
  );
}
