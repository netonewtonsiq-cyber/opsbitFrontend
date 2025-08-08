'use client';

import UsersAPI from '@/api/admin/Users';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { IUser } from '@/types/User';
import { Check, ChevronDown, User, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

interface UserSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
  debounceMs?: number;
}

export function UserSelect({
  value = '',
  onChange,
  placeholder = 'Selecione um usuário...',
  className,
  disabled = false,
  readOnly = false,
  debounceMs = 300,
}: UserSelectProps) {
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

  // Get selected user for display
  const selectedUser = useMemo(() => {
    return users.find((user) => user._id === value);
  }, [users, value]);

  const handleSelect = useCallback(
    (userId: string) => {
      if (readOnly || disabled) return;

      const newValue = value === userId ? '' : userId;
      onChange?.(newValue);
      setOpen(false);
    },
    [value, onChange, readOnly, disabled],
  );

  const clearSelection = useCallback(() => {
    if (readOnly || disabled) return;
    onChange?.('');
  }, [onChange, readOnly, disabled]);

  const getDisplayName = (user: IUser) => {
    return user.name || 'Nome não informado';
  };

  const getSecondaryText = (user: IUser) => {
    return user.email || '';
  };

  return (
    <div className={cn('relative', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn('w-full justify-between h-10', (readOnly || disabled) && 'opacity-50 cursor-not-allowed')}
            disabled={disabled}
          >
            <div className="flex items-center gap-2 flex-1 overflow-hidden">
              {selectedUser ? (
                <>
                  <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex flex-col items-start min-w-0 flex-1">
                    <span className="text-sm font-medium truncate">{getDisplayName(selectedUser)}</span>
                    {getSecondaryText(selectedUser) && (
                      <span className="text-xs text-muted-foreground truncate">{getSecondaryText(selectedUser)}</span>
                    )}
                  </div>
                </>
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {selectedUser && !readOnly && !disabled && (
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
              placeholder="Buscar usuários..."
              value={searchValue}
              onValueChange={setSearchValue}
              className="h-9"
            />
            <CommandList>
              <CommandEmpty>{isLoading ? 'Carregando usuários...' : 'Nenhum usuário encontrado.'}</CommandEmpty>
              <CommandGroup>
                {filteredUsers.map((user) => (
                  <CommandItem
                    key={user._id}
                    value={user._id}
                    onSelect={() => handleSelect(user._id || '')}
                    className="flex items-center gap-2 py-2"
                  >
                    <Check className={cn('mr-2 h-4 w-4', value === user._id ? 'opacity-100' : 'opacity-0')} />
                    <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex flex-col items-start min-w-0 flex-1">
                      <span className="text-sm font-medium truncate">{getDisplayName(user)}</span>
                      {getSecondaryText(user) && (
                        <span className="text-xs text-muted-foreground truncate">{getSecondaryText(user)}</span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
