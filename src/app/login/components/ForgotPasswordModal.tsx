'use client';

import AuthAPI from '@/api/Auth';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle, Mail } from 'lucide-react';
import { useState } from 'react';

interface ForgotPasswordModalProps {
  children: React.ReactNode;
}

export function ForgotPasswordModal({ children }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('');
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError('');

    try {
      await AuthAPI.forgotPassword({ email });
      setIsEmailSent(true);
    } catch (error: unknown) {
      console.error('Forgot password error:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error !== null && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : 'Erro ao enviar email de recuperação. Tente novamente.';
      setError(errorMessage || 'Erro ao enviar email de recuperação. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    // Reset state when modal closes
    setTimeout(() => {
      setEmail('');
      setIsEmailSent(false);
      setIsLoading(false);
      setError('');
    }, 300);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        if (!newOpen) {
          handleClose();
        } else {
          setOpen(true);
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-teal-500" />
            {isEmailSent ? 'Email enviado!' : 'Recuperar senha'}
          </DialogTitle>
          <DialogDescription>
            {isEmailSent
              ? 'Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.'
              : 'Digite seu email para receber um link de recuperação de senha.'}
          </DialogDescription>
        </DialogHeader>

        {!isEmailSent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full"
              />
              {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading} className="flex-1">
                Cancelar
              </Button>
              <Button type="submit" disabled={!email || isLoading} className="flex-1 bg-teal-500 hover:bg-teal-600">
                {isLoading ? 'Enviando...' : 'Enviar link'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center p-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">Link de recuperação enviado para:</p>
              <p className="font-medium text-gray-900">{email}</p>
            </div>
            <Button onClick={handleClose} className="w-full bg-teal-500 hover:bg-teal-600">
              Entendi
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
