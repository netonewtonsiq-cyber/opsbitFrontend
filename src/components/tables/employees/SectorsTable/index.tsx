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
  BuildingIcon,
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

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import SectorModal from '@/components/modals/employees/SectorModal';
import Pagination from '@/components/ui/pagination';
import { useSectorsStore } from '@/store/employees/sectors.store';
import { ISector } from '@/types/UserIntegrations';
import { toast } from 'sonner';
import ResumeCards from './components/ResumeCards';

interface SectorsTableProps {
  data: ISector[];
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

function SectorsTable({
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
}: SectorsTableProps) {
  const { deleteSector } = useSectorsStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedSector, setSelectedSector] = useState<ISector | null>(null);
  const [showSectorModal, setShowSectorModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteSector = (sector: ISector) => {
    setSelectedSector(sector);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteSector = async () => {
    try {
      if (!selectedSector?._id) return;

      await deleteSector(selectedSector._id);
      setShowConfirmDeleteModal(false);
      setSelectedSector(null);
      fetchData();
      toast.success('Setor excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir setor');
    }
  };

  const handleOpenEditSector = (sector: ISector) => {
    setSelectedSector(sector);
    setModalMode('edit');
    setShowSectorModal(true);
  };

  const handleViewSector = (sector: ISector) => {
    setSelectedSector(sector);
    setModalMode('view');
    setShowSectorModal(true);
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
      return format(new Date(date), 'dd/MM/yyyy HH:mm');
    } catch {
      return 'Data inválida';
    }
  };

  const getStatusBadge = (sector: ISector) => {
    if (!sector.isActive) {
      return { className: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Inativo' };
    }

    return { className: 'bg-green-100 text-green-800 border-green-200', label: 'Ativo' };
  };

  return (
    <div>
      <ResumeCards data={data} loading={loading} />

      <ConfirmDeleteModal
        title="Excluir Setor"
        description={
          <p>
            Tem certeza que deseja excluir o setor?
            <br />
            <br />
            <span className="font-bold italic">{selectedSector?.name || 'Nome não informado'}</span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteSector}
      />

      <SectorModal
        selectedSector={selectedSector}
        open={showSectorModal}
        onOpenChange={setShowSectorModal}
        mode={modalMode}
        onSuccess={() => {
          setShowSectorModal(false);
          setSelectedSector(null);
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
                placeholder="Pesquisar por nome ou descrição..."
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
                  onClick={() => setSort('name')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Nome
                  {!!setSort && sortField === 'name' ? (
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
                <TableCell colSpan={5} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <BuildingIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhum setor encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((sector) => {
                const statusBadge = getStatusBadge(sector);

                return (
                  <TableRow key={sector._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 pl-3">{sector.name || 'Nome não informado'}</div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3 max-w-xs">
                        <span className="text-gray-600 truncate block" title={sector.description}>
                          {sector.description || '-'}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2 pl-3">
                        <span className="text-gray-600">{formatDate(sector.createdAt)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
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
                              <DropdownMenuItem onClick={() => handleViewSector(sector)} className="cursor-pointer">
                                <EyeIcon className="h-4 w-4 mr-2" />
                                Visualizar
                              </DropdownMenuItem>

                              <DropdownMenuItem onClick={() => handleOpenEditSector(sector)} className="cursor-pointer">
                                <EditIcon className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-500 hover:text-red-500 cursor-pointer"
                                onClick={() => handleDeleteSector(sector)}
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
        itemName="Setor"
        itemNamePlural="Setores"
      />
    </div>
  );
}

export default SectorsTable;
