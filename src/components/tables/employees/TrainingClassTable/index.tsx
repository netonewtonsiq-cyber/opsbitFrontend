'use client';

import { format } from 'date-fns';
import React, { useState } from 'react';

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
  GraduationCapIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from 'lucide-react';

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import TrainingClassModal from '@/components/modals/employees/TrainingClassModal';
import Pagination from '@/components/ui/pagination';
import { useTrainingClassStore } from '@/store/employees/trainingClass.store';
import { ITrainingClass, TrainingClassStatusEnum } from '@/types/IntegrationTypes';
import { toast } from 'sonner';

interface TrainingClassTableProps {
  data: ITrainingClass[];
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

function TrainingClassTable({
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
}: TrainingClassTableProps) {
  const { deleteTrainingClass } = useTrainingClassStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedTrainingClass, setSelectedTrainingClass] = useState<ITrainingClass | null>(null);
  const [showTrainingClassModal, setShowTrainingClassModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteTrainingClass = (trainingClass: ITrainingClass) => {
    setSelectedTrainingClass(trainingClass);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteTrainingClass = async () => {
    try {
      if (!selectedTrainingClass?._id) return;

      await deleteTrainingClass(selectedTrainingClass._id);
      setShowConfirmDeleteModal(false);
      setSelectedTrainingClass(null);
      fetchData();
      toast.success('Turma de treinamento excluída com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir turma de treinamento');
    }
  };

  const handleEditTrainingClass = (trainingClass: ITrainingClass) => {
    setSelectedTrainingClass(trainingClass);
    setModalMode('edit');
    setShowTrainingClassModal(true);
  };

  const handleViewTrainingClass = (trainingClass: ITrainingClass) => {
    setSelectedTrainingClass(trainingClass);
    setModalMode('view');
    setShowTrainingClassModal(true);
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

  const getStatusBadgeColor = (status?: string) => {
    switch (status) {
      case TrainingClassStatusEnum.AGENDADO:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case TrainingClassStatusEnum.EM_ANDAMENTO:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case TrainingClassStatusEnum.CONCLUIDO:
        return 'bg-green-100 text-green-800 border-green-200';
      case TrainingClassStatusEnum.CANCELADO:
        return 'bg-red-100 text-red-800 border-red-200';
      case TrainingClassStatusEnum.ADIADO:
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case TrainingClassStatusEnum.AGENDADO:
        return 'Agendado';
      case TrainingClassStatusEnum.EM_ANDAMENTO:
        return 'Em Andamento';
      case TrainingClassStatusEnum.CONCLUIDO:
        return 'Concluído';
      case TrainingClassStatusEnum.CANCELADO:
        return 'Cancelado';
      case TrainingClassStatusEnum.ADIADO:
        return 'Adiado';
      default:
        return 'Indefinido';
    }
  };

  const getActiveBadgeColor = (isActive?: boolean) => {
    return isActive ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getActiveLabel = (isActive?: boolean) => {
    return isActive ? 'Ativo' : 'Inativo';
  };

  const getParticipantsStatus = (current?: number, max?: number) => {
    if (!max || max === 0) return 'Sem limite';
    if (!current) return `0/${max}`;

    const percentage = (current / max) * 100;
    if (percentage >= 100) return 'Lotado';
    if (percentage >= 80) return 'Quase lotado';
    return `${current}/${max}`;
  };

  const getParticipantsBadgeColor = (current?: number, max?: number) => {
    if (!max || max === 0) return 'bg-gray-100 text-gray-800 border-gray-200';
    if (!current) return 'bg-blue-100 text-blue-800 border-blue-200';

    const percentage = (current / max) * 100;
    if (percentage >= 100) return 'bg-red-100 text-red-800 border-red-200';
    if (percentage >= 80) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Turma de Treinamento"
        description={
          <p>
            Tem certeza que deseja excluir esta turma de treinamento?
            <br />
            <br />
            <span className="font-bold italic">
              {selectedTrainingClass?.name} - {selectedTrainingClass?.instructor || 'Instrutor não informado'}
            </span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteTrainingClass}
      />

      <TrainingClassModal
        selectedTrainingClass={selectedTrainingClass}
        open={showTrainingClassModal}
        onOpenChange={setShowTrainingClassModal}
        mode={modalMode}
        onSuccess={() => {
          setShowTrainingClassModal(false);
          setSelectedTrainingClass(null);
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
                placeholder="Pesquisar por nome, tipo, instrutor..."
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
                  Nome da Turma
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
                  title="Ordenar por instrutor"
                  onClick={() => setSort('instructor')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Instrutor
                  {!!setSort && sortField === 'instructor' ? (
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
                  title="Ordenar por data de início"
                  onClick={() => setSort('startDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Data de Início
                  {!!setSort && sortField === 'startDate' ? (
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
                  title="Ordenar por data de fim"
                  onClick={() => setSort('endDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Data de Fim
                  {!!setSort && sortField === 'endDate' ? (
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
                  title="Ordenar por participantes"
                  onClick={() => setSort('currentParticipants')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Participantes
                  {!!setSort && sortField === 'currentParticipants' ? (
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
                  onClick={() => setSort('status')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
                  {!!setSort && sortField === 'status' ? (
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
                  title="Ordenar por ativo"
                  onClick={() => setSort('isActive')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Ativo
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
                <TableCell colSpan={9} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <GraduationCapIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhuma turma de treinamento encontrada</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((trainingClass) => {
                return (
                  <TableRow key={trainingClass._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 pl-3">
                        <div>
                          <div className="font-medium">{trainingClass.name || 'N/A'}</div>
                          {trainingClass.location && (
                            <div className="text-sm text-gray-500">{trainingClass.location}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{trainingClass.type || 'N/A'}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{trainingClass.instructor || 'N/A'}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{formatDate(trainingClass.startDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <span className="text-gray-600">{formatDate(trainingClass.endDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2 pl-3">
                        <span className="text-gray-600">
                          {trainingClass.currentParticipants || 0}
                          {trainingClass.maxParticipants ? `/${trainingClass.maxParticipants}` : ''}
                        </span>
                        <Badge
                          className={getParticipantsBadgeColor(
                            trainingClass.currentParticipants,
                            trainingClass.maxParticipants,
                          )}
                        >
                          {getParticipantsStatus(trainingClass.currentParticipants, trainingClass.maxParticipants)}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <Badge className={getStatusBadgeColor(trainingClass.status)}>
                          {getStatusLabel(trainingClass.status)}
                        </Badge>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="pl-3">
                        <Badge className={getActiveBadgeColor(trainingClass.isActive)}>
                          {getActiveLabel(trainingClass.isActive)}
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
                              <DropdownMenuItem
                                onClick={() => handleViewTrainingClass(trainingClass)}
                                className="cursor-pointer"
                              >
                                <EyeIcon className="h-4 w-4 mr-2" />
                                Visualizar
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => handleEditTrainingClass(trainingClass)}
                                className="cursor-pointer"
                              >
                                <EditIcon className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-500 hover:text-red-500 cursor-pointer"
                                onClick={() => handleDeleteTrainingClass(trainingClass)}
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
        itemName="Turma de Treinamento"
        itemNamePlural="Turmas de Treinamento"
      />
    </div>
  );
}

export default TrainingClassTable;
