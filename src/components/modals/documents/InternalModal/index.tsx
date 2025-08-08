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
import RichTextEditor from '@/components/ui/rich-text-editor';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserMultiSelect } from '@/components/ui/user-multi-select';
import { UserSelect } from '@/components/ui/user-select';
import { useInternalDocumentsStore } from '@/store/documents/internalsStore';
import { useUserStore } from '@/store/userStore';
import {
  DocumentInternalApprovalStatusEnum,
  DocumentInternalTypeEnum,
  IDocumentInternal,
} from '@/types/DocumentInternal';
import { Loader2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface DocumentInternalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDocument?: IDocumentInternal | null;
  mode?: 'create' | 'edit' | 'view';
  onSuccess: () => void;
}

export default function DocumentInternalModal({
  open,
  onOpenChange,
  selectedDocument,
  mode = 'create',
  onSuccess,
}: DocumentInternalModalProps) {
  const { createInternalDocument, updateInternalDocument } = useInternalDocumentsStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<IDocumentInternal>>({
    title: '',
    code: '',
    revision: '0',
    type: DocumentInternalTypeEnum.PROCEDIMENTO,
    author: '',
    content: '',
    distributionList: [],
    approval: {
      approver: '',
      approvedBy: undefined,
      approvedAt: new Date(),
      comment: '',
      status: DocumentInternalApprovalStatusEnum.EM_PROGRESSO,
    },
    companyId: '',
    createdBy: '',
    parentId: undefined,
    isActive: true,
  });

  const isEditing = !!selectedDocument?._id;
  const isViewing = mode === 'view';
  const isInProgress = formData.approval?.status === DocumentInternalApprovalStatusEnum.EM_PROGRESSO;
  const isApproved = formData.approval?.status === DocumentInternalApprovalStatusEnum.APROVADO;
  const isRejected = formData.approval?.status === DocumentInternalApprovalStatusEnum.REJEITADO;
  const isObsolete = formData.approval?.status === DocumentInternalApprovalStatusEnum.OBSOLETO;
  const isReadOnly = isViewing || (isEditing && !isInProgress) || isObsolete;

  useEffect(() => {
    if (selectedDocument?._id) {
      setFormData({
        title: selectedDocument.title || '',
        code: selectedDocument.code || '',
        revision: `${Number(selectedDocument.revision || 0) || 0}`,
        type: selectedDocument.type || DocumentInternalTypeEnum.PROCEDIMENTO,
        author:
          typeof selectedDocument.author === 'string' ? selectedDocument.author : selectedDocument.author?._id || '',
        content: selectedDocument.content || '',
        distributionList: selectedDocument.distributionList || [],
        approval: {
          approver:
            typeof selectedDocument.approval?.approver === 'string'
              ? selectedDocument.approval.approver
              : selectedDocument.approval?.approver?._id || '',
          approvedBy:
            typeof selectedDocument.approval?.approvedBy === 'string'
              ? selectedDocument.approval.approvedBy
              : undefined,
          approvedAt: selectedDocument.approval?.approvedAt
            ? new Date(selectedDocument.approval.approvedAt)
            : new Date(),
          comment: selectedDocument.approval?.comment || '',
          status: selectedDocument.approval?.status || DocumentInternalApprovalStatusEnum.EM_PROGRESSO,
        },
        companyId: selectedDocument.companyId || '',
        createdBy: selectedDocument.createdBy || '',
        parentId: selectedDocument.parentId || undefined,
        isActive: selectedDocument.isActive ?? true,
      });
    } else {
      setFormData({
        title: '',
        code: '',
        revision: '0',
        type: DocumentInternalTypeEnum.PROCEDIMENTO,
        author: '',
        content: '',
        distributionList: [],
        approval: {
          approver: '',
          approvedBy: undefined,
          approvedAt: new Date(),
          comment: '',
          status: DocumentInternalApprovalStatusEnum.EM_PROGRESSO,
        },
        companyId: '',
        createdBy: user?._id || '',
        isActive: true,
      });
    }
  }, [selectedDocument, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (isReadOnly) return;

    const { name, value } = e.target;
    if (name.startsWith('approval.')) {
      const approvalField = name.replace('approval.', '');
      setFormData((prev) => ({
        ...prev,
        approval: {
          ...prev.approval!,
          [approvalField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleContentChange = (content: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      content: content,
    }));
  };

  const handleAuthorChange = (authorId: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      author: authorId,
    }));
  };

  const handleApproverChange = (approverId: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      approval: {
        ...prev.approval!,
        approver: approverId,
      },
    }));
  };

  const handleTypeChange = (value: string) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      type: value as DocumentInternalTypeEnum,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      isActive: checked,
    }));
  };

  const handleDistributionChange = (userIds: string[]) => {
    if (isReadOnly) return;

    setFormData((prev) => ({
      ...prev,
      distributionList: userIds,
    }));
  };

  const getTypeLabel = (type: DocumentInternalTypeEnum) => {
    switch (type) {
      case DocumentInternalTypeEnum.POLITICA:
        return 'Política';
      case DocumentInternalTypeEnum.PROCEDIMENTO:
        return 'Procedimento';
      case DocumentInternalTypeEnum.INSTRUCAO_DE_TRABALHO:
        return 'Instrução de Trabalho';
      case DocumentInternalTypeEnum.OUTRO:
        return 'Outro';
      default:
        return type;
    }
  };

  const validateForm = () => {
    if (!formData.title?.trim()) {
      toast.error('O título do documento é obrigatório');
      return false;
    }

    if (!formData.code?.trim()) {
      toast.error('O código do documento é obrigatório');
      return false;
    }

    if (!formData.author) {
      toast.error('O autor do documento é obrigatório');
      return false;
    }

    if (!formData.content?.trim()) {
      toast.error('O conteúdo do documento é obrigatório');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    if (!validateForm()) return;

    setLoading(true);

    try {
      const documentData: IDocumentInternal = {
        title: formData.title?.trim() || '',
        code: formData.code?.trim() || '',
        revision: formData.revision || '0',
        type: formData.type || DocumentInternalTypeEnum.PROCEDIMENTO,
        author: formData.author || '',
        content: formData.content?.trim() || '',
        distributionList: formData.distributionList || [],
        approval: formData.approval || {
          approver: '',
          approvedAt: new Date(),
          status: DocumentInternalApprovalStatusEnum.EM_PROGRESSO,
        },
        companyId: '', // Will be set by backend with default company
        createdBy: formData.createdBy || user?._id || '',
        isActive: formData.isActive ?? true,
      };

      if (isEditing && selectedDocument?._id) {
        await updateInternalDocument(selectedDocument._id, documentData);
        toast.success('Documento atualizado com sucesso');
      } else {
        await createInternalDocument(documentData);
        toast.success('Documento criado com sucesso');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error saving document:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendToReview = async () => {
    if (!validateForm()) return;
    if (!formData.approval?.approver) {
      toast.error('Selecione um aprovador antes de enviar para revisão');
      return;
    }

    setLoading(true);

    try {
      const documentData: IDocumentInternal = {
        ...formData,
        title: formData.title?.trim() || '',
        code: formData.code?.trim() || '',
        revision: formData.revision || '0',
        type: formData.type || DocumentInternalTypeEnum.PROCEDIMENTO,
        author: formData.author || '',
        content: formData.content?.trim() || '',
        distributionList: formData.distributionList || [],
        approval: {
          ...formData.approval,
          status: DocumentInternalApprovalStatusEnum.EM_REVISAO,
        },
        companyId: '', // Will be set by backend with default company
        createdBy: formData.createdBy || user?._id || '',
        isActive: formData.isActive ?? true,
      } as IDocumentInternal;

      if (isEditing && selectedDocument?._id) {
        await updateInternalDocument(selectedDocument._id, documentData);
        toast.success('Documento enviado para revisão com sucesso');
      } else {
        // First create the document, then send to review
        await createInternalDocument(documentData);
        toast.success('Documento criado e enviado para revisão com sucesso');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error sending document to review:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelReview = async () => {
    if (!selectedDocument?._id) return;

    setLoading(true);

    try {
      const documentData: IDocumentInternal = {
        ...formData,
        approval: {
          ...formData.approval!,
          status: DocumentInternalApprovalStatusEnum.EM_PROGRESSO,
        },
      } as IDocumentInternal;

      await updateInternalDocument(selectedDocument._id, documentData);
      toast.success('Revisão cancelada com sucesso');

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error('Error canceling review:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'view':
        return 'Visualizar Documento Interno';
      case 'edit':
        return 'Editar Documento Interno';
      default:
        return 'Novo Documento Interno';
    }
  };

  const getModalDescription = () => {
    switch (mode) {
      case 'view':
        return 'Visualize as informações do documento interno.';
      case 'edit':
        return 'Edite as informações do documento interno.';
      default:
        return 'Preencha os dados para cadastrar um novo documento interno.';
    }
  };

  if (!open) return null;

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-full h-full max-w-none max-h-none m-0 rounded-none overflow-y-auto"
        style={{ width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none' }}
      >
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
          <DialogDescription>{getModalDescription()}</DialogDescription>
          {isEditing && !isInProgress && !isViewing && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              {isApproved || isObsolete ? (
                <p className="text-sm text-yellow-800">
                  <strong>Documento não pode ser editado:</strong> Apenas documentos com status &quot;Em Progresso&quot;
                  podem ser editados.
                  {formData.approval?.status === DocumentInternalApprovalStatusEnum.EM_REVISAO &&
                    ' Este documento está em revisão.'}
                  {formData.approval?.status === DocumentInternalApprovalStatusEnum.APROVADO &&
                    ' Este documento foi aprovado.'}
                  {formData.approval?.status === DocumentInternalApprovalStatusEnum.REJEITADO &&
                    ' Este documento foi rejeitado.'}
                  {formData.approval?.status === DocumentInternalApprovalStatusEnum.OBSOLETO &&
                    ' Este documento está obsoleto.'}
                </p>
              ) : (
                <p className="text-sm text-yellow-800">
                  <strong>
                    {formData.approval?.status === DocumentInternalApprovalStatusEnum.EM_REVISAO &&
                      ' Este documento está em revisão.'}
                    {formData.approval?.status === DocumentInternalApprovalStatusEnum.REJEITADO &&
                      ' Este documento foi rejeitado.'}
                  </strong>{' '}
                  <br />
                  Clique no botão Editar Documento abaixo para alterar o status do documento para &quot;Em
                  Progresso&quot; e poder editar o documento.
                </p>
              )}

              {(formData.approval?.status === DocumentInternalApprovalStatusEnum.EM_REVISAO || isRejected) && (
                <Button
                  onClick={handleCancelReview}
                  disabled={loading}
                  variant="outline"
                  title="Editar Documento"
                  className="text-red-600 bg-red-50 border-red-600 hover:bg-red-100 hover:text-red-600 cursor-pointer mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    'Editar Documento'
                  )}
                </Button>
              )}
            </div>
          )}
        </DialogHeader>
        <div className="w-full grid gap-4">
          <hr />
          {/* Basic Document Information */}
          <div className="w-full space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Informações do Documento</h3>

            {/* 1. Title - Full Width */}
            <div className="w-full">
              <Label htmlFor="title" className="text-right">
                Título do Documento
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title || ''}
                onChange={handleChange}
                className="w-full mt-1"
                placeholder={!isReadOnly ? 'Ex: Procedimento de Segurança' : ''}
                required={!isReadOnly}
                disabled={isReadOnly}
                readOnly={isReadOnly}
              />
            </div>

            {/* 2. Code and Revision - Same Row */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full">
                <Label htmlFor="code" className="text-right">
                  Código do Documento
                </Label>
                <Input
                  id="code"
                  name="code"
                  value={formData.code || ''}
                  onChange={handleChange}
                  className="w-full mt-1"
                  placeholder={!isReadOnly && !formData.parentId ? 'Ex: DOC-001-2024' : ''}
                  required={!isReadOnly}
                  disabled={isReadOnly || !!formData.parentId}
                  readOnly={isReadOnly || !!formData.parentId}
                />
                {formData.parentId && (
                  <p className="text-xs text-amber-600 mt-1">
                    O código não pode ser editado pois este é uma nova versão de um documento existente.
                  </p>
                )}
              </div>

              <div className="w-full">
                <Label htmlFor="revision" className="text-right">
                  Revisão
                </Label>
                <Input
                  id="revision"
                  name="revision"
                  value={formData.revision || '0'}
                  onChange={handleChange}
                  className="w-full mt-1"
                  placeholder={!isViewing ? 'Ex: 1' : ''}
                  required={!isViewing}
                  disabled
                  readOnly
                />
              </div>
            </div>

            {/* 3. Author and Document Type - Same Row */}
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full">
                <Label htmlFor="author" className="text-right">
                  Autor
                </Label>
                <div className="w-full mt-1">
                  <UserSelect
                    value={typeof formData.author === 'string' ? formData.author : formData.author?._id || ''}
                    onChange={handleAuthorChange}
                    placeholder="Selecione o autor do documento"
                    disabled={isReadOnly}
                    readOnly={isReadOnly}
                  />
                </div>
              </div>

              <div className="w-full">
                <Label htmlFor="type" className="text-right">
                  Tipo de Documento
                </Label>
                <div className="w-full mt-1">
                  <Select value={formData.type} onValueChange={handleTypeChange} disabled={isReadOnly}>
                    <SelectTrigger className="w-full" style={{ height: '40px' }}>
                      <SelectValue placeholder="Selecionar tipo de documento" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(DocumentInternalTypeEnum).map((type) => (
                        <SelectItem key={type} value={type}>
                          {getTypeLabel(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* 4. Document Content - Full Width */}
            <div className="w-full">
              <Label htmlFor="content" className="text-right">
                Conteúdo do Documento
              </Label>
              <div className="w-full mt-1" style={{ maxHeight: '400px', overflow: 'auto' }}>
                <RichTextEditor
                  value={formData.content || ''}
                  onChange={handleContentChange}
                  placeholder={!isReadOnly ? 'Descreva o conteúdo do documento...' : ''}
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                  minHeight="150px"
                />
              </div>
            </div>

            {/* 5. Approver - Full Width */}
            <div className="w-full">
              <Label htmlFor="approval.approver" className="text-right">
                Aprovador
              </Label>
              <div className="w-full mt-1">
                <UserSelect
                  value={typeof formData.approval?.approver === 'string' ? formData.approval.approver : ''}
                  onChange={handleApproverChange}
                  placeholder="Selecione o aprovador"
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
              </div>
            </div>

            {/* 6. Distribution List - Full Width */}
            <div className="w-full">
              <Label htmlFor="distributionList" className="text-right">
                Lista de Distribuição (Usuários)
              </Label>
              <div className="w-full mt-1">
                <UserMultiSelect
                  value={formData.distributionList || []}
                  onChange={handleDistributionChange}
                  placeholder="Selecione os usuários para distribuição"
                  disabled={isReadOnly}
                  readOnly={isReadOnly}
                />
                {!isReadOnly && (
                  <p className="text-xs text-muted-foreground mt-1">Selecione os usuários que receberão o documento.</p>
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
            Fechar
          </Button>

          {isEditing && (formData.approval?.status === DocumentInternalApprovalStatusEnum.EM_REVISAO || isRejected) && (
            <Button
              onClick={handleCancelReview}
              disabled={loading}
              variant="outline"
              title="Editar Documento"
              className="text-red-600 bg-red-50 border-red-600 hover:bg-red-100 hover:text-red-600 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                'Editar Documento'
              )}
            </Button>
          )}

          {/* Send to Review Button - Only shown when in progress and not viewing */}
          {!isViewing && (isInProgress || !isEditing) && (
            <Button
              onClick={handleSendToReview}
              disabled={loading}
              variant="outline"
              className="text-blue-600 border-blue-600 hover:bg-blue-50"
            >
              {loading ? (
                <>
                  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                'Enviar para Revisão'
              )}
            </Button>
          )}

          {/* Save/Create Button - Only shown when not viewing and in progress */}
          {!isViewing && (isInProgress || !isEditing) && (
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
