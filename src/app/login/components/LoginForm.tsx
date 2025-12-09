import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { trackError, trackLogin } from '@/lib/google-analytics';
import { useAuthStore } from '@/store/authStore';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ForgotPasswordModal } from './ForgotPasswordModal';
interface LoginFormProps {
  onSwitchToRegister: () => void;
}
interface LoginFormData {
  email: string;
  password: string;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  // Auth store
  const { login, isLoading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    mode: 'onChange',
  });

  const onSubmit = async (data: LoginFormData) => {
    clearError();

    try {
      await login({
        email: data.email,
        password: data.password,
      });

      // Track successful login
      trackLogin('email');

      // Redirect to home page on successful login
      router.push('/home');
    } catch (error) {
      // Track login error
      trackError('Login failed', 'LoginForm');

      // Error is handled by the store
      console.error('Login failed:', error);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 mb-4">
          <span className="text-sm text-red-600">{error}</span>
        </div>
      )}

      {/* Form */}
      <form id="login-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email field */}
        <div className="space-y-1">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-white">
              Email
            </label>
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              {...register('email', {
                required: 'Email é obrigatório',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: 'Email inválido',
                },
              })}
              className={`pl-9 bg-card border-border placeholder:text-muted-foreground text-foreground rounded-[0.5rem] py-3 ${
                errors.email ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            />
          </div>
          {errors.email && <p className="text-red-500 text-sm font-medium">{errors.email.message}</p>}
        </div>

        {/* Password field */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label htmlFor="password" className="text-sm font-medium text-white">
              Senha
            </label>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Insira sua senha"
              {...register('password', {
                required: 'Senha é obrigatória',
                minLength: {
                  value: 8,
                  message: 'Senha deve ter pelo menos 8 caracteres',
                },
              })}
              className={`pl-9 pr-10 bg-card border-border placeholder:text-muted-foreground text-foreground rounded-[0.5rem] py-3 ${
                errors.password ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {errors.password && <p className="text-red-500 text-sm font-medium">{errors.password.message}</p>}
        </div>

        {/* Remember + Forgot */}
        <div className="flex items-center justify-between py-1">
          <label className="flex items-center gap-2 text-sm text-white">
            <Checkbox className="size-4 border-white" />
            <span>Manter conectado</span>
          </label>
          <ForgotPasswordModal>
            <button className="text-sm text-primary hover:underline cursor-pointer">Esqueceu a senha?</button>
          </ForgotPasswordModal>
        </div>
      </form>

      {/* Submit Button */}
      <Button
        type="submit"
        onClick={handleSubmit(onSubmit)}
        form="login-form"
        disabled={isLoading}
        className="w-full h-10 bg-primary hover:bg-[#00e685] text-primary-foreground font-semibold rounded-[0.5rem] mt-2"
      >
        {isLoading ? 'Entrando...' : 'Entrar'}
      </Button>

      {/* Switch to Register */}
      <div className="text-center mt-4">
        <p className="text-sm text-white">
          Não tem uma conta?{' '}
          <button onClick={onSwitchToRegister} className="text-primary hover:underline font-medium cursor-pointer">
            Criar conta
          </button>
        </p>
      </div>
    </>
  );
}
