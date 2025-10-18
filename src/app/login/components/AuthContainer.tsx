'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export function AuthContainer() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const router = useRouter();

  const switchToRegister = () => setIsRegisterMode(true);
  const switchToLogin = () => setIsRegisterMode(false);

  // Check if user is already authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    const isAuthenticatedLS = localStorage.getItem('isAuthenticated');

    // Check both token and authentication status
    if ((token && token.trim() !== '') || isAuthenticatedLS === 'true') {
      router.push('/home');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-10 font-sans">
      {/* Brand */}
      <div className="flex flex-col items-center gap-4 mb-6">
        <div
          className="size-20 rounded-2xl bg-primary flex items-center justify-center shadow-lg"
          style={{ borderRadius: '0.75rem' }}
        >
          <Image src="/logo.png" alt="Opsbit" width={100} height={100} />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-semibold text-white">Opsbit</h1>
          <p className="text-sm text-muted-foreground">Entre na sua conta</p>
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-[400px] bg-card text-card-foreground p-8 border border-border rounded-[1rem] shadow-2xl animate-fade-in">
        {isRegisterMode ? (
          <RegisterForm onSwitchToLogin={switchToLogin} />
        ) : (
          <LoginForm onSwitchToRegister={switchToRegister} />
        )}
      </div>

      {/* Footer */}
      <p className="mt-8 text-xs text-muted-foreground">© 2025 Opsbit Pro. Todos os direitos reservados.</p>
    </div>
  );
}
