import { Button } from '@/components/ui/button';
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
import { UserSelect } from '@/components/ui/user-select';
import { useEmployeeDocumentsStore } from '@/store/employees/employeeDocuments.store';
import { useEmployeesStore } from '@/store/employees/employees.store';
import { useUserStore } from '@/store/userStore';
import { EmployeeDocumentDescriptionEnum, EmployeeDocumentTypeEnum, IEmployeeDocument } from '@/types/EmployeeDocument';
import { FileIcon, Loader2Icon, UploadIcon, XIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface EmployeeDocumentsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDocument?: IEmployeeDocument | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

export default function EmployeeDocumentsModal({
  open,
  onOpenChange,
  selectedDocument,
  mode = 'create',
  onSuccess,
}: EmployeeDocumentsModalProps) {
  const { createEmployeeDocument, updateEmployeeDocument } = useEmployeeDocumentsStore();
  const { employees, fetchEmployees } = useEmployeesStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [formData, setFormData] = useState<Partial<IEmployeeDocument>>({
    employeeId: '',
    type: '',
    description: '',
    number: '',
    issueDate: new Date(),
    expirationDate: new Date(),
    file: '',
    responsible: '',
    notes: '',
    isActive: true,
  });

  const isEditing = !!selectedDocument?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  // File upload helper function
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // Get employee name for display
  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((emp) => emp._id === employeeId);
    return employee?.personalData?.name || 'Colaborador não encontrado';
  };

  // Helper function to check if a file is an external link or base64
  const isExternalLink = (file: string) => {
    return file.startsWith('http://') || file.startsWith('https://');
  };

  // Helper function to get file name from path or base64
  const getFileName = useCallback((file: string, fallback: string = 'arquivo') => {
    if (isExternalLink(file)) {
      const parts = file.split('/');
      return parts[parts.length - 1] || fallback;
    }
    return fallback;
  }, []);

  useEffect(() => {
    // Fetch employees data when modal opens
    fetchEmployees().catch(console.error);

    if (selectedDocument?._id) {
      setFormData({
        employeeId: selectedDocument.employeeId || '',
        type: selectedDocument.type || '',
        description: selectedDocument.description || '',
        number: selectedDocument.number || '',
        issueDate: selectedDocument.issueDate ? new Date(selectedDocument.issueDate) : new Date(),
        expirationDate: selectedDocument.expirationDate ? new Date(selectedDocument.expirationDate) : new Date(),
        file: selectedDocument.file || '',
        responsible: selectedDocument.responsible || '',
        notes: selectedDocument.notes || '',
        isActive: selectedDocument.isActive ?? true,
      });

      // Set filename if file exists
      if (selectedDocument.file) {
        setFileName(getFileName(selectedDocument.file, 'documento.pdf'));
      }
    } else {
      setFormData({
        employeeId: '',
        type: '',
        description: '',
        number: '',
        issueDate: new Date(),
        expirationDate: new Date(),
        file: '',
        responsible: user?.name || '',
        notes: '',
        isActive: true,
      });
      setFileName('');
    }
  }, [selectedDocument, user, open, fetchEmployees, getFileName]);

  const handleInputChange = (field: keyof IEmployeeDocument, value: string | Date | undefined) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.employeeId?.trim()) {
      toast.error('O colaborador é obrigatório');
      return false;
    }

    if (!formData.type?.trim()) {
      toast.error('O tipo de documento é obrigatório');
      return false;
    }

    if (!formData.description?.trim()) {
      toast.error('A descrição é obrigatória');
      return false;
    }

    if (!formData.number?.trim()) {
      toast.error('O número do documento é obrigatório');
      return false;
    }

    if (!formData.responsible?.trim()) {
      toast.error('O responsável é obrigatório');
      return false;
    }

    return true;
  };

  // File upload handler
  const handleFileUpload = async (file: File) => {
    if (isReadOnly) return;

    try {
      const base64 = await convertFileToBase64(file);
      setFormData((prev) => ({
        ...prev,
        file: base64,
      }));
      setFileName(file.name);
      toast.success('Documento carregado com sucesso');
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Erro ao carregar documento');
    }
  };

  const removeFile = () => {
    if (isReadOnly) return;
    setFormData((prev) => ({
      ...prev,
      file: '',
    }));
    setFileName('');
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      const documentData: IEmployeeDocument = {
        employeeId: formData.employeeId!,
        type: formData.type!,
        description: formData.description!,
        number: formData.number!,
        issueDate: formData.issueDate!,
        expirationDate: formData.expirationDate!,
        file: formData.file || '',
        responsible: formData.responsible!,
        notes: formData.notes || '',
        isActive: formData.isActive ?? true,
      };

      if (isEditing && selectedDocument?._id) {
        await updateEmployeeDocument(selectedDocument._id, documentData);
        toast.success('Documento atualizado com sucesso');
        onOpenChange(false);
        onSuccess();
      } else {
        await createEmployeeDocument(documentData);
        toast.success('Documento criado com sucesso');
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      console.error('Error saving employee document:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Documento';
      case 'edit':
        return 'Editar Documento';
      default:
        return 'Adicionar Novo Documento';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do documento do colaborador.';
      case 'edit':
        return 'Edite as informações do documento do colaborador.';
      default:
        return 'Preencha as informações do documento do colaborador.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="employeeId" className="text-right">
                Colaborador *
              </Label>
              <div className="mt-1">
                <UserSelect
                  value={formData.employeeId || ''}
                  onChange={(value) => handleInputChange('employeeId', value)}
                  placeholder="Selecione o colaborador"
                  disabled={isReadOnly}
                />
              </div>
              {formData.employeeId && (
                <p className="text-sm text-gray-500 mt-1">{getEmployeeName(formData.employeeId)}</p>
              )}
            </div>

            <div>
              <Label htmlFor="type" className="text-right">
                Tipo de Documento *
              </Label>
              <div className="mt-1">
                <Select
                  value={formData.type || ''}
                  onValueChange={(value) => handleInputChange('type', value)}
                  disabled={isReadOnly}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EmployeeDocumentTypeEnum.CNH}>CNH</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.RG}>RG</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.CPF}>CPF</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.ASO}>ASO</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.MOPP}>MOPP</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.NR_35}>NR 35</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.CERTIFICADO}>Certificado</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.PASSAPORTE}>Passaporte</SelectItem>
                    <SelectItem value={EmployeeDocumentTypeEnum.OUTRO}>Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="description" className="text-right">
                Descrição *
              </Label>
              <div className="mt-1">
                <Select
                  value={formData.description || ''}
                  onValueChange={(value) => handleInputChange('description', value)}
                  disabled={isReadOnly}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione a descrição" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EmployeeDocumentDescriptionEnum.ESCOLARIDADE}>Escolaridade</SelectItem>
                    <SelectItem value={EmployeeDocumentDescriptionEnum.EXPERIENCIA}>Experiência</SelectItem>
                    <SelectItem value={EmployeeDocumentDescriptionEnum.CONTRATO_DE_TRABALHO}>
                      Contrato de Trabalho
                    </SelectItem>
                    <SelectItem value={EmployeeDocumentDescriptionEnum.HISTORICO_DE_DIRECAO}>
                      Histórico de Direção
                    </SelectItem>
                    <SelectItem value={EmployeeDocumentDescriptionEnum.OUTRO}>Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="number" className="text-right">
                Número do Documento *
              </Label>
              <Input
                id="number"
                value={formData.number || ''}
                onChange={(e) => handleInputChange('number', e.target.value)}
                className="mt-1"
                placeholder={!isReadOnly ? 'Digite o número do documento' : ''}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="issueDate" className="text-right">
                Data de Emissão *
              </Label>
              <div className="mt-1">
                <DatePicker
                  id="issueDate"
                  date={formData.issueDate}
                  onDateChange={(date) => handleInputChange('issueDate', date)}
                  placeholder="dd/mm/aaaa"
                  disabled={isReadOnly}
                  enableYearNavigation={true}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="expirationDate" className="text-right">
                Data de Validade *
              </Label>
              <div className="mt-1">
                <DatePicker
                  id="expirationDate"
                  date={formData.expirationDate}
                  onDateChange={(date) => handleInputChange('expirationDate', date)}
                  placeholder="dd/mm/aaaa"
                  disabled={isReadOnly}
                  enableYearNavigation={true}
                />
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="responsible" className="text-right">
              Responsável *
            </Label>
            <Input
              id="responsible"
              value={formData.responsible || ''}
              onChange={(e) => handleInputChange('responsible', e.target.value)}
              className="mt-1"
              placeholder={!isReadOnly ? 'Selecione o responsável' : ''}
              disabled={isReadOnly}
              readOnly={isReadOnly}
            />
          </div>

          <div>
            <Label htmlFor="notes" className="text-right">
              Observações
            </Label>
            <Textarea
              id="notes"
              value={formData.notes || ''}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="mt-1"
              placeholder={!isReadOnly ? 'Observações adicionais' : ''}
              disabled={isReadOnly}
              readOnly={isReadOnly}
              rows={3}
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Anexar Documento</Label>
            <div className="flex items-center gap-2">
              {!isReadOnly && !formData.file && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        handleFileUpload(file);
                      }
                    };
                    input.click();
                  }}
                  className="flex items-center gap-2"
                >
                  <UploadIcon className="h-4 w-4" />
                  Escolher arquivo
                </Button>
              )}
              {!formData.file && <span className="text-sm text-gray-500">Nenhum arquivo escolhido</span>}
              {formData.file && (
                <div className="flex items-center justify-between w-full p-2 bg-gray-50 rounded border">
                  <div className="flex items-center gap-2">
                    <FileIcon className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-700">
                      {fileName || getFileName(formData.file, 'documento.pdf')}
                    </span>
                  </div>
                  {!isReadOnly && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeFile}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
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
                'Adicionar'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
