'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useCompaniesUnitiesStore } from '@/store/admin/companiesUnitiesStore';
import { ICompanyUnity } from '@/types/CompanyUnity';
import { Check, ChevronDown, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface CompanyUnityMultiSelectProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
  debounceMs?: number;
}

export function CompanyUnityMultiSelect({
  value = [],
  onChange,
  placeholder = 'Selecione unidades da empresa...',
  className,
  disabled = false,
  readOnly = false,
  debounceMs = 300,
}: CompanyUnityMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
  const { companyUnities, getCompanyUnities, isLoading } = useCompaniesUnitiesStore();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchValue(searchValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchValue, debounceMs]);

  // Fetch company unities when component mounts or when search changes
  const fetchCompanyUnities = useCallback(async () => {
    try {
      const query = debouncedSearchValue
        ? {
            search: debouncedSearchValue,
            limit: 50, // Limit results for better performance
          }
        : { limit: 50 };

      await getCompanyUnities(query);
    } catch (error) {
      console.error('Error fetching company unities:', error);
    }
  }, [debouncedSearchValue, getCompanyUnities]);

  useEffect(() => {
    fetchCompanyUnities();
  }, [fetchCompanyUnities]);

  // Filter company unities based on search (client-side filtering as backup)
  const filteredUnities = useMemo(() => {
    if (!debouncedSearchValue) return companyUnities;

    return companyUnities.filter((unity) => {
      const searchTerm = debouncedSearchValue.toLowerCase();
      return (
        unity.socialName?.toLowerCase().includes(searchTerm) ||
        unity.fantasyName?.toLowerCase().includes(searchTerm) ||
        unity.cnpj?.toLowerCase().includes(searchTerm)
      );
    });
  }, [companyUnities, debouncedSearchValue]);

  // Get selected company unities for display
  const selectedUnities = useMemo(() => {
    return companyUnities.filter((unity) => value.includes(unity._id || ''));
  }, [companyUnities, value]);

  const handleSelect = useCallback(
    (unityId: string) => {
      if (readOnly || disabled) return;

      const newValue = value.includes(unityId) ? value.filter((id) => id !== unityId) : [...value, unityId];

      onChange?.(newValue);
    },
    [value, onChange, readOnly, disabled],
  );

  const handleRemove = useCallback(
    (unityId: string) => {
      if (readOnly || disabled) return;
      const newValue = value.filter((id) => id !== unityId);
      onChange?.(newValue);
    },
    [value, onChange, readOnly, disabled],
  );

  const getDisplayName = (unity: ICompanyUnity) => {
    return unity.fantasyName || unity.socialName || 'Nome não informado';
  };

  const getSecondaryText = (unity: ICompanyUnity) => {
    const parts = [];
    if (unity.cnpj) parts.push(unity.cnpj);
    if (unity.socialName && unity.fantasyName && unity.socialName !== unity.fantasyName) {
      parts.push(unity.socialName);
    }
    return parts.join(' • ');
  };

  const clearSelection = useCallback(() => {
    if (readOnly || disabled) return;
    onChange?.([]);
  }, [onChange, readOnly, disabled]);

  return (
    <div className={cn('relative', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              'w-full justify-between min-h-[40px] h-auto py-2',
              (readOnly || disabled) && 'opacity-50 cursor-not-allowed',
            )}
            disabled={disabled}
          >
            <div className="flex flex-wrap gap-1 flex-1">
              {selectedUnities.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                <>
                  {selectedUnities.slice(0, 2).map((unity) => (
                    <Badge key={unity._id} variant="secondary" className="mr-1 hover:bg-secondary">
                      {getDisplayName(unity)}
                      {!readOnly && !disabled && (
                        <button
                          className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleRemove(unity._id || '');
                            }
                          }}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRemove(unity._id || '');
                          }}
                        >
                          <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                        </button>
                      )}
                    </Badge>
                  ))}
                  {selectedUnities.length > 2 && (
                    <Badge variant="secondary" className="mr-1">
                      +{selectedUnities.length - 2} mais
                    </Badge>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              {selectedUnities.length > 0 && !readOnly && !disabled && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    clearSelection();
                  }}
                  className="rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Buscar unidades..."
              value={searchValue}
              onValueChange={setSearchValue}
              className="h-9"
            />
            <CommandList>
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                    Carregando unidades...
                  </div>
                </div>
              ) : filteredUnities.length === 0 ? (
                <CommandEmpty>
                  {searchValue ? 'Nenhuma unidade encontrada.' : 'Nenhuma unidade disponível.'}
                </CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredUnities.map((unity) => {
                    const isSelected = value.includes(unity._id || '');
                    return (
                      <CommandItem
                        key={unity._id}
                        value={`${getDisplayName(unity)} ${getSecondaryText(unity)}`}
                        onSelect={() => handleSelect(unity._id || '')}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-4">
                            <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium text-sm truncate">{getDisplayName(unity)}</span>
                            {getSecondaryText(unity) && (
                              <span className="text-xs text-muted-foreground truncate">{getSecondaryText(unity)}</span>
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
