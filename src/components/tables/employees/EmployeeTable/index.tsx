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
import EmployeeModal from '@/components/modals/employees/EmployeeModal';
import Pagination from '@/components/ui/pagination';
import { useEmployeesStore } from '@/store/employees/employees.store';
import { EmployeeStatusEnum, IEmployee } from '@/types/Employee';
import { toast } from 'sonner';

interface EmployeeTableProps {
  data: IEmployee[];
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

function EmployeeTable({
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
}: EmployeeTableProps) {
  const { deleteEmployee } = useEmployeesStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<IEmployee | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteEmployee = (employee: IEmployee) => {
    setSelectedEmployee(employee);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteEmployee = async () => {
    try {
      if (!selectedEmployee?._id) return;

      await deleteEmployee(selectedEmployee._id);
      setShowConfirmDeleteModal(false);
      setSelectedEmployee(null);
      fetchData();
      toast.success('Colaborador excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir colaborador');
    }
  };

  const handleOpenEditEmployee = (employee: IEmployee) => {
    setSelectedEmployee(employee);
    setModalMode('edit');
    setShowEmployeeModal(true);
  };

  const handleViewEmployee = (employee: IEmployee) => {
    setSelectedEmployee(employee);
    setModalMode('view');
    setShowEmployeeModal(true);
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

  const formatCPF = (cpf?: string) => {
    if (!cpf) return 'N/A';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const getStatusBadgeColor = (status?: string) => {
    switch (status) {
      case EmployeeStatusEnum.ATIVO:
        return 'bg-green-100 text-green-800 border-green-200';
      case EmployeeStatusEnum.FERIAS:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case EmployeeStatusEnum.AFASTADO:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case EmployeeStatusEnum.DEMITIDO:
        return 'bg-red-100 text-red-800 border-red-200';
      case EmployeeStatusEnum.INATIVO:
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case EmployeeStatusEnum.ATIVO:
        return 'Ativo';
      case EmployeeStatusEnum.FERIAS:
        return 'Férias';
      case EmployeeStatusEnum.AFASTADO:
        return 'Afastado';
      case EmployeeStatusEnum.DEMITIDO:
        return 'Demitido';
      case EmployeeStatusEnum.INATIVO:
        return 'Inativo';
      default:
        return 'N/A';
    }
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Colaborador"
        description={
          <p>
            Tem certeza que deseja excluir o colaborador?
            <br />
            <br />
            <span className="font-bold italic">{selectedEmployee?.personalData?.name || 'Nome não informado'}</span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteEmployee}
      />

      <EmployeeModal
        selectedEmployee={selectedEmployee}
        open={showEmployeeModal}
        onOpenChange={setShowEmployeeModal}
        mode={modalMode}
        onSuccess={() => {
          setShowEmployeeModal(false);
          setSelectedEmployee(null);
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
                placeholder="Pesquisar por nome, CPF, e-mail..."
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
                  title="Ordenar por nome"
                  onClick={() => setSort('personalData.name')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Nome
                  {!!setSort && sortField === 'personalData.name' ? (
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
                  title="Ordenar por CPF"
                  onClick={() => setSort('personalData.cpf')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  CPF
                  {!!setSort && sortField === 'personalData.cpf' ? (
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
                  title="Ordenar por setor"
                  onClick={() => setSort('employeeData.sectorId')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Setor
                  {!!setSort && sortField === 'employeeData.sectorId' ? (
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
                  title="Ordenar por função"
                  onClick={() => setSort('employeeData.functionId')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Função
                  {!!setSort && sortField === 'employeeData.functionId' ? (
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
                  title="Ordenar por e-mail"
                  onClick={() => setSort('personalData.email')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  E-mail
                  {!!setSort && sortField === 'personalData.email' ? (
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
                  title="Ordenar por data de admissão"
                  onClick={() => setSort('employeeData.admissionDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Admissão
                  {!!setSort && sortField === 'employeeData.admissionDate' ? (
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
                  onClick={() => setSort('employeeData.status')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
                  {!!setSort && sortField === 'employeeData.status' ? (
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
                    <p className="text-gray-500">Nenhum colaborador encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((employee) => {
                return (
                  <TableRow key={employee._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 pl-3">
                        {employee.personalData?.name || 'Nome não informado'}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{formatCPF(employee.personalData?.cpf)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">
                          {/* TODO: Display sector name instead of ID */}
                          {employee.employeeData?.sectorId?.name || 'N/A'}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">
                          {/* TODO: Display function name instead of ID */}
                          {employee.employeeData?.functionId?.name || 'N/A'}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">
                          {employee.personalData?.email || employee.employeeData?.corporateEmail || 'N/A'}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2 pl-3">
                        <span className="text-gray-600">{formatDate(employee.employeeData?.admissionDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <Badge className={getStatusBadgeColor(employee.employeeData?.status)}>
                          {getStatusLabel(employee.employeeData?.status)}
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
                              <DropdownMenuItem onClick={() => handleViewEmployee(employee)} className="cursor-pointer">
                                <EyeIcon className="h-4 w-4 mr-2" />
                                Visualizar
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => handleOpenEditEmployee(employee)}
                                className="cursor-pointer"
                              >
                                <EditIcon className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-500 hover:text-red-500 cursor-pointer"
                                onClick={() => handleDeleteEmployee(employee)}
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
        itemName="Colaborador"
        itemNamePlural="Colaboradores"
      />
    </div>
  );
}

export default EmployeeTable;
