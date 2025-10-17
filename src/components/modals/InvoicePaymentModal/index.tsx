'use client';

import { AlertCircle, CheckCircle, Clock, Copy, XCircle } from 'lucide-react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import SubscriptionsAPI from '@/api/Subscriptions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { toast } from 'sonner';

interface InvoiceData {
  id: string;
  paymentRequest: string;
  amountSats: number;
  expiresAt: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';
  paidAt?: string;
  createdAt: string;
}

interface InvoicePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: InvoiceData | null;
  onPaymentSuccess?: () => void;
}

export default function InvoicePaymentModal({ isOpen, onClose, invoice, onPaymentSuccess }: InvoicePaymentModalProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isChecking, setIsChecking] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<string>('PENDING');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const { bitcoin } = useBitcoinStore();

  // Generate QR code when invoice changes
  useEffect(() => {
    if (!invoice?.paymentRequest) {
      setQrCodeDataUrl('');
      return;
    }

    const generateQRCode = async () => {
      try {
        const qrCodeUrl = await QRCode.toDataURL(invoice.paymentRequest, {
          width: 200,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        setQrCodeDataUrl(qrCodeUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
        setQrCodeDataUrl('');
      }
    };

    generateQRCode();
  }, [invoice?.paymentRequest]);

  // Calculate time left until expiry
  useEffect(() => {
    if (!invoice?.expiresAt) return;

    const updateTimer = () => {
      const now = new Date().getTime();
      const expiry = new Date(invoice.expiresAt).getTime();
      const difference = expiry - now;

      if (difference > 0) {
        setTimeLeft(difference);
      } else {
        setTimeLeft(0);
        setCurrentStatus('EXPIRED');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [invoice?.expiresAt]);

  // Check invoice status periodically
  useEffect(() => {
    if (!invoice?.id || currentStatus !== 'PENDING') return;

    const checkStatus = async () => {
      try {
        setIsChecking(true);
        const response = await SubscriptionsAPI.checkInvoiceStatus(invoice.id);
        const newStatus = response.data.invoice.status;

        setCurrentStatus(newStatus);

        if (newStatus === 'PAID') {
          toast.success('Pagamento confirmado! Sua assinatura foi ativada.');
          onPaymentSuccess?.();
          onClose();
        } else if (newStatus === 'EXPIRED') {
          toast.error('Tempo para pagamento expirado.');
        }
      } catch (error) {
        console.error('Error checking invoice status:', error);
      } finally {
        setIsChecking(false);
      }
    };

    // Check immediately
    checkStatus();

    // Check every 10 seconds
    const interval = setInterval(checkStatus, 10000);

    return () => clearInterval(interval);
  }, [invoice?.id, currentStatus, onPaymentSuccess, onClose]);

  const formatTime = (milliseconds: number): string => {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  const getStatusIcon = () => {
    switch (currentStatus) {
      case 'PAID':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'EXPIRED':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'PENDING':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusText = () => {
    switch (currentStatus) {
      case 'PAID':
        return 'Pago';
      case 'EXPIRED':
        return 'Expirado';
      case 'PENDING':
        return 'Aguardando pagamento';
      default:
        return 'Desconhecido';
    }
  };

  const getStatusColor = () => {
    switch (currentStatus) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!invoice) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[95vh] overflow-auto flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon()}
            Pagamento Lightning
          </DialogTitle>
          <DialogDescription>
            Escaneie o QR code ou copie a invoice para pagar com sua carteira Lightning
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto flex-1 pr-2">
          {/* Status and Timer */}
          <div className="flex items-center justify-between">
            <Badge className={getStatusColor()}>{getStatusText()}</Badge>
            {currentStatus === 'PENDING' && timeLeft > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>

          {/* Amount */}
          <div className="text-center">
            <div className="text-3xl font-bold">{invoice.amountSats.toLocaleString()} sats</div>
            <div className="text-sm text-muted-foreground">
              ≈ USD {(invoice.amountSats * (bitcoin?.satUsd ?? 0)).toFixed(2)} (estimativa)
            </div>
          </div>

          {/* QR Code */}
          {qrCodeDataUrl && (
            <div className="flex flex-col items-center space-y-3">
              <div className="text-sm font-medium text-center">Escaneie com sua carteira Lightning:</div>
              <div className="p-3 bg-white rounded-lg border-2 border-gray-200 shadow-sm">
                <Image
                  src={qrCodeDataUrl}
                  alt="QR Code para pagamento Lightning"
                  width={200}
                  height={200}
                  className="w-[200px] h-[200px]"
                />
              </div>
            </div>
          )}

          {/* Payment Request */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Invoice Lightning:</label>
            <div className="flex gap-2">
              <Input value={invoice.paymentRequest} readOnly className="font-mono text-xs" />
              <Button size="sm" variant="outline" onClick={() => copyToClipboard(invoice.paymentRequest)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Instructions */}
          <div className="rounded-lg bg-muted p-4 text-sm">
            <h4 className="font-medium mb-2">Como pagar:</h4>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>Abra sua carteira Lightning (ex: Phoenix, Breez, Zeus)</li>
              <li>Escaneie o QR code ou cole a invoice</li>
              <li>Confirme o pagamento</li>
              <li>Aguarde a confirmação automática</li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Fechar
            </Button>
            {currentStatus === 'PENDING' && (
              <Button
                onClick={() => {
                  if (isChecking) return;
                  // Trigger status check
                  const checkStatus = async () => {
                    try {
                      setIsChecking(true);
                      const response = await SubscriptionsAPI.checkInvoiceStatus(invoice.id);
                      const newStatus = response.data.invoice.status;
                      setCurrentStatus(newStatus);

                      if (newStatus === 'PAID') {
                        toast.success('Pagamento confirmado! Sua assinatura foi ativada.');
                        onPaymentSuccess?.();
                        onClose();
                      } else if (newStatus === 'PENDING') {
                        toast.info('Pagamento ainda não foi confirmado. Aguarde alguns minutos e tente novamente.');
                      }
                    } catch (error) {
                      console.error('Error checking invoice status:', error);
                    } finally {
                      setIsChecking(false);
                    }
                  };
                  checkStatus();
                }}
                disabled={isChecking}
                className="flex-1"
              >
                {isChecking ? 'Verificando...' : 'Verificar Pagamento'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
