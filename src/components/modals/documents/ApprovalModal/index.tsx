import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useInternalDocumentsStore } from '@/store/documents/internalsStore';
import { IDocumentInternal } from '@/types/DocumentInternal';
import { CheckCircleIcon, Loader2Icon, XCircleIcon } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

interface ApprovalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: IDocumentInternal | null;
  action: 'approve' | 'reject' | null;
  onSuccess: () => void;
}

export default function ApprovalModal({ open, onOpenChange, document, action, onSuccess }: ApprovalModalProps) {
  const { approveInternalDocument, rejectInternalDocument } = useInternalDocumentsStore();
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    if (!document?._id || !action) return;

    setLoading(true);

    try {
      if (action === 'approve') {
        await approveInternalDocument(document._id, comment.trim() || undefined);
        toast.success('Documento aprovado com sucesso!');
      } else if (action === 'reject') {
        await rejectInternalDocument(document._id, comment.trim() || undefined);
        toast.success('Documento rejeitado com sucesso!');
      }

      onOpenChange(false);
      setComment('');
      onSuccess();
    } catch (error) {
      console.error('Error processing approval:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setComment('');
  };

  const getTitle = () => {
    switch (action) {
      case 'approve':
        return 'Aprovar Documento';
      case 'reject':
        return 'Rejeitar Documento';
      default:
        return 'Processar Documento';
    }
  };

  const getDescription = () => {
    switch (action) {
      case 'approve':
        return 'Confirme a aprovação do documento. Você pode adicionar um comentário opcional.';
      case 'reject':
        return 'Confirme a rejeição do documento. É recomendado adicionar um comentário explicando o motivo.';
      default:
        return 'Processe o documento.';
    }
  };

  const getIcon = () => {
    switch (action) {
      case 'approve':
        return <CheckCircleIcon className="h-6 w-6 text-green-600" />;
      case 'reject':
        return <XCircleIcon className="h-6 w-6 text-red-600" />;
      default:
        return null;
    }
  };

  const getButtonColor = () => {
    switch (action) {
      case 'approve':
        return 'bg-green-600 hover:bg-green-700 text-white hover:text-white';
      case 'reject':
        return 'bg-red-600 hover:bg-red-700 text-white hover:text-white';
      default:
        return 'bg-primary hover:bg-primary/90';
    }
  };

  const getButtonText = () => {
    switch (action) {
      case 'approve':
        return 'Aprovar';
      case 'reject':
        return 'Rejeitar';
      default:
        return 'Confirmar';
    }
  };

  if (!open || !document || !action) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getIcon()}
            {getTitle()}
          </DialogTitle>
          <DialogDescription>{getDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Document Information */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Documento</h4>
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-medium">Título:</span> {document.title || 'Título não informado'}
            </p>
            <p className="text-sm text-gray-700 mb-1">
              <span className="font-medium">Código:</span> {document.code || 'Código não informado'}
            </p>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Revisão:</span> {document.revision || '1.0'}
            </p>
          </div>

          {/* Comment Field */}
          <div className="space-y-2">
            <Label htmlFor="comment">Comentário {action === 'reject' ? '(Recomendado)' : '(Opcional)'}</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              placeholder={
                action === 'approve'
                  ? 'Adicione um comentário sobre a aprovação...'
                  : 'Explique o motivo da rejeição...'
              }
              className="min-h-[100px]"
              disabled={loading}
            />
            {action === 'reject' && comment.trim().length === 0 && (
              <p className="text-xs text-yellow-600">
                É altamente recomendado adicionar um comentário explicando o motivo da rejeição.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={loading} className={getButtonColor()}>
            {loading ? (
              <>
                <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              getButtonText()
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
