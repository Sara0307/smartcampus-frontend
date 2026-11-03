import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import apiClient from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const loginSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const { data: authData } = await apiClient.post('/auth/login', data);
      login(authData.token, authData.user);
      navigate('/', { replace: true });
    } catch (error: any) {
      const apiError = error.response?.data?.error?.message || 'Une erreur est survenue';
      alert(apiError);
    }
  };

  return (
    <div className="min-h-screen flex bg-white lg:flex-row">
      {/* Left Column: Brand/Welcome (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-center text-white">
        <div className="max-w-md space-y-6">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl font-bold mb-8">
            SC
          </div>
          <h1 className="text-5xl font-bold leading-tight">
            Bienvenue sur SmartCampus
          </h1>
          <p className="text-primary-light text-lg">
            La plateforme moderne de gestion des ressources universitaires. Simplifiez vos réservations de salles en quelques clics.
          </p>
        </div>
      </div>

      {/* Right Column: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 bg-background">
        <div className="max-w-sm w-full space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Connexion</h2>
            <p className="text-slate-500">Entrez vos identifiants pour accéder à votre espace.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <Input
                label="Email"
                id="email"
                {...register('email')}
                type="email"
                placeholder="etudiant@smartcampus.ma"
                error={errors.email?.message}
              />
              <Input
                label="Mot de passe"
                id="password"
                {...register('password')}
                type="password"
                error={errors.password?.message}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              isLoading={isSubmitting}
            >
              Se connecter
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
