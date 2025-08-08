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
import UserModal from '@/components/modals/UserModal';
import Pagination from '@/components/ui/pagination';
import { useUsersStore } from '@/store/admin/usersStore';
import { IUser, UserTypesEnum } from '@/types/User';
import { toast } from 'sonner';

interface UsersTableProps {
  data: IUser[];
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

function UsersTable({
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
}: UsersTableProps) {
  const { deleteUser } = useUsersStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteUser = (user: IUser) => {
    setSelectedUser(user);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteUser = async () => {
    try {
      if (!selectedUser?._id) return;

      await deleteUser(selectedUser._id);
      setShowConfirmDeleteModal(false);
      setSelectedUser(null);
      fetchData();
      toast.success('Usuário excluído com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir usuário');
    }
  };

  const handleOpenEditUser = (user: IUser) => {
    setSelectedUser(user);
    setModalMode('edit');
    setShowUserModal(true);
  };

  const handleViewUser = (user: IUser) => {
    setSelectedUser(user);
    setModalMode('view');
    setShowUserModal(true);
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

  const getUserTypeLabel = (type?: string) => {
    switch (type) {
      case UserTypesEnum.USER:
        return 'Usuário';
      case UserTypesEnum.CONSULTANT:
        return 'Consultor';
      case UserTypesEnum.COMPANY_ADMIN:
        return 'Administrador da Empresa';
      case UserTypesEnum.ADMIN:
        return 'Administrador';
      default:
        return 'Usuário';
    }
  };

  const formatLastAccess = (lastAccess?: Date) => {
    if (!lastAccess) return 'Nunca';
    return format(new Date(lastAccess), 'dd/MM/yyyy HH:mm');
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Usuário"
        description={
          <p>
            Tem certeza que deseja excluir o usuário?
            <br />
            <br />
            <span className="font-bold italic">
              {selectedUser?.name || 'Nome não informado'} ({selectedUser?.email || 'Email não informado'})
            </span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteUser}
      />

      <UserModal
        selectedUser={selectedUser}
        open={showUserModal}
        onOpenChange={setShowUserModal}
        mode={modalMode}
        onSuccess={() => {
          setShowUserModal(false);
          setSelectedUser(null);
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
                placeholder="Pesquisar por nome, email..."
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
                  title="Ordenar por email"
                  onClick={() => setSort('email')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Email
                  {!!setSort && sortField === 'email' ? (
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
                  title="Ordenar por último acesso"
                  onClick={() => setSort('lastAccess')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Último Acesso
                  {!!setSort && sortField === 'lastAccess' ? (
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
                <TableCell colSpan={7} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <UserIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhum usuário encontrado</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((user) => (
                <TableRow key={user._id}>
                  <TableCell className="font-medium">{user.name || 'Nome não informado'}</TableCell>

                  <TableCell>{user.email || 'Email não informado'}</TableCell>

                  <TableCell>
                    <Badge variant="outline" className="font-medium">
                      {getUserTypeLabel(user.type)}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={user.isActive ? 'default' : 'secondary'}
                      className={user.isActive ? 'bg-green-100 text-green-800 hover:bg-green-100' : ''}
                    >
                      {user.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>

                  <TableCell className="font-medium">{formatLastAccess(user.lastAccess)}</TableCell>

                  <TableCell className="font-medium">
                    {user.createdAt ? format(new Date(user.createdAt), 'dd/MM/yyyy HH:mm') : '-'}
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
                          <DropdownMenuItem onClick={() => handleViewUser(user)} className="cursor-pointer">
                            <EyeIcon className="h-4 w-4 mr-2" />
                            Visualizar
                          </DropdownMenuItem>

                          <DropdownMenuItem onClick={() => handleOpenEditUser(user)} className="cursor-pointer">
                            <EditIcon className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-500 hover:text-red-500 cursor-pointer"
                            onClick={() => handleDeleteUser(user)}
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
        itemName="Usuário"
        itemNamePlural="Usuários"
      />
    </div>
  );
}

export default UsersTable;
