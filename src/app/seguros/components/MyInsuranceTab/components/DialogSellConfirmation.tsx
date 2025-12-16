'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Check } from 'lucide-react';

interface IProps {
    open: boolean;
    toggle: (value: boolean) => void;
}

export default function DialogSellConfirmation({ open, toggle }: IProps) {
  return (
    <Dialog open={open} onOpenChange={toggle}>
    <DialogContent>
        <DialogHeader className="flex items-center justify-center">
        <Check className="w-20 h-20 mr-2 text-primary" />
        <DialogTitle>Venda concluída</DialogTitle>
        <DialogDescription>Seu seguro foi vendido com sucesso.</DialogDescription>
        </DialogHeader>

        <DialogFooter>
        <Button onClick={() => toggle(false)}>Ok</Button>
        </DialogFooter>
    </DialogContent>
    </Dialog>
  );
}
