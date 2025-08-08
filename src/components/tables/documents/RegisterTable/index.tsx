'use client';

import { format } from 'date-fns';
import { useState } from 'react';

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
  ArchiveIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  CircleDashedIcon,
  EditIcon,
  EyeIcon,
  FileIcon,
  FileTextIcon,
  MoreVerticalIcon,
  SearchIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from 'lucide-react';

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import DocumentRegisterModal from '@/components/modals/documents/RegisterModal';
import Pagination from '@/components/ui/pagination';
import { useRegistersStore } from '@/store/documents/registersStore';
import { DocumentRegisterArrangementFormEnum, IDocumentRegister } from '@/types/DocumentRegister';
import { toast } from 'sonner';

interface RegistersTableProps {
  data: IDocumentRegister[];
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

function DocumentsRegisterTable({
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
}: RegistersTableProps) {
  const { deleteRegister, archiveRegister } = useRegistersStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [showConfirmArchiveModal, setShowConfirmArchiveModal] = useState(false);
  const [selectedRegister, setSelectedRegister] = useState<IDocumentRegister | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteRegister = (register: IDocumentRegister) => {
    setSelectedRegister(register);
    setShowConfirmDeleteModal(true);
  };

  const handleArchiveRegisterClick = (register: IDocumentRegister) => {
    setSelectedRegister(register);
    setShowConfirmArchiveModal(true);
  };

  const handleConfirmArchiveRegister = async () => {
    try {
      if (!selectedRegister?._id) return;

      await archiveRegister(selectedRegister._id);
      setShowConfirmArchiveModal(false);
      setSelectedRegister(null);
      fetchData();
      toast.success('Registro inativado com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao inativar registro');
    }
  };

  const handleConfirmDeleteRegister = async () => {
    try {
      if (!selectedRegister?._id) return;

      await deleteRegister(selectedRegister._id);
      setShowConfirmDeleteModal(false);
      setSelectedRegister(null);
      fetchData();
      toast.success('Registro excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir registro');
    }
  };

  const handleOpenEditRegister = (register: IDocumentRegister) => {
    setSelectedRegister(register);
    setModalMode('edit');
    setShowRegisterModal(true);
  };

  const handleViewRegister = (register: IDocumentRegister) => {
    setSelectedRegister(register);
    setModalMode('view');
    setShowRegisterModal(true);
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

  const formatDate = (date?: Date | string) => {
    if (!date) return 'N/A';
    try {
      return format(new Date(date), 'dd/MM/yyyy');
    } catch {
      return 'Data inválida';
    }
  };

  const getArrangementFormLabel = (form?: DocumentRegisterArrangementFormEnum) => {
    switch (form) {
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO:
        return 'Arquivo Físico';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL:
        return 'Arquivo Digital';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO_E_DIGITAL:
        return 'Físico e Digital';
      case DocumentRegisterArrangementFormEnum.ARMAZENAMENTO_EM_NUVEM:
        return 'Nuvem';
      default:
        return form || '-';
    }
  };

  const getArrangementFormBadgeColor = (form?: DocumentRegisterArrangementFormEnum) => {
    switch (form) {
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_DIGITAL:
        return 'bg-green-100 text-green-800 border-green-200';
      case DocumentRegisterArrangementFormEnum.ARQUIVO_FISICO_E_DIGITAL:
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case DocumentRegisterArrangementFormEnum.ARMAZENAMENTO_EM_NUVEM:
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBadge = (register: IDocumentRegister) => {
    if (register.isArchived) {
      return { className: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Inativo' };
    }

    if (!register.isActive) {
      return { className: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Inativo' };
    }

    return { className: 'bg-green-100 text-green-800 border-green-200', label: 'Ativo' };
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Registro"
        description={
          <p>
            Tem certeza que deseja excluir o registro?
            <br />
            <br />
            <span className="font-bold italic">{selectedRegister?.title || 'Título não informado'}</span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteRegister}
      />

      <ConfirmDeleteModal
        title="Inativar Registro"
        description={
          <p>
            Tem certeza que deseja inativar o registro?
            <br />
            <br />
            <span className="font-bold italic">{selectedRegister?.title || 'Título não informado'}</span>
          </p>
        }
        show={showConfirmArchiveModal}
        onClose={() => setShowConfirmArchiveModal(false)}
        onConfirm={handleConfirmArchiveRegister}
      />

      <DocumentRegisterModal
        selectedRegister={selectedRegister}
        open={showRegisterModal}
        onOpenChange={setShowRegisterModal}
        mode={modalMode}
        onSuccess={() => {
          setShowRegisterModal(false);
          setSelectedRegister(null);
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
                placeholder="Pesquisar por título, código identificador, tags..."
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
          <TableHeader className="p-0 m-0">
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por título"
                  onClick={() => setSort('title')}
                  className="p-0 m-0 text-left"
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
                  title="Ordenar por código identificador"
                  onClick={() => setSort('identifierCode')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Código
                  {!!setSort && sortField === 'identifierCode' ? (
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
                  title="Ordenar por forma de disposição"
                  onClick={() => setSort('arrangementForm')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Disposição
                  {!!setSort && sortField === 'arrangementForm' ? (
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
                  title="Ordenar por data de criação"
                  onClick={() => setSort('creationDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Criação
                  {!!setSort && sortField === 'creationDate' ? (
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
                  title="Ordenar por prazo de retenção"
                  onClick={() => setSort('retentionPeriod')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Retenção
                  {!!setSort && sortField === 'retentionPeriod' ? (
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
                  title="Ordenar por status"
                  onClick={() => setSort('isArchived')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
                  {!!setSort && sortField === 'isArchived' ? (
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

              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <FileIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhum registro encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((register) => {
                const statusBadge = getStatusBadge(register);

                return (
                  <TableRow key={register._id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">{register.title || 'Título não informado'}</div>
                        {register.tags && register.tags.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap">
                            {register.tags.slice(0, 3).map((tag, index) => (
                              <div
                                key={index}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                              >
                                <TagIcon className="h-2.5 w-2.5" />
                                <span>{tag}</span>
                              </div>
                            ))}
                            {register.tags.length > 3 && (
                              <span className="text-xs text-gray-500">+{register.tags.length - 3}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="font-medium">{register.identifierCode || '-'}</TableCell>

                    <TableCell>
                      <Badge className={getArrangementFormBadgeColor(register.arrangementForm)}>
                        {getArrangementFormLabel(register.arrangementForm)}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">{formatDate(register.creationDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="text-gray-600">{register.retentionPeriod || 0} anos</span>
                    </TableCell>

                    <TableCell>
                      <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                    </TableCell>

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
                            <DropdownMenuItem onClick={() => handleViewRegister(register)} className="cursor-pointer">
                              <EyeIcon className="h-4 w-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleOpenEditRegister(register)}
                              className="cursor-pointer"
                            >
                              <EditIcon className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>

                            {register.file && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => window.open(register.file, '_blank')}
                              >
                                <FileTextIcon className="h-4 w-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            {!register.isArchived && (
                              <DropdownMenuItem
                                className="text-orange-600 hover:text-orange-600 cursor-pointer"
                                onClick={() => handleArchiveRegisterClick(register)}
                              >
                                <ArchiveIcon className="h-4 w-4 text-orange-600 mr-2" />
                                Inativar
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuItem
                              className="text-red-500 hover:text-red-500 cursor-pointer"
                              onClick={() => handleDeleteRegister(register)}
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
        itemName="Registro"
        itemNamePlural="Registros"
      />
    </div>
  );
}

export default DocumentsRegisterTable;
