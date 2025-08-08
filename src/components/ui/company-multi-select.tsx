'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useCompaniesStore } from '@/store/admin/companiesStore';
import { ICompany } from '@/types/Company';
import { Check, ChevronDown, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CompanyMultiSelectProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

export function CompanyMultiSelect({
  value = [],
  onChange,
  placeholder = 'Selecione empresas...',
  className,
  disabled = false,
  readOnly = false,
}: CompanyMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { companies, getCompanies, isLoading } = useCompaniesStore();

  // Fetch companies when component mounts
  useEffect(() => {
    if (companies.length === 0) {
      getCompanies().catch(console.error);
    }
  }, [companies.length, getCompanies]);

  // Filter companies based on search
  const filteredCompanies = companies.filter((company) => {
    const searchTerm = searchValue.toLowerCase();
    return (
      company.socialName?.toLowerCase().includes(searchTerm) ||
      company.fantasyName?.toLowerCase().includes(searchTerm) ||
      company.cnpj?.toLowerCase().includes(searchTerm)
    );
  });

  // Get selected companies for display
  const selectedCompanies = companies.filter((company) => value.includes(company._id || ''));

  const handleSelect = (companyId: string) => {
    if (readOnly || disabled) return;

    const newValue = value.includes(companyId) ? value.filter((id) => id !== companyId) : [...value, companyId];

    onChange?.(newValue);
  };

  const handleRemove = (companyId: string) => {
    if (readOnly || disabled) return;
    const newValue = value.filter((id) => id !== companyId);
    onChange?.(newValue);
  };

  const getDisplayName = (company: ICompany) => {
    return company.fantasyName || company.socialName || 'Nome não informado';
  };

  const getSecondaryText = (company: ICompany) => {
    const parts = [];
    if (company.cnpj) parts.push(company.cnpj);
    if (company.socialName && company.fantasyName && company.socialName !== company.fantasyName) {
      parts.push(company.socialName);
    }
    return parts.join(' • ');
  };

  if (readOnly) {
    return (
      <div className={cn('min-h-[2.5rem] rounded-md border border-input bg-background px-3 py-2', className)}>
        {selectedCompanies.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {selectedCompanies.map((company) => (
              <Badge key={company._id} variant="secondary" className="text-xs">
                {getDisplayName(company)}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">Nenhuma empresa selecionada</span>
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
              selectedCompanies.length === 0 && 'text-muted-foreground',
            )}
          >
            <div className="flex flex-wrap gap-1 max-w-full">
              {selectedCompanies.length === 0 ? (
                <span>{placeholder}</span>
              ) : selectedCompanies.length <= 2 ? (
                selectedCompanies.map((company) => (
                  <Badge
                    key={company._id}
                    variant="secondary"
                    className="text-xs mr-1 mb-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(company._id || '');
                    }}
                  >
                    {getDisplayName(company)}
                    <X className="ml-1 h-3 w-3 cursor-pointer" />
                  </Badge>
                ))
              ) : (
                <>
                  <Badge variant="secondary" className="text-xs mr-1 mb-1">
                    {getDisplayName(selectedCompanies[0])}
                  </Badge>
                  <Badge variant="outline" className="text-xs mr-1 mb-1">
                    +{selectedCompanies.length - 1} mais
                  </Badge>
                </>
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar empresas..." value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Carregando empresas...</div>
              ) : filteredCompanies.length === 0 ? (
                <CommandEmpty>
                  {searchValue ? 'Nenhuma empresa encontrada.' : 'Nenhuma empresa disponível.'}
                </CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredCompanies.map((company) => {
                    const isSelected = value.includes(company._id || '');
                    return (
                      <CommandItem
                        key={company._id}
                        value={`${getDisplayName(company)} ${getSecondaryText(company)}`}
                        onSelect={() => handleSelect(company._id || '')}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-4">
                            <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium text-sm truncate">{getDisplayName(company)}</span>
                            {getSecondaryText(company) && (
                              <span className="text-xs text-muted-foreground truncate">
                                {getSecondaryText(company)}
                              </span>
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

      {/* Selected items display when collapsed */}
      {selectedCompanies.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {selectedCompanies.map((company) => (
            <Badge
              key={company._id}
              variant="secondary"
              className="text-xs"
              onClick={() => handleRemove(company._id || '')}
            >
              {getDisplayName(company)}
              <X className="ml-1 h-3 w-3 cursor-pointer" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
