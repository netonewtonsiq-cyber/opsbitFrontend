'use client';

import { AppSidebar } from '@/components/layout/sidebar';
import { Badge } from '@/components/ui/badge';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { MenuIcon } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

// Pages that should not have the sidebar
const excludedPaths = ['login', 'register', '/', 'reset-password'];

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname().split('/')[1];
  const shouldShowSidebar = !excludedPaths.includes(pathname) && pathname !== '';

  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '16rem',
          '--sidebar-width-mobile': '100vw',
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset>
        {/* Toolbar */}
        <header className="flex items-center justify-between px-4 py-3 bg-background shrink-0">
          {/* Left side - Hamburger menu (SidebarTrigger) */}
          <SidebarTrigger
            className="p-2 hover:bg-gray-100/10 rounded-lg transition-colors -ml-1 text-white"
            title="Menu"
          >
            <MenuIcon className="w-5 h-5 text-white" />
          </SidebarTrigger>

          {/* Center - Logo with PRO badge OR Search Input */}
          <div className="flex items-center justify-center flex-1 mx-4">
            <div className="flex items-center gap-0 animate-in slide-in-from-bottom-2 duration-200 gap-2">
              <div className="flex items-center rounded-lg p-2">
                <Image src="/logo.png" alt="Logo CryptoBot" width={30} height={20} />
              </div>
              <span className="text-white text-lg font-bold">CryptoBot</span>
              <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs font-medium px-2 py-0.5">
                PRO
              </Badge>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-background">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
