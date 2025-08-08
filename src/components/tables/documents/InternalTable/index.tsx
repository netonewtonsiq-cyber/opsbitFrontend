'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import {
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  CircleDashedIcon,
  CopyIcon,
  EditIcon,
  EyeIcon,
  FileIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrashIcon,
  XCircleIcon,
  XIcon,
} from 'lucide-react';

import UsersAPI from '@/api/admin/Users';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import ApprovalModal from '@/components/modals/documents/ApprovalModal';
import DocumentInternalModal from '@/components/modals/documents/InternalModal';
import Pagination from '@/components/ui/pagination';
import { useInternalDocumentsStore } from '@/store/documents/internalsStore';
import { useUserStore } from '@/store/userStore';
import {
  DocumentInternalApprovalStatusEnum,
  DocumentInternalTypeEnum,
  IDocumentInternal,
} from '@/types/DocumentInternal';
import { IUser, UserTypesEnum } from '@/types/User';
import { toast } from 'sonner';

// Custom hook to resolve user names from user IDs
function useUserResolver(userIds: string[]) {
  const [users, setUsers] = useState<Map<string, IUser>>(new Map());
  const [isLoading, setIsLoading] = useState(false);

  const fetchUsers = useCallback(async (ids: string[]) => {
    if (ids.length === 0) return;

    setIsLoading(true);
    try {
      // Remove duplicates and empty IDs
      const uniqueIds = [...new Set(ids.filter((id) => id && id.trim()))];

      if (uniqueIds.length === 0) return;

      const response = await UsersAPI.get({
        ids: uniqueIds.join(','),
        limit: uniqueIds.length,
      });

      const fetchedUsers = response.data.data || [];

      setUsers((prev) => {
        const newUsersMap = new Map(prev);
        fetchedUsers.forEach((user: IUser) => {
          if (user._id) {
            newUsersMap.set(user._id, user);
          }
        });
        return newUsersMap;
      });
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const idsToFetch = userIds.filter((id) => id && !users.has(id));
    if (idsToFetch.length > 0) {
      fetchUsers(idsToFetch);
    }
  }, [userIds, users, fetchUsers]);

  const getUserName = useCallback(
    (userId: string) => {
      if (!userId) return '-';
      const user = users.get(userId);
      return user?.name || 'Usuário não encontrado';
    },
    [users],
  );

  return { getUserName, isLoading };
}

interface InternalDocumentsTableProps {
  data: IDocumentInternal[];
  total: number;
  page: number;
  setPage: (page: number) => void;
  search?: string | null;
  setSearch: (search: string) => void;
  sortField?: string | null;
  setSort?: (sortField: string) => void;
  sortDirection?: string | null;
  loading: boolean;
  fetchData: () => void;
}

function DocumentsInternalTable({
  data = [],
  total = 0,
  page = 1,
  setPage,
  search = '',
  setSearch,
  sortField = '',
  setSort = () => {},
  sortDirection = '',
  loading = false,
  fetchData = () => {},
}: InternalDocumentsTableProps) {
  const { deleteInternalDocument, newVersionInternalDocument } = useInternalDocumentsStore();
  const { user } = useUserStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<IDocumentInternal | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject' | null>(null);
  const [isCreatingNewVersion, setIsCreatingNewVersion] = useState(false);

  // Extract all user IDs from documents to resolve names
  const userIds = useMemo(() => {
    const ids: string[] = [];
    data.forEach((doc) => {
      if (typeof doc.author === 'string' && doc.author) ids.push(doc.author);
      if (doc.approval?.approver && typeof doc.approval.approver === 'string') {
        ids.push(doc.approval.approver);
      }
    });
    return ids;
  }, [data]);

  const { getUserName } = useUserResolver(userIds);

  const handleDeleteDocument = (document: IDocumentInternal) => {
    setSelectedDocument(document);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteDocument = async () => {
    try {
      if (!selectedDocument?._id) return;

      await deleteInternalDocument(selectedDocument._id);
      setShowConfirmDeleteModal(false);
      setSelectedDocument(null);
      fetchData();
      toast.success('Documento excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir documento');
    }
  };

  const handleOpenEditDocument = (document: IDocumentInternal) => {
    setSelectedDocument(document);
    setModalMode('edit');
    setShowDocumentModal(true);
  };

  const handleViewDocument = (document: IDocumentInternal) => {
    setSelectedDocument(document);
    setModalMode('view');
    setShowDocumentModal(true);
  };

  const handleApproveDocument = (document: IDocumentInternal) => {
    setSelectedDocument(document);
    setApprovalAction('approve');
    setShowApprovalModal(true);
  };

  const handleRejectDocument = (document: IDocumentInternal) => {
    setSelectedDocument(document);
    setApprovalAction('reject');
    setShowApprovalModal(true);
  };

  const handleNewVersionDocument = async (document: IDocumentInternal) => {
    if (!document._id) return;

    setIsCreatingNewVersion(true);
    try {
      // Call the API to create a new version
      const newVersionData = await newVersionInternalDocument(document._id);

      // Set the new version as selected document and open in edit mode
      setSelectedDocument(newVersionData);
      setModalMode('edit');
      setShowDocumentModal(true);

      toast.success('Nova versão criada com sucesso!');
    } catch (error) {
      console.error('Error creating new version:', error);
      toast.error('Erro ao criar nova versão do documento');
    } finally {
      setIsCreatingNewVersion(false);
    }
  };

  const handleSearch = () => {
    setSearch(searchInput || '');
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleClearSearch = () => {
    setSearch('');
    setSearchInput('');
  };

  const getTypeLabel = (type?: DocumentInternalTypeEnum) => {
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
        return type || '-';
    }
  };

  const getTypeBadgeColor = (type?: DocumentInternalTypeEnum) => {
    switch (type) {
      case DocumentInternalTypeEnum.POLITICA:
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case DocumentInternalTypeEnum.PROCEDIMENTO:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case DocumentInternalTypeEnum.INSTRUCAO_DE_TRABALHO:
        return 'bg-green-100 text-green-800 border-green-200';
      case DocumentInternalTypeEnum.OUTRO:
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getApprovalStatusLabel = (status?: DocumentInternalApprovalStatusEnum) => {
    switch (status) {
      case DocumentInternalApprovalStatusEnum.APROVADO:
        return 'Aprovado';
      case DocumentInternalApprovalStatusEnum.REJEITADO:
        return 'Rejeitado';
      case DocumentInternalApprovalStatusEnum.EM_REVISAO:
        return 'Em Revisão';
      case DocumentInternalApprovalStatusEnum.EM_PROGRESSO:
        return 'Em Progresso';
      case DocumentInternalApprovalStatusEnum.OBSOLETO:
        return 'Obsoleto';
      default:
        return status || '-';
    }
  };

  const getApprovalStatusBadgeColor = (status?: DocumentInternalApprovalStatusEnum) => {
    switch (status) {
      case DocumentInternalApprovalStatusEnum.APROVADO:
        return 'bg-green-100 text-green-800 border-green-200';
      case DocumentInternalApprovalStatusEnum.REJEITADO:
        return 'bg-red-100 text-red-800 border-red-200';
      case DocumentInternalApprovalStatusEnum.EM_REVISAO:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case DocumentInternalApprovalStatusEnum.EM_PROGRESSO:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case DocumentInternalApprovalStatusEnum.OBSOLETO:
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Documento"
        description={
          <p>
            Tem certeza que deseja excluir o documento?
            <br />
            <br />
            <span className="font-bold italic">{selectedDocument?.title || 'Título não informado'}</span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteDocument}
      />

      <ApprovalModal
        open={showApprovalModal}
        onOpenChange={setShowApprovalModal}
        document={selectedDocument}
        action={approvalAction}
        onSuccess={() => {
          setShowApprovalModal(false);
          setSelectedDocument(null);
          setApprovalAction(null);
          fetchData();
        }}
      />

      <DocumentInternalModal
        selectedDocument={selectedDocument}
        open={showDocumentModal}
        onOpenChange={setShowDocumentModal}
        mode={modalMode}
        onSuccess={() => {
          setShowDocumentModal(false);
          setSelectedDocument(null);
          fetchData();
        }}
      />

      {/* Search Section */}
      <div className="flex flex-col gap-4 mb-4">
        <Card className="p-4 shadow-sm rounded-md">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                id="search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Pesquisar por título, código, autor, conteúdo..."
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={handleSearch} className="whitespace-nowrap">
                <SearchIcon className="h-4 w-4 mr-2" />
                Pesquisar
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {search && (
        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm text-gray-600">Filtro ativo:</span>
          <Badge
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-full shadow-sm transition-all duration-200 cursor-pointer hover:shadow-md"
            title="Clique para remover o filtro"
            onClick={handleClearSearch}
          >
            <SearchIcon className="h-3.5 w-3.5" />
            <span className="font-medium">{search}</span>
            <div className="h-4 w-px bg-white/30 mx-1"></div>
            <XIcon className="h-3.5 w-3.5 hover:scale-110 transition-transform" />
          </Badge>
        </div>
      )}

      <div className="flex justify-center items-center h-full mt-2">
        {loading && (
          <p className="flex items-center gap-2 text-muted-foreground text-sm">
            <CircleDashedIcon className="h-4 w-4 animate-spin" /> Carregando...
          </p>
        )}
      </div>

      <Card className="mt-2 py-2 px-2 shadow-sm rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por código"
                  onClick={() => setSort('code')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Código
                  {!!setSort && sortField === 'code' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por título"
                  onClick={() => setSort('title')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Título
                  {!!setSort && sortField === 'title' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por tipo"
                  onClick={() => setSort('type')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Tipo
                  {!!setSort && sortField === 'type' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por autor"
                  onClick={() => setSort('author')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Autor
                  {!!setSort && sortField === 'author' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por aprovador"
                  onClick={() => setSort('approval.approver')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Aprovador
                  {!!setSort && sortField === 'approval.approver' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por status de aprovação"
                  onClick={() => setSort('approval.status')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
                  {!!setSort && sortField === 'approval.status' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead>

              {/* <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por status"
                  onClick={() => setSort('isActive')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
                  {!!setSort && sortField === 'isActive' ? (
                    sortDirection === 'asc' ? (
                      <ChevronUpIcon className="h-4 w-4" />
                    ) : (
                      <ChevronDownIcon className="h-4 w-4" />
                    )
                  ) : (
                    <ChevronsUpDownIcon className="h-4 w-4" />
                  )}
                </Button>
              </TableHead> */}

              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <FileIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhum documento encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((document) => {
                return (
                  <TableRow key={document._id}>
                    <TableCell className="font-medium">{document.code || '-'}</TableCell>

                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">{document.title || 'Título não informado'}</div>
                        <div className="text-xs text-gray-500">Rev. {document.revision || '1.0'}</div>
                        {document.distributionList && document.distributionList.length > 0 && (
                          <div className="text-xs text-gray-500">
                            {document.distributionList.length} destinatário
                            {document.distributionList.length !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge className={getTypeBadgeColor(document.type)}>{getTypeLabel(document.type)}</Badge>
                    </TableCell>

                    <TableCell>
                      <span className="text-gray-600">
                        {typeof document.author === 'string'
                          ? getUserName(document.author)
                          : document.author?.name || '-'}
                      </span>
                      <br />
                      <span className="text-gray-600">
                        {typeof document.author === 'string' ? document.author : document.author?.email || '-'}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span className="text-gray-600">
                        {typeof document.approval?.approver === 'string'
                          ? getUserName(document.approval.approver) || '-'
                          : document.approval?.approver?.name || '-'}
                      </span>
                      <br />
                      <span className="text-xs text-gray-500">
                        {typeof document.approval?.approver === 'string'
                          ? document.approval.approver
                          : document.approval?.approver?.email || '-'}
                      </span>
                    </TableCell>

                    <TableCell>
                      <Badge className={getApprovalStatusBadgeColor(document.approval?.status)}>
                        {getApprovalStatusLabel(document.approval?.status)}
                      </Badge>
                    </TableCell>

                    {/* <TableCell>
                      <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                    </TableCell> */}

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" title="Menu">
                            <MoreVerticalIcon className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[200px] mr-5">
                          <DropdownMenuLabel>Opções</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuGroup>
                            <DropdownMenuItem onClick={() => handleViewDocument(document)} className="cursor-pointer">
                              <EyeIcon className="h-4 w-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleOpenEditDocument(document)}
                              className="cursor-pointer"
                            >
                              <EditIcon className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>

                            {/* Show approve/reject buttons if document is in review */}
                            {document.approval?.status === DocumentInternalApprovalStatusEnum.EM_REVISAO && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleApproveDocument(document)}
                                  className="cursor-pointer text-green-600"
                                >
                                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                                  Aprovar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleRejectDocument(document)}
                                  className="cursor-pointer text-red-600"
                                >
                                  <XCircleIcon className="h-4 w-4 mr-2" />
                                  Rejeitar
                                </DropdownMenuItem>
                              </>
                            )}

                            {document.approval?.status === DocumentInternalApprovalStatusEnum.APROVADO &&
                              ((typeof document.author === 'string'
                                ? document.author === user?._id
                                : document.author?._id === user?._id) ||
                                user?.type === UserTypesEnum.ADMIN ||
                                user?.type === UserTypesEnum.COMPANY_ADMIN) && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => handleNewVersionDocument(document)}
                                    className="cursor-pointer text-blue-600"
                                    disabled={isCreatingNewVersion}
                                  >
                                    {isCreatingNewVersion ? (
                                      <>
                                        <CircleDashedIcon className="h-4 w-4 mr-2 animate-spin" />
                                        Criando...
                                      </>
                                    ) : (
                                      <>
                                        <CopyIcon className="h-4 w-4 mr-2" />
                                        Nova Versão
                                      </>
                                    )}
                                  </DropdownMenuItem>
                                </>
                              )}

                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-500 hover:text-red-500 cursor-pointer"
                              onClick={() => handleDeleteDocument(document)}
                            >
                              <TrashIcon className="h-4 w-4 text-red-500 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <Pagination
        total={total}
        page={page}
        setPage={setPage}
        itemsPerPage={25}
        itemName="Documento"
        itemNamePlural="Documentos"
      />
    </div>
  );
}

export default DocumentsInternalTable;
