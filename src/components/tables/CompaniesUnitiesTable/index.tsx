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
  Building2Icon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
  CircleDashedIcon,
  EditIcon,
  EyeIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from 'lucide-react';

import CompanyUnityModal from '@/components/modals/CompanyUnityModal';
import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import Pagination from '@/components/ui/pagination';
import { useCompaniesUnitiesStore } from '@/store/admin/companiesUnitiesStore';
import { ICompanyUnity } from '@/types/CompanyUnity';
import { toast } from 'sonner';

interface CompaniesUnitiesTableProps {
  data: ICompanyUnity[];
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

function CompaniesUnitiesTable({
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
}: CompaniesUnitiesTableProps) {
  const { deleteCompanyUnity } = useCompaniesUnitiesStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedCompanyUnity, setSelectedCompanyUnity] = useState<ICompanyUnity | null>(null);
  const [showCompanyUnityModal, setShowCompanyUnityModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteCompanyUnity = (companyUnity: ICompanyUnity) => {
    setSelectedCompanyUnity(companyUnity);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteCompanyUnity = async () => {
    try {
      if (!selectedCompanyUnity?._id) return;

      await deleteCompanyUnity(selectedCompanyUnity._id);
      setShowConfirmDeleteModal(false);
      setSelectedCompanyUnity(null);
      fetchData();
      toast.success('Unidade de empresa excluída com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir unidade de empresa');
    }
  };

  const handleOpenEditCompanyUnity = (companyUnity: ICompanyUnity) => {
    setSelectedCompanyUnity(companyUnity);
    setModalMode('edit');
    setShowCompanyUnityModal(true);
  };

  const handleViewCompanyUnity = (companyUnity: ICompanyUnity) => {
    setSelectedCompanyUnity(companyUnity);
    setModalMode('view');
    setShowCompanyUnityModal(true);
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

  const formatCNPJ = (cnpj?: string) => {
    if (!cnpj) return 'N/A';
    return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Unidade de Empresa"
        description={
          <p>
            Tem certeza que deseja excluir a unidade de empresa?
            <br />
            <br />
            <span className="font-bold italic">
              {selectedCompanyUnity?.socialName || selectedCompanyUnity?.fantasyName || 'Nome não informado'}
            </span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteCompanyUnity}
      />

      <CompanyUnityModal
        selectedCompanyUnity={selectedCompanyUnity}
        open={showCompanyUnityModal}
        onOpenChange={setShowCompanyUnityModal}
        mode={modalMode}
        onSuccess={() => {
          setShowCompanyUnityModal(false);
          setSelectedCompanyUnity(null);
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
                placeholder="Pesquisar por unidade de empresa, CNPJ..."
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
                  title="Ordenar por razão social"
                  onClick={() => setSort('socialName')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Razão Social
                  {!!setSort && sortField === 'socialName' ? (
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
                  title="Ordenar por nome fantasia"
                  onClick={() => setSort('fantasyName')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Nome Fantasia
                  {!!setSort && sortField === 'fantasyName' ? (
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
                  title="Ordenar por CNPJ"
                  onClick={() => setSort('cnpj')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  CNPJ
                  {!!setSort && sortField === 'cnpj' ? (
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

              <TableHead>
                <Button
                  variant="ghost"
                  title="Ordenar por data de criação"
                  onClick={() => setSort('createdAt')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Data de Criação
                  {!!setSort && sortField === 'createdAt' ? (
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
                <TableCell colSpan={6} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <Building2Icon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhuma unidade de empresa encontrada</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((companyUnity) => (
                <TableRow key={companyUnity._id}>
                  <TableCell className="font-medium">{companyUnity.socialName || 'Nome não informado'}</TableCell>

                  <TableCell>{companyUnity.fantasyName || '-'}</TableCell>

                  <TableCell>{formatCNPJ(companyUnity.cnpj)}</TableCell>

                  <TableCell>
                    <Badge
                      variant={companyUnity.isActive ? 'default' : 'secondary'}
                      className={companyUnity.isActive ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                    >
                      {companyUnity.isActive ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </TableCell>

                  <TableCell className="font-medium">
                    {companyUnity.createdAt ? format(new Date(companyUnity.createdAt), 'dd/MM/yyyy HH:mm') : '-'}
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
                          <DropdownMenuItem
                            onClick={() => handleViewCompanyUnity(companyUnity)}
                            className="cursor-pointer"
                          >
                            <EyeIcon className="h-4 w-4 mr-2" />
                            Visualizar
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleOpenEditCompanyUnity(companyUnity)}
                            className="cursor-pointer"
                          >
                            <EditIcon className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-500 hover:text-red-500 cursor-pointer"
                            onClick={() => handleDeleteCompanyUnity(companyUnity)}
                          >
                            <TrashIcon className="h-4 w-4 text-red-500 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Pagination
        total={total}
        page={page}
        setPage={setPage}
        itemsPerPage={25}
        itemName="Unidade de Empresa"
        itemNamePlural="Unidades de Empresa"
      />
    </div>
  );
}

export default CompaniesUnitiesTable;
