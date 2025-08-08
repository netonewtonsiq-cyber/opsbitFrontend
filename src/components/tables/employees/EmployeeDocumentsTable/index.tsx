'use client';

import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';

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
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  CircleDashedIcon,
  EditIcon,
  EyeIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrashIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import EmployeeDocumentsModal from '@/components/modals/employees/EmployeeDocumentsModal';
import Pagination from '@/components/ui/pagination';
import { useEmployeeDocumentsStore } from '@/store/employees/employeeDocuments.store';
import { useEmployeesStore } from '@/store/employees/employees.store';
import { IEmployeeDocument } from '@/types/EmployeeDocument';
import { toast } from 'sonner';

interface EmployeeDocumentsTableProps {
  data: IEmployeeDocument[];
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

function EmployeeDocumentsTable({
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
}: EmployeeDocumentsTableProps) {
  const { deleteEmployeeDocument } = useEmployeeDocumentsStore();
  const { employees, fetchEmployees } = useEmployeesStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<IEmployeeDocument | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  // Get employee name for display
  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find((emp) => emp._id === employeeId);
    return employee?.personalData?.name || 'Colaborador não encontrado';
  };

  // Fetch employees when component mounts
  useEffect(() => {
    fetchEmployees().catch(console.error);
  }, [fetchEmployees]);

  const handleDeleteDocument = (document: IEmployeeDocument) => {
    setSelectedDocument(document);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteDocument = async () => {
    try {
      if (!selectedDocument?._id) return;

      await deleteEmployeeDocument(selectedDocument._id);
      setShowConfirmDeleteModal(false);
      setSelectedDocument(null);
      fetchData();
      toast.success('Documento excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir documento');
    }
  };

  const handleEditDocument = (document: IEmployeeDocument) => {
    setSelectedDocument(document);
    setModalMode('edit');
    setShowDocumentModal(true);
  };

  const handleViewDocument = (document: IEmployeeDocument) => {
    setSelectedDocument(document);
    setModalMode('view');
    setShowDocumentModal(true);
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

  const getStatusBadgeColor = (isActive?: boolean) => {
    return isActive ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusLabel = (isActive?: boolean) => {
    return isActive ? 'Ativo' : 'Inativo';
  };

  const getExpirationBadgeColor = (expirationDate?: Date | string) => {
    if (!expirationDate) return 'bg-gray-100 text-gray-800 border-gray-200';

    const expDate = new Date(expirationDate);
    const today = new Date();
    const daysUntilExpiration = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiration < 0) {
      return 'bg-red-100 text-red-800 border-red-200'; // Expired
    } else if (daysUntilExpiration <= 30) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'; // Expiring soon
    } else {
      return 'bg-green-100 text-green-800 border-green-200'; // Valid
    }
  };

  const getExpirationLabel = (expirationDate?: Date | string) => {
    if (!expirationDate) return 'Sem validade';

    const expDate = new Date(expirationDate);
    const today = new Date();
    const daysUntilExpiration = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiration < 0) {
      return 'Vencido';
    } else if (daysUntilExpiration <= 30) {
      return 'Vence em breve';
    } else {
      return 'Vigente';
    }
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Documento"
        description={
          <p>
            Tem certeza que deseja excluir este documento?
            <br />
            <br />
            <span className="font-bold italic">
              {selectedDocument?.type} - {selectedDocument?.number || 'Número não informado'}
            </span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteDocument}
      />

      <EmployeeDocumentsModal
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
                placeholder="Pesquisar por tipo, número, colaborador..."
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
                  title="Ordenar por colaborador"
                  onClick={() => setSort('employeeId')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Colaborador
                  {!!setSort && sortField === 'employeeId' ? (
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
                  title="Ordenar por descrição"
                  onClick={() => setSort('description')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Descrição
                  {!!setSort && sortField === 'description' ? (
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
                  title="Ordenar por número"
                  onClick={() => setSort('number')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Número
                  {!!setSort && sortField === 'number' ? (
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
                  title="Ordenar por data de emissão"
                  onClick={() => setSort('issueDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Emissão
                  {!!setSort && sortField === 'issueDate' ? (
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
                  title="Ordenar por data de validade"
                  onClick={() => setSort('expirationDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Validade
                  {!!setSort && sortField === 'expirationDate' ? (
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
              </TableHead>

              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <UserIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhum documento encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((document) => {
                return (
                  <TableRow key={document._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 pl-3">{getEmployeeName(document.employeeId)}</div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{document.type || 'N/A'}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{document.description || 'N/A'}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{document.number || 'N/A'}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{formatDate(document.issueDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2 pl-3">
                        <span className="text-gray-600">{formatDate(document.expirationDate)}</span>
                        <Badge className={getExpirationBadgeColor(document.expirationDate)}>
                          {getExpirationLabel(document.expirationDate)}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <Badge className={getStatusBadgeColor(document.isActive)}>
                          {getStatusLabel(document.isActive)}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="pr-3">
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

                              <DropdownMenuItem onClick={() => handleEditDocument(document)} className="cursor-pointer">
                                <EditIcon className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>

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
                      </div>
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

export default EmployeeDocumentsTable;
