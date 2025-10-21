import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { trackError, trackSignup } from '@/lib/google-analytics';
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

      // Track successful signup
      trackSignup('email');

      // Redirect to home page on successful registration
      router.push('/home');
    } catch (error) {
      // Track signup error
      trackError('Registration failed', 'RegisterForm');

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
          <h3 className="text-white font-semibold mb-4">Termos e Condições de Uso — OpsBit</h3>

          <p className="text-white mb-4">
            Ao acessar ou criar uma conta na OpsBit, o usuário concorda integralmente com estes Termos e Condições de
            Uso.
          </p>

          <p className="text-white mb-4">
            A OpsBit é uma plataforma de automação de estratégias com opções de criptomoedas, projetada para auxiliar o
            usuário na execução e gerenciamento de operações em corretoras integradas via API. A conexão é restrita a
            permissões de envio de ordens de compra e venda de opções, sem qualquer acesso a saques, transferências ou
            movimentação de fundos.
          </p>

          <p className="text-white mb-4">
            A OpsBit não atua como corretora, custodiante, consultora financeira ou gestora de investimentos. Todas as
            decisões operacionais e de risco são de exclusiva responsabilidade do usuário. A plataforma apenas executa,
            de forma automatizada, as estratégias e parâmetros previamente configurados pelo usuário.
          </p>

          <p className="text-white mb-4">
            Cada estratégia informa o risco máximo potencial da operação, cabendo ao usuário garantir saldo suficiente
            na corretora vinculada. A OpsBit não se responsabiliza por perdas decorrentes de variações de mercado,
            falhas técnicas, indisponibilidade de corretoras, erros de conexão ou desvalorização de garantias e margens.
          </p>

          <p className="text-white mb-4">
            A plataforma não garante rentabilidade, não oferece recomendações de investimento e não substitui a análise
            pessoal do usuário. O uso das ferramentas deve ser feito de forma consciente, considerando os riscos
            inerentes ao mercado de derivativos e criptoativos.
          </p>

          <p className="text-white mb-4">
            Os dados fornecidos pelo usuário são utilizados apenas para autenticação, comunicação e funcionamento da
            conta, conforme práticas básicas de privacidade e segurança digital.
          </p>

          <p className="text-white mb-4">
            A OpsBit reserva-se o direito de alterar estes termos a qualquer momento, sendo responsabilidade do usuário
            verificar periodicamente as atualizações.
          </p>

          <p className="text-white">
            O uso continuado da plataforma implica a aceitação integral e irrestrita das condições aqui estabelecidas.
          </p>
        </div>
      </BottomSheet>

      {/* Privacy Policy Bottom Sheet */}
      <BottomSheet isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} title="Política de privacidade">
        <div className="prose prose-sm max-w-none">
          <h3 className="text-white font-semibold mb-4">Política de Privacidade — OpsBit</h3>

          <p className="text-white mb-4">
            A OpsBit respeita a privacidade e a segurança dos dados de seus usuários. Esta política descreve como as
            informações são coletadas, utilizadas e protegidas durante o uso da plataforma.
          </p>

          <p className="text-white mb-4">
            A OpsBit coleta apenas dados essenciais, como nome, e-mail e chaves de API das corretoras conectadas. Esses
            dados são usados exclusivamente para autenticar o usuário, executar estratégias automatizadas e enviar
            comunicações operacionais.
          </p>

          <p className="text-white mb-4">
            As chaves de API são utilizadas somente para envio de ordens de compra e venda de opções, sem qualquer
            permissão de saques, transferências ou movimentação de fundos. A OpsBit não vende, compartilha nem cede
            dados a terceiros.
          </p>

          <p className="text-white mb-4">
            Todas as informações são armazenadas em ambientes protegidos, com uso de criptografia e práticas de
            segurança digital adequadas. A plataforma adota medidas técnicas e administrativas para prevenir acessos não
            autorizados e garantir a integridade dos dados.
          </p>

          <p className="text-white mb-4">
            O usuário pode solicitar, a qualquer momento, a exclusão de sua conta e informações associadas, mediante
            contato pelo e-mail <strong>opsbitclientservices@gmail.com</strong>.
          </p>

          <p className="text-white">
            A OpsBit poderá atualizar esta política sempre que necessário, visando aprimorar a transparência e a
            segurança. O uso contínuo da plataforma implica a aceitação integral desta Política de Privacidade.
          </p>
        </div>
      </BottomSheet>
    </>
  );
}
