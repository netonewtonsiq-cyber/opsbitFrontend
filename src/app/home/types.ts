import { ReactNode } from 'react';

export interface QuickAccessItem {
  id: string;
  title: string;
  icon: ReactNode;
  isSelected?: boolean;
}
