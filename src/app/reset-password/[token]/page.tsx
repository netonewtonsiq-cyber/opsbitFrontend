'use client';

import AuthAPI from '@/api/Auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Check, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

interface ResetPasswordPageProps {
  params: Promise<{
    token: string;
  }>;
}

interface FormData {
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  let token: string;
  useEffect(() => {
    params.then((p) => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      token = p.token || '';
    });
  }, [params]);
  const router = useRouter();
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    mode: 'onChange',
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  // Password validation functions
  const hasMinLength = password?.length >= 8;
  const hasNumbers = /\d/.test(password || '');
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password || '');
  const hasUppercase = /[A-Z]/.test(password || '');
  const hasLowercase = /[a-z]/.test(password || '');
  const isPasswordValid = hasMinLength && hasNumbers && hasSpecialChar && hasUppercase && hasLowercase;

  // Validation functions
  const validatePassword = (password: string): string | true => {
    if (!password) return 'Senha é obrigatória';
    if (!isPasswordValid) return 'Senha não atende aos requisitos';
    if (password.length < 8) return 'Senha deve ter pelo menos 8 caracteres';
    if (!hasNumbers) return 'Senha deve ter pelo menos 1 número';
    if (!hasSpecialChar) return 'Senha deve ter pelo menos 1 caractere especial';
    if (!hasUppercase) return 'Senha deve ter pelo menos 1 letra maiúscula';
    if (!hasLowercase) return 'Senha deve ter pelo menos 1 letra minúscula';
    return true;
  };

  const validateConfirmPassword = (confirmPassword: string): string | true => {
    if (!confirmPassword) return 'Confirme sua senha';
    if (confirmPassword !== password) return 'As senhas não coincidem';
    return true;
  };

  // Handle form submission
  const onSubmit = async (data: FormData) => {
    setError(null);
    setIsLoading(true);

    try {
      // Note: We need the email for the reset password API, but it's typically stored in the token
      // For now, we'll pass an empty email and let the backend handle it with the token
      await AuthAPI.resetPassword({
        email: '',
        password: data.password,
        token: token,
      });

      setSuccess(true);

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error &&
        'response' in error &&
        typeof error.response === 'object' &&
        error.response !== null &&
        'data' in error.response &&
        typeof error.response.data === 'object' &&
        error.response.data !== null &&
        'message' in error.response.data &&
        typeof error.response.data.message === 'string'
          ? error.response.data.message
          : 'Erro ao redefinir senha. Tente novamente.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="lg:bg-transparent rounded-3xl lg:rounded-none p-8 lg:p-0 shadow-lg lg:shadow-none">
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-white mb-2">Senha redefinida!</h1>
                <p className="text-gray-600">
                  Sua senha foi alterada com sucesso. Você será redirecionado para o login em alguns segundos.
                </p>
                <Button onClick={() => router.push('/login')} className="w-full bg-teal-500 hover:bg-teal-600 mt-6">
                  Entendi
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-center p-4 lg:p-8">
        {/* Left side - Form (Mobile full screen, Desktop left half) */}
        <div className="w-full max-w-md">
          <div className="bg-white lg:bg-transparent rounded-3xl lg:rounded-none p-8 lg:p-0 shadow-lg lg:shadow-none">
            {/* Logo */}
            <div className="text-center mb-8 lg:mb-12 flex justify-center">
              <div
                className="rounded-2xl bg-primary flex items-center justify-center shadow-lg"
                style={{ borderRadius: '0.75rem' }}
              >
                <Image src="/logo.png" alt="Logo Opsbit" width={120} height={40} className="mx-auto" priority />
              </div>
            </div>

            <div className="space-y-6">
              <div className="text-center">
                <h1 className="text-3xl font-semibold text-white lg:text-2xl">Redefinir senha</h1>
                <p className="text-gray-600 mt-2">Digite sua nova senha abaixo</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-red-600">{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Password field */}
                <div className="space-y-1">
                  <label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Nova senha
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Digite sua nova senha"
                      {...register('password', {
                        validate: validatePassword,
                      })}
                      onFocus={() => setIsPasswordFocused(true)}
                      onBlur={() => setIsPasswordFocused(false)}
                      className={`h-14 lg:h-12 rounded-full pr-12 lg:pr-10 ${
                        errors.password
                          ? 'border-red-500 focus-visible:ring-red-500'
                          : 'border-gray-200 lg:border-input'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={togglePasswordVisibility}
                      className="absolute right-4 lg:right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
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
                  <div className="bg-muted border border-muted-foreground rounded-2xl p-4 space-y-2">
                    <div className="space-y-2">
                      <div
                        className={`flex items-center gap-2 text-sm ${
                          hasMinLength ? 'text-green-600' : 'text-gray-500'
                        }`}
                      >
                        {hasMinLength ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                        )}
                        <span>Mínimo de oito caracteres</span>
                      </div>

                      <div
                        className={`flex items-center gap-2 text-sm ${hasNumbers ? 'text-green-600' : 'text-gray-500'}`}
                      >
                        {hasNumbers ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                        )}
                        <span>Mínimo de um número</span>
                      </div>

                      <div
                        className={`flex items-center gap-2 text-sm ${
                          hasSpecialChar ? 'text-green-600' : 'text-gray-500'
                        }`}
                      >
                        {hasSpecialChar ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                        )}
                        <span>Mínimo de um caractere especial</span>
                      </div>

                      <div
                        className={`flex items-center gap-2 text-sm ${
                          hasUppercase ? 'text-green-600' : 'text-gray-500'
                        }`}
                      >
                        {hasUppercase ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                        )}
                        <span>Mínimo de uma letra maiúscula</span>
                      </div>

                      <div
                        className={`flex items-center gap-2 text-sm ${
                          hasLowercase ? 'text-green-600' : 'text-gray-500'
                        }`}
                      >
                        {hasLowercase ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                        )}
                        <span>Mínimo de uma letra minúscula</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Confirm Password field */}
                <div className="space-y-1">
                  <label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirme sua nova senha"
                      {...register('confirmPassword', {
                        validate: validateConfirmPassword,
                      })}
                      className={`h-14 lg:h-12 rounded-full bg-white lg:bg-background pr-12 lg:pr-10 ${
                        errors.confirmPassword
                          ? 'border-red-500 focus-visible:ring-red-500'
                          : 'border-gray-200 lg:border-input'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={toggleConfirmPasswordVisibility}
                      className="absolute right-4 lg:right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm font-medium">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading || !isPasswordValid || password !== confirmPassword}
                  className="w-full h-14 lg:h-12 bg-primary hover:bg-primary/80 disabled:bg-primary/80 text-black font-medium rounded-full text-lg lg:text-sm font-bold cursor-pointer"
                >
                  {isLoading ? 'Redefinindo...' : 'Redefinir senha'}
                </Button>
              </form>

              {/* Back to Login */}
              <div className="text-center">
                <button
                  onClick={() => router.push('/login')}
                  className="text-sm text-gray-600 hover:text-gray-800 cursor-pointer"
                >
                  ← Voltar para o login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
