import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';
import { AlertCircle, Check, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

interface FormData {
  name: string;
  email: string;
  password: string;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const router = useRouter();
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // Auth store
  const { register: registerUser, isLoading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const password = watch('password');

  // Password validation functions
  const hasMinLength = password?.length >= 8;
  const hasNumbers = /\d.*\d/.test(password || '');
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password || '');
  const hasUppercase = /[A-Z]/.test(password || '');
  const hasLowercase = /[a-z]/.test(password || '');
  const isPasswordValid = hasMinLength && hasNumbers && hasSpecialChar && hasUppercase && hasLowercase;

  // Validation functions
  const validateName = (name: string): string | true => {
    if (!name.trim()) return 'Nome é obrigatório';
    if (name.trim().length < 2) return 'Nome deve ter pelo menos 2 caracteres';
    if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(name)) return 'Nome deve conter apenas letras';
    return true;
  };

  const validateEmail = (email: string): string | true => {
    if (!email.trim()) return 'Email é obrigatório';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Email inválido';
    return true;
  };

  const validatePassword = (password: string): string | true => {
    if (!password) return 'Senha é obrigatória';
    if (!isPasswordValid) return 'Senha não atende aos requisitos';
    if (password.length < 8) return 'Senha deve ter pelo menos 8 caracteres';
    if (!hasNumbers) return 'Senha deve ter pelo menos 2 números';
    if (!hasSpecialChar) return 'Senha deve ter pelo menos 1 caractere especial';
    if (!hasUppercase) return 'Senha deve ter pelo menos 1 letra maiúscula';
    if (!hasLowercase) return 'Senha deve ter pelo menos 1 letra minúscula';
    return true;
  };

  useEffect(() => {
    clearError();
  }, [clearError]);

  // Handle form submission
  const onSubmit = async (data: FormData) => {
    // Clear any existing errors
    clearError();

    try {
      // Fallback: authenticate after collecting registration data
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      // Redirect to home page on successful registration
      router.push('/home');
    } catch (error) {
      // Error is handled by the store
      console.error('Registration failed:', error);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      {/* General Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 mb-4">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span className="text-sm text-red-600">{error}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name Field */}
        <div className="space-y-1">
          <label htmlFor="name" className="text-sm text-muted-foreground">
            Nome
          </label>
          <div className="relative mt-1">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="name"
              type="text"
              placeholder="Seu nome"
              {...register('name', {
                validate: validateName,
              })}
              className={`pl-9 bg-card border-border placeholder:text-muted-foreground text-foreground rounded-[0.5rem] py-3 ${
                errors.name ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            />
          </div>
          {errors.name && <p className="text-red-500 text-sm font-medium">{errors.name.message}</p>}
        </div>

        {/* Email Field */}
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm text-muted-foreground">
            Email
          </label>
          <div className="relative mt-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              {...register('email', {
                validate: validateEmail,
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
          <label htmlFor="password" className="text-sm text-muted-foreground">
            Senha
          </label>
          <div className="relative mt-1">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="********"
              {...register('password', {
                validate: validatePassword,
              })}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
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
          {errors.password && !isPasswordFocused && (
            <p className="text-red-500 text-sm font-medium">{errors.password.message}</p>
          )}
        </div>

        {/* Password Requirements - Show when focused */}
        {isPasswordFocused && (
          <div className="bg-card border border-border rounded-[0.75rem] p-4 space-y-2">
            <div className="space-y-2">
              <div
                className={`flex items-center gap-2 text-sm ${
                  hasMinLength ? 'text-green-500' : 'text-muted-foreground'
                }`}
              >
                {hasMinLength ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-border"></div>
                )}
                <span>Mínimo de oito caracteres</span>
              </div>

              <div
                className={`flex items-center gap-2 text-sm ${hasNumbers ? 'text-green-500' : 'text-muted-foreground'}`}
              >
                {hasNumbers ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-border"></div>
                )}
                <span>Mínimo de dois números</span>
              </div>

              <div
                className={`flex items-center gap-2 text-sm ${
                  hasSpecialChar ? 'text-green-500' : 'text-muted-foreground'
                }`}
              >
                {hasSpecialChar ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-border"></div>
                )}
                <span>Mínimo de um caractere especial</span>
              </div>

              <div
                className={`flex items-center gap-2 text-sm ${
                  hasUppercase ? 'text-green-500' : 'text-muted-foreground'
                }`}
              >
                {hasUppercase ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-border"></div>
                )}
                <span>Mínimo de uma letra maiúscula</span>
              </div>

              <div
                className={`flex items-center gap-2 text-sm ${
                  hasLowercase ? 'text-green-500' : 'text-muted-foreground'
                }`}
              >
                {hasLowercase ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-border"></div>
                )}
                <span>Mínimo de uma letra minúscula</span>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-primary hover:bg-[#00e685] text-primary-foreground font-semibold rounded-[0.5rem] mt-2"
        >
          {isLoading ? 'Cadastrando...' : 'Criar conta'}
        </Button>
      </form>

      {/* Switch to Login */}
      <div className="text-center mt-4">
        <p className="text-sm text-muted-foreground">
          Já tem uma conta?{' '}
          <button onClick={onSwitchToLogin} className="text-primary hover:underline font-medium">
            Fazer login
          </button>
        </p>
      </div>

      {/* Terms */}
      <p className="text-xs text-muted-foreground text-center leading-relaxed px-4 lg:px-0 mt-4">
        Ao me cadastrar estou concordando com os{' '}
        <button onClick={() => setIsTermsOpen(true)} className="text-primary hover:underline">
          termos e condições
        </button>{' '}
        e com a{' '}
        <button onClick={() => setIsPrivacyOpen(true)} className="text-primary hover:underline">
          política de privacidade
        </button>
      </p>

      {/* Terms Bottom Sheet */}
      <BottomSheet isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} title="Termos e condições">
        <div className="prose prose-sm max-w-none">
          <p className="text-white mb-4">
            Quisque consectetur laoreet libero in tempor. Morbi vitae placerat nibh. Integer a tempus justo. Sed
            sagittis, nulla non rutrum semper, nunc quam ultrices felis, vel posuere mauris justo ac lectus. Phasellus
            massa purus, imperdiet fringilla sollicitudin a, maximus luctus turpis. Sed eu tristique nisl, vel suscipit
            lacus. Sed maximus tincidunt augue sed blandit. Aliquam erat volutpat. Mauris pulvinar blandit dolor, nec
            faucibus nulla aliquet et. Aliquam eget scelerisque quam, sed faucibus massa. Nunc vestibulum nisl lacus, a
            luctus justo lobortis eu.
          </p>
          <p className="text-white">
            Nulla dui justo, molestie vitae sapien at, efficitur lobortis lectus. Curabitur at quam in arcu suscipit
            pretium vel sit amet erat. Nulla eu lacinia metus. Mauris tristique vitae ante sed pharetra. Ut ornare
            feugiat leo in molestie. Duis sit amet neque blandit, gravida metus et, ornare nisl. In lacinia hendrerit
            felis, quis efficitur nunc mollis ac. Ut libero dolor, elementum vitae mattis sed, scelerisque at massa.
            Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Nullam eget
            sem id eros rutrum mollis. Donec eu nunc ullamcorper, eleifend leo nec, rutrum massa. Sed congue lectus id
            aliquet porttitor. Sed quam dui, posuere mollis lorem quis, posuere efficitur arcu.
          </p>
        </div>
      </BottomSheet>

      {/* Privacy Policy Bottom Sheet */}
      <BottomSheet isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} title="Política de privacidade">
        <div className="prose prose-sm max-w-none">
          <p className="text-white mb-4">
            Nossa política de privacidade descreve como coletamos, usamos e protegemos suas informações pessoais quando
            você usa nossos serviços. Respeitamos sua privacidade e estamos comprometidos em proteger seus dados
            pessoais.
          </p>
          <p className="text-white mb-4">
            <strong>Coleta de Informações:</strong> Coletamos informações que você nos fornece diretamente, como quando
            você cria uma conta, preenche formulários ou entra em contato conosco.
          </p>
          <p className="text-white mb-4">
            <strong>Uso das Informações:</strong> Usamos suas informações para fornecer, manter e melhorar nossos
            serviços, processar transações e comunicar com você.
          </p>
          <p className="text-white">
            <strong>Proteção de Dados:</strong> Implementamos medidas de segurança adequadas para proteger suas
            informações pessoais contra acesso não autorizado, alteração, divulgação ou destruição.
          </p>
        </div>
      </BottomSheet>
    </>
  );
}
