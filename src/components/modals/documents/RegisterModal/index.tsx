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
import { useRegistersStore } from '@/store/documents/registersStore';
import { useUserStore } from '@/store/userStore';
import { DocumentRegisterArrangementFormEnum, IDocumentRegister } from '@/types/DocumentRegister';
import { ExternalLinkIcon, FileIcon, Loader2Icon, TagIcon, UploadIcon, XIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface DocumentRegisterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRegister?: IDocumentRegister | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

export default function DocumentRegisterModal({
  open,
  onOpenChange,
  selectedRegister,
  mode = 'create',
  onSuccess,
}: DocumentRegisterModalProps) {
  const { createRegister, createRegisterWithFile, updateRegister, updateRegisterWithFile } = useRegistersStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState<Partial<IDocumentRegister>>({
    title: '',
    identifierCode: '',
    creationDate: new Date(),
    retentionPeriod: 5,
    tags: [],
    arrangementForm: DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL,
    companyId: '',
    createdBy: '',
    file: '',
    isActive: true,
  });

  const isEditing = !!selectedRegister?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedRegister?._id) {
      setFormData({
        title: selectedRegister.title || '',
        identifierCode: selectedRegister.identifierCode || '',
        creationDate: selectedRegister.creationDate ? new Date(selectedRegister.creationDate) : new Date(),
        retentionPeriod: selectedRegister.retentionPeriod || 5,
        tags: selectedRegister.tags || [],
        arrangementForm: selectedRegister.arrangementForm || DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL,
        companyId: selectedRegister.companyId || '',
        createdBy: selectedRegister.createdBy || '',
        file: selectedRegister.file || '',
        isActive: selectedRegister.isActive ?? true,
      });
      setSelectedFile(null); // Reset file selection when editing
    } else {
      setFormData({
        title: '',
        identifierCode: '',
        creationDate: new Date(),
        retentionPeriod: 5,
        tags: [],
        arrangementForm: DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL,
        companyId: '',
        createdBy: user?._id || '',
        file: '',
        isActive: true,
      });
      setSelectedFile(null);
    }
    setTagInput('');
  }, [selectedRegister, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'retentionPeriod' ? parseInt(value) || 0 : value,
    }));
  };

  const handleDateChange = (date: Date | undefined) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      creationDate: date || new Date(),
    }));
  };

  const handleArrangementFormChange = (value: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      arrangementForm: value as DocumentRegisterArrangementFormEnum,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const handleTagAdd = () => {
    if (isReadOnly) return;

    const trimmedTag = tagInput.trim();
    if (trimmedTag && !formData.tags?.includes(trimmedTag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), trimmedTag],
      }));
      setTagInput('');
    }
  };

  const handleTagRemove = (tagToRemove: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((tag) => tag !== tagToRemove) || [],
    }));
  };

  const handleTagInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleTagAdd();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isReadOnly) return;

    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('O arquivo deve ter no máximo 10MB');
        return;
      }

      // Validate file type (common document types)
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'image/gif',
        'text/plain',
      ];

      if (!allowedTypes.includes(file.type)) {
        toast.error('Tipo de arquivo não suportado. Use PDF, DOC, DOCX, JPG, PNG, GIF ou TXT');
        return;
      }

      setSelectedFile(file);
      toast.success('Arquivo selecionado com sucesso');
    }
  };

  const handleRemoveFile = () => {
    if (isReadOnly) return;
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileUploadClick = () => {
    if (isReadOnly) return;
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileUrl = (fileUrl: string) => {
    // If the URL already starts with http/https, return as is
    if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
      return fileUrl;
    }
    // If it's a relative path, ensure it works with the current domain
    return fileUrl.startsWith('/') ? fileUrl : `/${fileUrl}`;
  };

  const getFileName = (fileUrl: string) => {
    // Extract filename from URL path
    const parts = fileUrl.split('/');
    return parts[parts.length - 1] || fileUrl;
  };

  const getArrangementFormLabel = (form: DocumentRegisterArrangementFormEnum) => {
    switch (form) {
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO:
        return 'Arquivo Físico';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL:
        return 'Arquivo Digital';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO_E_DIGITAL:
        return 'Arquivo Físico e Digital';
      case DocumentRegisterArrangementFormEnum.ARMAZENAMENTO_EM_NUVEM:
        return 'Armazenamento em Nuvem';
      default:
        return form;
    }
  };

  const validateForm = () => {
    if (!formData.title?.trim()) {
      toast.error('O nome do registro é obrigatório');
      return false;
    }

    if (!formData.identifierCode?.trim()) {
      toast.error('O código identificador é obrigatório');
      return false;
    }

    if (!formData.retentionPeriod || formData.retentionPeriod <= 0) {
      toast.error('O prazo de retenção deve ser maior que zero');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      const hasFile = selectedFile !== null;

      if (hasFile) {
        // Create FormData for file upload
        const formDataToSend = new FormData();

        // Add the file
        if (selectedFile) {
          formDataToSend.append('file', selectedFile);
        }

        // Add all other register data
        formDataToSend.append('title', formData.title?.trim() || '');
        formDataToSend.append('identifierCode', formData.identifierCode?.trim() || '');
        if (formData.creationDate) {
          formDataToSend.append('creationDate', formData.creationDate.toISOString());
        }
        formDataToSend.append('retentionPeriod', String(formData.retentionPeriod || 5));
        formDataToSend.append('tags', JSON.stringify(formData.tags || []));
        formDataToSend.append(
          'arrangementForm',
          formData.arrangementForm || DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL,
        );
        formDataToSend.append('companyId', ''); // Will be set by backend with default company
        formDataToSend.append('createdBy', formData.createdBy || user?._id || '');
        formDataToSend.append('isActive', String(formData.isActive ?? true));

        if (isEditing && selectedRegister?._id) {
          await updateRegisterWithFile(selectedRegister._id, formDataToSend);
          toast.success('Registro atualizado com sucesso');
        } else {
          await createRegisterWithFile(formDataToSend);
          toast.success('Registro criado com sucesso');
        }
      } else {
        // No file upload - use regular JSON API
        const registerData: IDocumentRegister = {
          title: formData.title?.trim() || '',
          identifierCode: formData.identifierCode?.trim() || '',
          creationDate: formData.creationDate || new Date(),
          retentionPeriod: formData.retentionPeriod || 5,
          tags: formData.tags || [],
          arrangementForm: formData.arrangementForm || DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL,
          companyId: '', // Will be set by backend with default company
          createdBy: formData.createdBy || user?._id || '',
          file: formData.file || '', // Keep existing file URL if no new file
          isActive: formData.isActive ?? true,
        };

        if (isEditing && selectedRegister?._id) {
          await updateRegister(selectedRegister._id, registerData);
          toast.success('Registro atualizado com sucesso');
        } else {
          await createRegister(registerData);
          toast.success('Registro criado com sucesso');
        }
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving register:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Registro';
      case 'edit':
        return 'Editar Registro';
      default:
        return 'Novo Registro';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do registro.';
      case 'edit':
        return 'Edite as informações do registro.';
      default:
        return 'Preencha os dados para cadastrar um novo registro.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <hr />
          {/* Basic Register Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Informações do Registro</h3>

            <div>
              <Label htmlFor="title" className="text-right">
                Nome do Registro
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title || ''}
                onChange={handleChange}
                className="col-span-3 mt-1"
                placeholder={!isReadOnly ? 'Ex: Ata de Reunião' : ''}
                required={!isReadOnly}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="identifierCode" className="text-right">
                  Código Identificador
                </Label>
                <Input
                  id="identifierCode"
                  name="identifierCode"
                  value={formData.identifierCode || ''}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Ex: REG-001-2024' : ''}
                  required={!isReadOnly}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>

              <div>
                <Label htmlFor="retentionPeriod" className="text-right">
                  Prazo de Retenção (anos)
                </Label>
                <Input
                  id="retentionPeriod"
                  name="retentionPeriod"
                  type="number"
                  min="1"
                  value={formData.retentionPeriod || ''}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Ex: 5' : ''}
                  required={!isReadOnly}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="creationDate" className="text-right">
                  Data de Criação
                </Label>
                <div className="mt-1">
                  <DatePicker
                    id="creationDate"
                    name="creationDate"
                    date={formData.creationDate}
                    onDateChange={handleDateChange}
                    placeholder="Selecionar data"
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="arrangementForm" className="text-right">
                  Forma de Disposição
                </Label>
                <div className="mt-1 w-full">
                  <Select
                    value={formData.arrangementForm}
                    onValueChange={handleArrangementFormChange}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecionar forma de disposição" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(DocumentRegisterArrangementFormEnum).map((form) => (
                        <SelectItem key={form} value={form}>
                          {getArrangementFormLabel(form)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="tags" className="text-right">
                Indexação (palavras-chave)
              </Label>
              <div className="mt-1 space-y-2">
                {!isReadOnly && (
                  <div className="flex gap-2 w-full items-center">
                    <Input
                      id="tags"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={handleTagInputKeyPress}
                      placeholder="Ex: Reuniões, Diretoria, Atas"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={handleTagAdd}
                      variant="outline"
                      size="sm"
                      disabled={!tagInput.trim()}
                      className="h-[40px]"
                    >
                      Adicionar
                    </Button>
                  </div>
                )}

                {/* Display tags */}
                {formData.tags && formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <div
                        key={index}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-sm"
                      >
                        <TagIcon className="h-3 w-3" />
                        <span>{tag}</span>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => handleTagRemove(tag)}
                            className="ml-1 text-blue-600 hover:text-blue-800"
                          >
                            <XIcon className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {!isReadOnly && (
                  <p className="text-xs text-muted-foreground">
                    Adicione palavras-chave separadas por vírgula ou Enter para facilitar a busca.
                  </p>
                )}
              </div>
            </div>

            {/* File Upload Section */}
            <div>
              <Label className="text-right">Arquivo do Registro</Label>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
                disabled={isReadOnly}
              />

              <div className="mt-1 space-y-2">
                {/* File upload button */}
                {!selectedFile && !formData.file && !isReadOnly && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleFileUploadClick}
                    className="w-full h-20 border-2 border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <UploadIcon className="h-6 w-6 text-gray-400" />
                      <span className="text-sm text-gray-600">Escolher arquivo</span>
                      <span className="text-xs text-gray-500">PDF, DOC, DOCX, JPG, PNG, GIF, TXT (máx. 10MB)</span>
                    </div>
                  </Button>
                )}

                {/* Selected file display */}
                {selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="flex items-center gap-3">
                      <FileIcon className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">{selectedFile.name}</p>
                        <p className="text-xs text-blue-700">{formatFileSize(selectedFile.size)}</p>
                      </div>
                    </div>
                    {!isReadOnly && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveFile}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <XIcon className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}

                {/* Existing file display */}
                {formData.file && !selectedFile && (
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center gap-3">
                      <FileIcon className="h-5 w-5 text-green-600" />
                      <div className="flex-1">
                        <a
                          href={getFileUrl(formData.file)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 underline hover:no-underline inline-flex items-center gap-1"
                        >
                          {getFileName(formData.file)}
                          <ExternalLinkIcon className="h-3 w-3" />
                        </a>
                        <p className="text-xs text-green-700">Arquivo atual - Clique para abrir</p>
                      </div>
                    </div>
                    {!isReadOnly && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleFileUploadClick}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Alterar
                      </Button>
                    )}
                  </div>
                )}

                {/* No file display for read-only mode */}
                {!selectedFile && !formData.file && isReadOnly && (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-center">
                    <FileIcon className="h-5 w-5 text-gray-400 mx-auto mb-1" />
                    <p className="text-sm text-gray-500">Nenhum arquivo anexado</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 mt-4 pt-4 border-t">
              <Checkbox
                id="isActive"
                name="isActive"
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
                Registro Ativo
              </Label>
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
                'Criar'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
