import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CompanyUnityMultiSelect } from '@/components/ui/company-unity-multi-select';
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
import { useExternalDocumentsStore } from '@/store/documents/externalStore';
import { useUserStore } from '@/store/userStore';
import { IDocumentExternal, IDocumentExternalCategory } from '@/types/DocumentExternal';
import { ExternalLinkIcon, FileIcon, Loader2Icon, UploadIcon, XIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface ExternalDocumentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDocument?: IDocumentExternal | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

// Extended form data to support multiple company unities
interface ExtendedExternalDocumentFormData extends Omit<IDocumentExternal, 'companyUnityId'> {
  companyUnityIds: string[]; // Support multiple company unities
}

export default function ExternalDocumentModal({
  open,
  onOpenChange,
  selectedDocument,
  mode = 'create',
  onSuccess,
}: ExternalDocumentModalProps) {
  const {
    createExternalDocument,
    createExternalDocumentWithFile,
    updateExternalDocument,
    updateExternalDocumentWithFile,
  } = useExternalDocumentsStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<ExtendedExternalDocumentFormData>>({
    title: '',
    regulatoryBody: '',
    category: '',
    publicationDate: undefined,
    nextRevision: undefined,
    companyId: '',
    companyUnityIds: [],
    createdBy: '',
    file: '',
    isActive: true,
  });

  const isEditing = !!selectedDocument?._id;
  const isViewing = mode === 'view';
  const isReadOnly = isViewing;

  useEffect(() => {
    if (selectedDocument?._id) {
      setFormData({
        title: selectedDocument.title || '',
        regulatoryBody: selectedDocument.regulatoryBody || '',
        category: selectedDocument.category || '',
        publicationDate: selectedDocument.publicationDate ? new Date(selectedDocument.publicationDate) : undefined,
        nextRevision: selectedDocument.nextRevision ? new Date(selectedDocument.nextRevision) : undefined,
        companyId: selectedDocument.companyId || '',
        companyUnityIds: selectedDocument.companyUnityId
          ? (selectedDocument.companyUnityId as unknown as { _id: string }[]).map((unity) => unity._id)
          : [],
        createdBy: selectedDocument.createdBy || '',
        file: selectedDocument.file || '',
        isActive: selectedDocument.isActive ?? true,
      });
      setSelectedFile(null); // Reset file selection when editing
    } else {
      setFormData({
        title: '',
        regulatoryBody: '',
        category: '',
        publicationDate: undefined,
        nextRevision: undefined,
        companyId: '',
        companyUnityIds: [],
        createdBy: user?._id || '',
        file: '',
        isActive: true,
      });
      setSelectedFile(null);
    }
  }, [selectedDocument, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (field: 'publicationDate' | 'nextRevision') => (date: Date | undefined) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      [field]: date,
    }));
  };

  const handleCategoryChange = (category: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      category,
    }));
  };

  const handleCompanyUnityChange = (companyUnityIds: string[]) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      companyUnityIds,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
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

  const validateForm = () => {
    if (!formData.title?.trim()) {
      toast.error('O título é obrigatório');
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

        // Add all other document data
        formDataToSend.append('title', formData.title?.trim() || '');
        formDataToSend.append('regulatoryBody', formData.regulatoryBody?.trim() || '');
        formDataToSend.append('category', formData.category || '');
        if (formData.publicationDate) {
          formDataToSend.append('publicationDate', formData.publicationDate.toISOString());
        }
        if (formData.nextRevision) {
          formDataToSend.append('nextRevision', formData.nextRevision.toISOString());
        }
        formDataToSend.append('companyId', ''); // Will be set by backend with default company
        formDataToSend.append('companyUnityId', JSON.stringify(formData.companyUnityIds || []));
        formDataToSend.append('createdBy', formData.createdBy || user?._id || '');
        formDataToSend.append('isActive', String(formData.isActive ?? true));

        if (isEditing && selectedDocument?._id) {
          await updateExternalDocumentWithFile(selectedDocument._id, formDataToSend);
          toast.success('Documento externo atualizado com sucesso');
        } else {
          await createExternalDocumentWithFile(formDataToSend);
          toast.success('Documento externo criado com sucesso');
        }
      } else {
        // No file upload - use regular JSON API
        const documentData: IDocumentExternal = {
          title: formData.title?.trim() || '',
          regulatoryBody: formData.regulatoryBody?.trim() || '',
          category: formData.category || '',
          publicationDate: formData.publicationDate,
          nextRevision: formData.nextRevision,
          companyId: '', // Will be set by backend with default company
          companyUnityId: formData.companyUnityIds || [],
          createdBy: formData.createdBy || user?._id || '',
          file: formData.file || '', // Keep existing file URL if no new file
          isActive: formData.isActive ?? true,
        };

        if (isEditing && selectedDocument?._id) {
          await updateExternalDocument(selectedDocument._id, documentData);
          toast.success('Documento externo atualizado com sucesso');
        } else {
          await createExternalDocument(documentData);
          toast.success('Documento externo criado com sucesso');
        }
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving external document:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Documento Externo';
      case 'edit':
        return 'Editar Documento Externo';
      default:
        return 'Novo Documento Externo';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do documento externo.';
      case 'edit':
        return 'Edite as informações do documento externo.';
      default:
        return 'Preencha os dados para cadastrar um novo documento externo.';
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
        <div className="grid gap-4">
          <hr />
          {/* Basic Document Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Informações do Documento Externo</h3>

            <div>
              <Label htmlFor="title" className="text-right">
                Título *
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title || ''}
                onChange={handleChange}
                className="col-span-3 mt-1"
                placeholder={!isReadOnly ? 'Digite o título do documento' : ''}
                required={!isReadOnly}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category" className="text-right">
                  Categoria
                </Label>
                <div className="mt-1">
                  <Select value={formData.category || ''} onValueChange={handleCategoryChange} disabled={isReadOnly}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={IDocumentExternalCategory.LEI}>Lei</SelectItem>
                      <SelectItem value={IDocumentExternalCategory.DECRETO}>Decreto</SelectItem>
                      <SelectItem value={IDocumentExternalCategory.NORMA}>Norma</SelectItem>
                      <SelectItem value={IDocumentExternalCategory.RESOLUCAO}>Resolução</SelectItem>
                      <SelectItem value={IDocumentExternalCategory.NORMATIVA}>Normativa</SelectItem>
                      <SelectItem value={IDocumentExternalCategory.OTHER}>Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="regulatoryBody" className="text-right">
                  Órgão Regulador
                </Label>
                <Input
                  id="regulatoryBody"
                  name="regulatoryBody"
                  value={formData.regulatoryBody || ''}
                  onChange={handleChange}
                  className="mt-1"
                  placeholder={!isReadOnly ? 'Ex: ANEEL, ANVISA, IBAMA' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="publicationDate" className="text-right">
                  Data de Publicação
                </Label>
                <div className="mt-1">
                  <DatePicker
                    id="publicationDate"
                    name="publicationDate"
                    date={formData.publicationDate}
                    onDateChange={handleDateChange('publicationDate')}
                    placeholder="Selecione a data"
                    disabled={isReadOnly}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="nextRevision" className="text-right">
                  Próxima Revisão
                </Label>
                <div className="mt-1">
                  <DatePicker
                    id="nextRevision"
                    name="nextRevision"
                    date={formData.nextRevision}
                    onDateChange={handleDateChange('nextRevision')}
                    placeholder="Selecione a data"
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="companyUnityIds" className="text-right">
                Unidades da Empresa
              </Label>
              <div className="mt-1">
                <CompanyUnityMultiSelect
                  value={formData.companyUnityIds || []}
                  onChange={handleCompanyUnityChange}
                  placeholder="Selecione as unidades da empresa..."
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  debounceMs={400}
                />
              </div>
              {!isReadOnly && (
                <p className="text-xs text-muted-foreground mt-1">
                  Você pode selecionar múltiplas unidades. Use a busca para encontrar unidades específicas.
                </p>
              )}
            </div>

            {/* File Upload Section */}
            <div>
              <Label className="text-right">Arquivo do Documento</Label>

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
                      <span className="text-sm text-gray-600">Clique para selecionar um arquivo</span>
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
                Documento Ativo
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
