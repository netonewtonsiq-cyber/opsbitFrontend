'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

interface PaginationProps {
  total: number;
  page: number;
  setPage: (page: number) => void;
  itemsPerPage?: number;
  itemName?: string;
  itemNamePlural?: string;
}

function Pagination({
  total = 0,
  page = 1,
  setPage,
  itemsPerPage = 25,
  itemName = 'Item',
  itemNamePlural = 'Itens',
}: PaginationProps) {
  const totalPages = Math.ceil(total / itemsPerPage);
  const startItem = Math.min((page - 1) * itemsPerPage + 1, total);
  const endItem = Math.min(page * itemsPerPage, total);

  return (
    <div className="flex md:flex-row flex-col justify-between mt-2">
      <p className="text-sm text-muted-foreground">
        {total || 0} {total === 1 ? `${itemName} encontrado` : `${itemNamePlural} encontrados`}
      </p>

      <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">
          Mostrando {startItem} a {endItem} de {total}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            title="Página anterior"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <Select
              value={page.toString()}
              onValueChange={(value) => setPage(parseInt(value))}
              disabled={total <= itemsPerPage}
            >
              <SelectTrigger>
                <p className="text-sm text-muted-foreground">{page}</p>
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: totalPages }, (_, index) => (
                  <SelectItem key={index} value={(index + 1).toString()}>
                    {index + 1}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="icon"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
            title="Próxima página"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Pagination;
