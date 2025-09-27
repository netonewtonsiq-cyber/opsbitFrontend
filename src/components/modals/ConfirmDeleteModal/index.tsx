import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Trash2 } from 'lucide-react';

interface IConfirmDeleteModalProps {
  description?: string | React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  show: boolean;
  title?: string;
  buttonTitle?: string;
}

const ConfirmDeleteModal: React.FC<IConfirmDeleteModalProps> = ({
  show = false,
  onClose,
  onConfirm,
  title,
  description,
  buttonTitle = 'Deletar',
}) => {
  if (!show) return null;

  return (
    <Dialog open={show} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="p-6" style={{ borderRadius: 12 }}>
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl font-semibold text-red-400 flex direction-row">
            {title || 'Deletar item'}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600 overflow-y-auto max-h-[500px]">
            {description || 'Esta ação é irreversível. Tem certeza de que deseja deletar este item?'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-center space-x-4">
          <Button
            title="Cancelar"
            onClick={onClose}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              boxShadow: 'none',
            }}
          >
            <p className="text-black">Cancelar</p>
          </Button>
          <Button
            type="button"
            className="bg-red-400 hover:bg-red-600 text-white rounded"
            onClick={onConfirm}
            title="Deletar"
          >
            <Trash2 className="w-4 h-4" />
            {buttonTitle || 'Deletar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteModal;
