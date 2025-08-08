'use client';

import UsersAPI from '@/api/admin/Users';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { IUser } from '@/types/User';
import { Check, ChevronDown, User, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface UserMultiSelectProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
  debounceMs?: number;
}

export function UserMultiSelect({
  value = [],
  onChange,
  placeholder = 'Selecione usuários...',
  className,
  disabled = false,
  readOnly = false,
  debounceMs = 300,
}: UserMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
  const [users, setUsers] = useState<IUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchValue(searchValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchValue, debounceMs]);

  // Fetch users when component mounts or when search changes
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const query = debouncedSearchValue
        ? {
            search: debouncedSearchValue,
            limit: 50, // Limit results for better performance
          }
        : { limit: 50 };

      const response = await UsersAPI.get(query);
      const { data } = response.data;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearchValue]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter users based on search (client-side filtering as backup)
  const filteredUsers = useMemo(() => {
    if (!debouncedSearchValue) return users;

    return users.filter((user) => {
      const searchTerm = debouncedSearchValue.toLowerCase();
      return user.name?.toLowerCase().includes(searchTerm) || user.email?.toLowerCase().includes(searchTerm);
    });
  }, [users, debouncedSearchValue]);

  // Get selected users for display
  const selectedUsers = useMemo(() => {
    return users.filter((user) => value.includes(user._id || ''));
  }, [users, value]);

  const handleSelect = useCallback(
    (userId: string) => {
      if (readOnly || disabled) return;

      const newValue = value.includes(userId) ? value.filter((id) => id !== userId) : [...value, userId];

      onChange?.(newValue);
    },
    [value, onChange, readOnly, disabled],
  );

  const handleRemove = useCallback(
    (userId: string) => {
      if (readOnly || disabled) return;
      const newValue = value.filter((id) => id !== userId);
      onChange?.(newValue);
    },
    [value, onChange, readOnly, disabled],
  );

  const getDisplayName = (user: IUser) => {
    return user.name || 'Nome não informado';
  };

  const getSecondaryText = (user: IUser) => {
    return user.email || '';
  };

  if (readOnly) {
    return (
      <div className={cn('min-h-[2.5rem] rounded-md border border-input bg-background px-3 py-2', className)}>
        {selectedUsers.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {selectedUsers.map((user) => (
              <Badge key={user._id} variant="secondary" className="text-xs">
                {getDisplayName(user)}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">Nenhum usuário selecionado</span>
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
              selectedUsers.length === 0 && 'text-muted-foreground',
            )}
          >
            <div className="flex flex-wrap gap-1 max-w-full">
              {selectedUsers.length === 0 ? (
                <span>{placeholder}</span>
              ) : selectedUsers.length <= 2 ? (
                selectedUsers.map((user) => (
                  <Badge
                    key={user._id}
                    variant="secondary"
                    className="text-xs mr-1 mb-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(user._id || '');
                    }}
                  >
                    {getDisplayName(user)}
                    <X className="ml-1 h-3 w-3 cursor-pointer" />
                  </Badge>
                ))
              ) : (
                <>
                  <Badge variant="secondary" className="text-xs mr-1 mb-1">
                    {getDisplayName(selectedUsers[0])}
                  </Badge>
                  <Badge variant="outline" className="text-xs mr-1 mb-1">
                    +{selectedUsers.length - 1} mais
                  </Badge>
                </>
              )}
            </div>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar usuários..." value={searchValue} onValueChange={setSearchValue} />
            <CommandList>
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Carregando usuários...</div>
              ) : filteredUsers.length === 0 ? (
                <CommandEmpty>{searchValue ? 'Nenhum usuário encontrado.' : 'Nenhum usuário disponível.'}</CommandEmpty>
              ) : (
                <CommandGroup>
                  {filteredUsers.map((user) => {
                    const isSelected = value.includes(user._id || '');
                    return (
                      <CommandItem
                        key={user._id}
                        value={`${getDisplayName(user)} ${getSecondaryText(user)}`}
                        onSelect={() => handleSelect(user._id || '')}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-4">
                            <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                          </div>
                          <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="font-medium text-sm truncate">{getDisplayName(user)}</span>
                            {getSecondaryText(user) && (
                              <span className="text-xs text-muted-foreground truncate">{getSecondaryText(user)}</span>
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
      {selectedUsers.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {selectedUsers.map((user) => (
            <Badge key={user._id} variant="secondary" className="text-xs" onClick={() => handleRemove(user._id || '')}>
              {getDisplayName(user)}
              <X className="ml-1 h-3 w-3 cursor-pointer" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
