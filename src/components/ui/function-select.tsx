'use client';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useFunctionsStore } from '@/store/employees/functions.store';
import { IFunction } from '@/types/Function';
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

interface FunctionSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

export function FunctionSelect({
  value = '',
  onChange,
  placeholder = 'Selecione uma função...',
  className,
  disabled = false,
  readOnly = false,
}: FunctionSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { functions, fetchFunctions, isLoading } = useFunctionsStore();

  // Fetch functions when component mounts
  useEffect(() => {
    if (functions.length === 0) {
      fetchFunctions().catch(console.error);
    }
  }, [functions.length, fetchFunctions]);

  // Filter functions based on search
  const filteredFunctions = functions.filter((func) => {
    const searchTerm = searchValue.toLowerCase();
    return func.name?.toLowerCase().includes(searchTerm) || func.description?.toLowerCase().includes(searchTerm);
  });

  // Get selected function for display
  const selectedFunction = functions.find((func) => func._id === value);

  const handleSelect = (functionId: string) => {
    if (readOnly || disabled) return;

    onChange?.(functionId);
    setOpen(false);
  };

  const getDisplayName = (func: IFunction) => {
    return func.name || 'Nome não informado';
  };

  if (readOnly) {
    return (
      <div className={cn('min-h-[2.5rem] rounded-md border border-input bg-background px-3 py-2', className)}>
        {selectedFunction ? (
          <span className="text-sm">{getDisplayName(selectedFunction)}</span>
        ) : (
          <span className="text-muted-foreground text-sm">Nenhuma função selecionada</span>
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
              !selectedFunction && 'text-muted-foreground',
            )}
          >
            <span className="truncate">{selectedFunction ? getDisplayName(selectedFunction) : placeholder}</span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar função..." value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Carregando funções...</div>
              ) : filteredFunctions.length === 0 ? (
                <CommandEmpty>{searchValue ? 'Nenhuma função encontrada.' : 'Nenhuma função disponível.'}</CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredFunctions.map((func) => {
                    const isSelected = value === func._id;
                    return (
                      <CommandItem
                        key={func._id}
                        value={`${getDisplayName(func)} ${func.description || ''}`}
                        onSelect={() => handleSelect(func._id || '')}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-4">
                            <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium text-sm truncate">{getDisplayName(func)}</span>
                            {func.description && (
                              <span className="text-xs text-muted-foreground truncate">{func.description}</span>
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
