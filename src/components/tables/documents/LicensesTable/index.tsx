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
  FileTextIcon,
  GavelIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrashIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';

import ConfirmDeleteModal from '@/components/modals/ConfirmDeleteModal';
import LicenseModal from '@/components/modals/documents/LicenseModal';
import Pagination from '@/components/ui/pagination';
import { useLicensesStore } from '@/store/documents/licensesStore';
import { IDocumentLicense } from '@/types/DocumentLicense';
import { IUser } from '@/types/User';
import { toast } from 'sonner';

interface LicensesTableProps {
  data: IDocumentLicense[];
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

function LicensesTable({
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
}: LicensesTableProps) {
  const { deleteLicense } = useLicensesStore();
  const [searchInput, setSearchInput] = useState(search || '');
  const [showConfirmDeleteModal, setShowConfirmDeleteModal] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<IDocumentLicense | null>(null);
  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'view'>('edit');

  const handleDeleteLicense = (license: IDocumentLicense) => {
    setSelectedLicense(license);
    setShowConfirmDeleteModal(true);
  };

  const handleConfirmDeleteLicense = async () => {
    try {
      if (!selectedLicense?._id) return;

      await deleteLicense(selectedLicense._id);
      setShowConfirmDeleteModal(false);
      setSelectedLicense(null);
      fetchData();
      toast.success('Licença excluída com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao excluir licença');
    }
  };

  const handleOpenEditLicense = (license: IDocumentLicense) => {
    setSelectedLicense(license);
    setModalMode('edit');
    setShowLicenseModal(true);
  };

  const handleViewLicense = (license: IDocumentLicense) => {
    setSelectedLicense(license);
    setModalMode('view');
    setShowLicenseModal(true);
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

  const isExpiringSoon = (expirationDate?: Date | string) => {
    if (!expirationDate) return false;
    const expiry = new Date(expirationDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiry <= thirtyDaysFromNow && expiry >= new Date();
  };

  const isExpired = (expirationDate?: Date | string) => {
    if (!expirationDate) return false;
    return new Date(expirationDate) < new Date();
  };

  const getIssuerDisplay = (issuer?: string | IUser) => {
    if (!issuer) return '-';

    if (typeof issuer === 'string') {
      return issuer;
    }

    // If it's a User object, display with icon
    return (
      <div className="flex items-center gap-2">
        <UserIcon className="h-4 w-4 text-muted-foreground" />
        <div className="flex flex-col">
          <span className="text-sm font-medium">{issuer.name || 'Nome não informado'}</span>
          {issuer.email && <span className="text-xs text-muted-foreground">{issuer.email}</span>}
        </div>
      </div>
    );
  };

  const getStatusBadge = (license: IDocumentLicense) => {
    if (!license.isActive) {
      return { className: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Inativa' };
    }

    if (!license.expirationDate) {
      return { className: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Sem vencimento' };
    }

    if (isExpired(license.expirationDate)) {
      return { className: 'bg-red-300 text-red-800 border-red-300', label: 'Vencida' };
    }

    if (isExpiringSoon(license.expirationDate)) {
      return { className: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Renovação' };
    }

    return { className: 'bg-green-100 text-green-800 border-green-200', label: 'Ativa' };
  };

  return (
    <div>
      <ConfirmDeleteModal
        title="Excluir Licença"
        description={
          <p>
            Tem certeza que deseja excluir a licença?
            <br />
            <br />
            <span className="font-bold italic">{selectedLicense?.title || 'Título não informado'}</span>
          </p>
        }
        show={showConfirmDeleteModal}
        onClose={() => setShowConfirmDeleteModal(false)}
        onConfirm={handleConfirmDeleteLicense}
      />

      <LicenseModal
        selectedLicense={selectedLicense}
        open={showLicenseModal}
        onOpenChange={setShowLicenseModal}
        mode={modalMode}
        onSuccess={() => {
          setShowLicenseModal(false);
          setSelectedLicense(null);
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
                placeholder="Pesquisar por título, número de registro, emissor..."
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
              <TableHead className="p-0">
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
                  title="Ordenar por número de registro"
                  onClick={() => setSort('registrationNumber')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Número de Registro
                  {!!setSort && sortField === 'registrationNumber' ? (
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
                  title="Ordenar por orgão emissor"
                  onClick={() => setSort('issuingBody')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Orgão Emissor
                  {!!setSort && sortField === 'issuingBody' ? (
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
                  title="Ordenar por data de vencimento"
                  onClick={() => setSort('expirationDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Data de Vencimento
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
                  onClick={() => setSort('expirationDate')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Status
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
                  title="Ordenar por responsável"
                  onClick={() => setSort('issuer')}
                  className="p-0 m-0"
                  disabled={!setSort}
                >
                  Responsável
                  {!!setSort && sortField === 'issuer' ? (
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
                    <GavelIcon className="h-8 w-8 text-gray-400" />
                    <p className="text-gray-500">Nenhuma licença encontrada</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((license) => {
                const statusBadge = getStatusBadge(license);

                return (
                  <TableRow key={license._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">{license.title || 'Título não informado'}</div>
                    </TableCell>

                    <TableCell>{license.registrationNumber || '-'}</TableCell>

                    <TableCell className="font-medium">{license.issuingBody ? license.issuingBody : '-'}</TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">{formatDate(license.expirationDate)}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge className={statusBadge.className}>{statusBadge.label}</Badge>
                    </TableCell>

                    <TableCell>{getIssuerDisplay(license.issuer)}</TableCell>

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
                            <DropdownMenuItem onClick={() => handleViewLicense(license)} className="cursor-pointer">
                              <EyeIcon className="h-4 w-4 mr-2" />
                              Visualizar
                            </DropdownMenuItem>

                            <DropdownMenuItem onClick={() => handleOpenEditLicense(license)} className="cursor-pointer">
                              <EditIcon className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>

                            {license.file && (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => window.open(license.file, '_blank')}
                              >
                                <FileTextIcon className="h-4 w-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-500 hover:text-red-500 cursor-pointer"
                              onClick={() => handleDeleteLicense(license)}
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
        itemName="Licença"
        itemNamePlural="Licenças"
      />
    </div>
  );
}

export default LicensesTable;
