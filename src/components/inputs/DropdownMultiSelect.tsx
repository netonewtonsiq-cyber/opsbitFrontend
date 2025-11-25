"use client";

import * as React from 'react';
import { Filter } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

type Option = {
  label: string;
  value: string;
};

type Props = {
  options: Option[];
  value: string[];
  onChange: (selectedValues: string[]) => void;
};

export default function DropdownMultiSelect({ options, value = [], onChange }: Props) {
  const [selected, setSelected] = React.useState<string[]>(value || []);

  React.useEffect(() => {
    setSelected(value || []);
  }, [value]);

  const toggle = (value: string, checked: boolean | "mixed") => {
    setSelected((prev) => {
      const exists = prev.includes(value);

      let next: string[] = [];

      if (checked) {
        next = exists ? prev : [...prev, value];
      } else {
        next = prev.filter((v) => v !== value);
      }

      onChange(next);
      return next;
    });
  };

  const count = selected.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Filter className="size-4" />
          {count > 0 ? `${count} ${count > 1 ? 'integrações' : 'integração'} selecionada${count > 1 ? 's' : ''}` : 'Filtrar por integrações'}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent sideOffset={8} className="w-56">
        {/* <DropdownMenuLabel inset className="font-bold">Tipos de integrações</DropdownMenuLabel> */}
        {options.map((opt, index) => (
          <DropdownMenuCheckboxItem
            key={index}
            checked={selected.includes(opt.value)}
            onCheckedChange={(checked) => toggle(opt.value, checked)}
          >
            {opt.label}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
