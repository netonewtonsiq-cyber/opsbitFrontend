import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTrainingClassStore } from '@/store/employees/trainingClass.store';
import { useUserStore } from '@/store/userStore';
import { ITrainingClass, TrainingClassStatusEnum } from '@/types/TrainingClass';
import { Loader2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface TrainingClassModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTrainingClass?: ITrainingClass | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

export default function TrainingClassModal({
  open,
  onOpenChange,
  selectedTrainingClass,
  mode = 'create',
  onSuccess,
}: TrainingClassModalProps) {
  const { createTrainingClass, updateTrainingClass } = useTrainingClassStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<ITrainingClass>>({
    name: '',
    type: '',
    description: '',
    startDate: undefined,
    endDate: undefined,
    instructor: '',
    location: '',
    maxParticipants: 0,
    currentParticipants: 0,
    status: TrainingClassStatusEnum.AGENDADO,
    isActive: true,
  });

  const isEditing = !!selectedTrainingClass?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedTrainingClass?._id) {
      setFormData({
        name: selectedTrainingClass.name || '',
        type: selectedTrainingClass.type || '',
        description: selectedTrainingClass.description || '',
        startDate: selectedTrainingClass.startDate ? new Date(selectedTrainingClass.startDate) : undefined,
        endDate: selectedTrainingClass.endDate ? new Date(selectedTrainingClass.endDate) : undefined,
        instructor: selectedTrainingClass.instructor || '',
        location: selectedTrainingClass.location || '',
        maxParticipants: selectedTrainingClass.maxParticipants || 0,
        currentParticipants: selectedTrainingClass.currentParticipants || 0,
        status: selectedTrainingClass.status || TrainingClassStatusEnum.AGENDADO,
        isActive: selectedTrainingClass.isActive ?? true,
      });
    } else {
      setFormData({
        name: '',
        type: '',
        description: '',
        startDate: undefined,
        endDate: undefined,
        instructor: '',
        location: '',
        maxParticipants: 0,
        currentParticipants: 0,
        status: TrainingClassStatusEnum.AGENDADO,
        isActive: true,
      });
    }
  }, [selectedTrainingClass, user, open]);

  const handleFieldChange = (field: keyof ITrainingClass, value: string | Date | number | boolean | undefined) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const validateForm = () => {
    if (!formData.name?.trim()) {
      toast.error('O nome da turma é obrigatório');
      return false;
    }

    if (!formData.instructor?.trim()) {
      toast.error('O instrutor é obrigatório');
      return false;
    }

    if (!formData.startDate) {
      toast.error('A data de início é obrigatória');
      return false;
    }

    if (!formData.endDate) {
      toast.error('A data de fim é obrigatória');
      return false;
    }

    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      toast.error('A data de início deve ser anterior à data de fim');
      return false;
    }

    if (formData.maxParticipants && formData.maxParticipants < 1) {
      toast.error('O número máximo de participantes deve ser maior que zero');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      const trainingClassData: ITrainingClass = {
        name: formData.name,
        type: formData.type,
        description: formData.description,
        startDate: formData.startDate,
        endDate: formData.endDate,
        instructor: formData.instructor,
        location: formData.location,
        maxParticipants: formData.maxParticipants,
        currentParticipants: formData.currentParticipants,
        status: formData.status,
        isActive: formData.isActive ?? true,
        companyId: user?.companyId,
      };

      if (isEditing && selectedTrainingClass?._id) {
        await updateTrainingClass(selectedTrainingClass._id, trainingClassData);
        toast.success('Turma de treinamento atualizada com sucesso');
        onOpenChange(false);
        onSuccess();
      } else {
        await createTrainingClass(trainingClassData);
        toast.success('Turma de treinamento criada com sucesso');
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      console.error('Error saving training class:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Turma de Treinamento';
      case 'edit':
        return 'Editar Turma de Treinamento';
      default:
        return 'Nova Turma de Treinamento';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações da turma de treinamento.';
      case 'edit':
        return 'Edite as informações da turma de treinamento.';
      default:
        return 'Preencha os dados para cadastrar uma nova turma de treinamento.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-right">
                Nome da Turma *
              </Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className="mt-1"
                placeholder={!isReadOnly ? 'Digite o nome da turma' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div>
              <Label htmlFor="type" className="text-right">
                Tipo de Treinamento
              </Label>
              <Input
                id="type"
                value={formData.type || ''}
                onChange={(e) => handleFieldChange('type', e.target.value)}
                className="mt-1"
                placeholder={!isReadOnly ? 'Ex: Segurança, Técnico, Comportamental' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>
          </div>

          {/* Instructor and Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="instructor" className="text-right">
                Instrutor *
              </Label>
              <Input
                id="instructor"
                value={formData.instructor || ''}
                onChange={(e) => handleFieldChange('instructor', e.target.value)}
                className="mt-1"
                placeholder={!isReadOnly ? 'Nome do instrutor' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div>
              <Label htmlFor="location" className="text-right">
                Local
              </Label>
              <Input
                id="location"
                value={formData.location || ''}
                onChange={(e) => handleFieldChange('location', e.target.value)}
                className="mt-1"
                placeholder={!isReadOnly ? 'Local do treinamento' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate" className="text-right">
                Data de Início *
              </Label>
              <div className="mt-1">
                <DatePicker
                  id="startDate"
                  date={formData.startDate}
                  onDateChange={(date) => handleFieldChange('startDate', date)}
                  placeholder="Selecione a data de início"
                  disabled={isReadOnly}
                  enableYearNavigation={true}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="endDate" className="text-right">
                Data de Fim *
              </Label>
              <div className="mt-1">
                <DatePicker
                  id="endDate"
                  date={formData.endDate}
                  onDateChange={(date) => handleFieldChange('endDate', date)}
                  placeholder="Selecione a data de fim"
                  disabled={isReadOnly}
                  enableYearNavigation={true}
                />
              </div>
            </div>
          </div>

          {/* Participants and Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="maxParticipants" className="text-right">
                Máximo de Participantes
              </Label>
              <Input
                id="maxParticipants"
                type="number"
                value={formData.maxParticipants || ''}
                onChange={(e) => handleFieldChange('maxParticipants', parseInt(e.target.value) || 0)}
                className="mt-1"
                placeholder={!isReadOnly ? '0' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
                min="0"
              />
            </div>

            <div>
              <Label htmlFor="currentParticipants" className="text-right">
                Participantes Atuais
              </Label>
              <Input
                id="currentParticipants"
                type="number"
                value={formData.currentParticipants || ''}
                onChange={(e) => handleFieldChange('currentParticipants', parseInt(e.target.value) || 0)}
                className="mt-1"
                placeholder={!isReadOnly ? '0' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
                min="0"
              />
            </div>

            <div>
              <Label htmlFor="status" className="text-right">
                Status
              </Label>
              <div className="mt-1">
                <Select
                  value={formData.status || ''}
                  onValueChange={(value) => handleFieldChange('status', value)}
                  disabled={isReadOnly}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TrainingClassStatusEnum.AGENDADO}>Agendado</SelectItem>
                    <SelectItem value={TrainingClassStatusEnum.EM_ANDAMENTO}>Em Andamento</SelectItem>
                    <SelectItem value={TrainingClassStatusEnum.CONCLUIDO}>Concluído</SelectItem>
                    <SelectItem value={TrainingClassStatusEnum.CANCELADO}>Cancelado</SelectItem>
                    <SelectItem value={TrainingClassStatusEnum.ADIADO}>Adiado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-right">
              Descrição
            </Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              className="mt-1"
              placeholder={!isReadOnly ? 'Descreva o conteúdo e objetivos do treinamento' : ''}
              disabled={isReadOnly}
              readOnly={isReadOnly}
              rows={4}
            />
          </div>
        </div>

        {/* Active Status - Always visible at bottom */}
        <div className="flex items-center space-x-2 pt-4 border-t">
          <Checkbox
            id="isActive"
            checked={formData.isActive ?? true}
            onCheckedChange={handleCheckboxChange}
            disabled={isReadOnly}
          />
          <Label
            htmlFor="isActive"
            className={`text-sm font-medium leading-none ${
              isReadOnly ? 'text-gray-500' : 'peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
            }`}
          >
            Turma Ativa
          </Label>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            {isViewing ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isViewing && (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white hover:text-white"
            >
              {loading ? (
                <>
                  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : isEditing ? (
                'Salvar'
              ) : (
                'Criar'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
