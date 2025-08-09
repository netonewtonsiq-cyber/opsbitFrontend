'use client';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useSectorsStore } from '@/store/employees/sectors.store';
import { ISector } from '@/types/UserIntegrations';
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SectorSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

export function SectorSelect({
  value = '',
  onChange,
  placeholder = 'Selecione um setor...',
  className,
  disabled = false,
  readOnly = false,
}: SectorSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { sectors, fetchSectors, isLoading } = useSectorsStore();

  // Fetch sectors when component mounts
  useEffect(() => {
    if (sectors.length === 0) {
      fetchSectors().catch(console.error);
    }
  }, [sectors.length, fetchSectors]);

  // Filter sectors based on search
  const filteredSectors = sectors.filter((sector) => {
    const searchTerm = searchValue.toLowerCase();
    return sector.name?.toLowerCase().includes(searchTerm) || sector.description?.toLowerCase().includes(searchTerm);
  });

  // Get selected sector for display
  const selectedSector = sectors.find((sector) => sector._id === value);

  const handleSelect = (sectorId: string) => {
    if (readOnly || disabled) return;

    onChange?.(sectorId);
    setOpen(false);
  };

  const getDisplayName = (sector: ISector) => {
    return sector.name || 'Nome não informado';
  };

  if (readOnly) {
    return (
      <div className={cn('min-h-[2.5rem] rounded-md border border-input bg-background px-3 py-2', className)}>
        {selectedSector ? (
          <span className="text-sm">{getDisplayName(selectedSector)}</span>
        ) : (
          <span className="text-muted-foreground text-sm">Nenhum setor selecionado</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              'w-full justify-between min-h-[2.5rem] h-auto px-3 py-2',
              !selectedSector && 'text-muted-foreground',
            )}
          >
            <span className="truncate">{selectedSector ? getDisplayName(selectedSector) : placeholder}</span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar setor..." value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Carregando setores...</div>
              ) : filteredSectors.length === 0 ? (
                <CommandEmpty>{searchValue ? 'Nenhum setor encontrado.' : 'Nenhum setor disponível.'}</CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredSectors.map((sector) => {
                    const isSelected = value === sector._id;
                    return (
                      <CommandItem
                        key={sector._id}
                        value={`${getDisplayName(sector)} ${sector.description || ''}`}
                        onSelect={() => handleSelect(sector._id || '')}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-4">
                            <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium text-sm truncate">{getDisplayName(sector)}</span>
                            {sector.description && (
                              <span className="text-xs text-muted-foreground truncate">{sector.description}</span>
                            )}
                          </div>
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
