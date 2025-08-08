'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { GripVertical } from 'lucide-react';
import { useState } from 'react';
import { QuickAccessItem } from '../types';

interface EditQuickAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (items: QuickAccessItem[]) => void;
  currentItems: QuickAccessItem[];
}

export default function EditQuickAccessModal({ isOpen, onClose, onSave, currentItems }: EditQuickAccessModalProps) {
  const [items, setItems] = useState<QuickAccessItem[]>(currentItems);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropTargetId: string) => {
    e.preventDefault();

    if (!draggedItem || draggedItem === dropTargetId) return;

    const draggedIndex = items.findIndex((item) => item.id === draggedItem);
    const dropTargetIndex = items.findIndex((item) => item.id === dropTargetId);

    if (draggedIndex === -1 || dropTargetIndex === -1) return;

    const newItems = [...items];
    const [draggedItemData] = newItems.splice(draggedIndex, 1);
    newItems.splice(dropTargetIndex, 0, draggedItemData);

    // Update selection: always make the item at index 0 selected
    const updatedItems = newItems.map((item, index) => ({
      ...item,
      isSelected: index === 0,
    }));

    setItems(updatedItems);
    setDraggedItem(null);
  };

  const handleSave = () => {
    onSave(items);
    onClose();
  };

  const handleCancel = () => {
    setItems(currentItems);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar Acesso Rápido</DialogTitle>
          <DialogDescription>Arraste e solte para reordenar os itens do menu de acesso rápido.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          {items.map((item, index) => {
            const isSelected = index === 0; // Always select the first item (index 0)
            const isDragging = draggedItem === item.id;

            return (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, item.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-move transition-colors ${
                  isSelected ? 'bg-teal-700 hover:bg-teal-800' : 'bg-gray-50 hover:bg-gray-100'
                } ${isDragging ? 'opacity-50' : ''}`}
              >
                <GripVertical className={`w-4 h-4 ${isSelected ? 'text-teal-200' : 'text-gray-400'}`} />
                <div className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 flex items-center justify-center ${isSelected ? 'text-white' : ''}`}>
                    {item.icon}
                  </div>
                  <span className={`font-medium ${isSelected ? 'text-white' : 'text-gray-900'}`}>{item.title}</span>
                </div>
                <span className={`text-sm ${isSelected ? 'text-teal-200' : 'text-gray-500'}`}>#{index + 1}</span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
