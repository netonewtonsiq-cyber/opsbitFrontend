'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { useSectorsStore } from '@/store/employees/sectors.store';
import { ISector } from '@/types/Sector';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface SectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedSector?: ISector | null;
  mode?: 'edit' | 'view' | 'create';
  onSuccess?: () => void;
}

export default function SectorModal({
  open,
  onOpenChange,
  selectedSector,
  mode = 'create',
  onSuccess,
}: SectorModalProps) {
  const { createSector, updateSector } = useSectorsStore();
  const [loading, setLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const isEditing = mode === 'edit' && !!selectedSector?._id;
  const isViewing = mode === 'view';
  const isCreating = mode === 'create';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedSector && open && (isEditing || isViewing)) {
      setName(selectedSector.name || '');
      setDescription(selectedSector.description || '');
      setIsActive(selectedSector.isActive ?? true);
    } else if (open && isCreating) {
      // Reset form for create mode
      setName('');
      setDescription('');
      setIsActive(true);
    }
  }, [selectedSector, open, isEditing, isViewing, isCreating]);

  const validateForm = () => {
    if (!name.trim()) {
      toast.error('Nome é obrigatório');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const sectorData: ISector = {
        name: name.trim(),
        description: description.trim() || undefined,
        isActive,
      };

      if (isEditing && selectedSector?._id) {
        await updateSector(selectedSector._id, sectorData);
        toast.success('Setor atualizado com sucesso!');
      } else if (isCreating) {
        await createSector(sectorData);
        toast.success('Setor criado com sucesso!');
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving sector:', error);
      toast.error(isEditing ? 'Erro ao atualizar setor' : 'Erro ao criar setor');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (!isReadOnly) {
      setIsActive(checked);
    }
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setIsActive(true);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isViewing ? 'Visualizar Setor' : isEditing ? 'Editar Setor' : 'Novo Setor'}</DialogTitle>
          <DialogDescription>
            {isViewing
              ? 'Visualize os detalhes do setor.'
              : isEditing
              ? 'Edite as informações do setor.'
              : 'Preencha as informações para criar um novo setor.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Nome *
            </Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite o nome do setor"
              disabled={isReadOnly}
              className={isReadOnly ? 'bg-gray-50' : ''}
            />
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Descrição
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Digite uma descrição para o setor (opcional)"
              disabled={isReadOnly}
              className={`min-h-[100px] ${isReadOnly ? 'bg-gray-50' : ''}`}
            />
          </div>

          {/* Status */}
          <div className="flex items-center space-x-2 rounded-lg border p-4">
            <Checkbox id="isActive" checked={isActive} onCheckedChange={handleCheckboxChange} disabled={isReadOnly} />
            <Label
              htmlFor="isActive"
              className={`text-sm font-medium leading-none ${
                isReadOnly ? 'text-gray-500' : 'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
              }`}
            >
              Setor Ativo
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)} disabled={loading}>
            {isViewing ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isViewing && (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
            >
              {loading ? 'Salvando...' : isEditing ? 'Salvar' : 'Criar'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
