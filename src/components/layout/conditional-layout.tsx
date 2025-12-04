'use client';

import { AppSidebar } from '@/components/layout/sidebar';
import { WebSocketProvider } from '@/components/providers/WebSocketProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useBitcoinStore } from '@/store/bitcoin.store';
import { useUserStore } from '@/store/userStore';
import { MenuIcon } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}


// Pages that should not have the sidebar
const excludedPaths = ['login', 'register', '/', 'reset-password', 'sobre'];

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname().split('/')[1];
  const shouldShowSidebar = !excludedPaths.includes(pathname) && pathname !== '';
  const { user } = useUserStore();
  const { get: getBitcoin, bitcoin } = useBitcoinStore();

  // Calculate remaining trial days
  // const remainingTrialDays = getRemainingTrialDays(user);
  // const isInTrial = isUserInTrial(user);

  useEffect(() => {
    // Only fetch Bitcoin data when user is authenticated and sidebar is shown
    if (shouldShowSidebar && user && !bitcoin) {
      getBitcoin();
    }
  }, [shouldShowSidebar, user, bitcoin, getBitcoin]);

  const badgeLabel = (() => {
    const subscription = user?.subscription;
    if (!subscription) return null;
    const endsAt = subscription.subscriptionEndsAt ? new Date(subscription.subscriptionEndsAt) : null;
    const notEnded = !endsAt || endsAt.getTime() > Date.now();
    if (!notEnded) return null;
    if (subscription.isTrialing) return 'TRIAL';
    if (subscription.isActive) return 'PRO';
    return null;
  })();

  const shouldShowSubscribe = (() => {
    const subscription = user?.subscription;
    if (!subscription) return true;
    const endsAt = subscription.subscriptionEndsAt ? new Date(subscription.subscriptionEndsAt) : null;
    const ended = endsAt ? endsAt.getTime() <= Date.now() : false;
    const inactive = !subscription.isActive && !subscription.isTrialing;
    return ended || inactive;
  })();

  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <WebSocketProvider autoConnect={true} autoSubscribeToBtc={true}>
      <SidebarProvider
        style={
          {
            '--sidebar-width': '16rem',
            '--sidebar-width-mobile': '4rem',
          } as React.CSSProperties
        }
      >
        <AppSidebar />
        <SidebarInset>
          {/* Toolbar */}
          <header className="flex items-center justify-between px-4 py-3 bg-background shrink-0 max-w-screen-xl">
            {/* Left side - Hamburger menu (SidebarTrigger) */}
            <SidebarTrigger
              className="p-2 hover:bg-gray-100/10 rounded-lg transition-colors -ml-1 text-white"
              title="Menu"
            >
              <MenuIcon className="w-5 h-5 text-white" />
            </SidebarTrigger>

            {/* Center - Logo with PRO badge OR Search Input */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center flex-1 mx-4">
                <div className="flex items-center gap-0 animate-in slide-in-from-bottom-2 duration-200 gap-2">
                  <div
                    className="flex items-center rounded-lg p-2 rounded-2xl bg-primary flex items-center justify-center shadow-lg"
                    style={{ borderRadius: '0.75rem' }}
                  >
                    <Image src="/logo.png" alt="Logo Opsbit" width={100} height={100} />
                    <span className="text-xs text-muted-foreground italic font-bold mt-2.5">Beta</span>
                  </div>
                  {badgeLabel && (
                    <Badge
                      variant="secondary"
                      className="bg-purple-100 text-purple-700 text-xs font-medium px-2 py-0.5"
                    >
                      {badgeLabel}
                    </Badge>
                  )}
                </div>
              </div>

              {/* {isInTrial && remainingTrialDays !== null && (
                <Badge
                  variant="outline"
                  className="bg-orange-50 text-orange-700 border-orange-200 text-xs font-medium px-2 py-0.5 flex items-center gap-1"
                >
                  <Clock className="h-3 w-3" />
                  {remainingTrialDays === 0 ? 'Trial expira hoje' : `${remainingTrialDays} dias restantes`}
                </Badge>
              )} */}
            </div>

            {/* Right side - Subscribe CTA */}
            <div className="flex items-center">
              {shouldShowSubscribe && (
                <a href="/assinatura">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Assinar
                  </Button>
                </a>
              )}
            </div>
          </header>

          {/* Page Content */}
          <div className="flex-1 overflow-auto bg-background max-w-screen-xl">{children}</div>
        </SidebarInset>

        
        <a
          href="https://wa.me/551151981457"
          target="_blank"
          className='fixed bottom-5 right-5 z-10'
        >
          <Button className='flex items-center gap-1 justify-center'>
            <Image src="/whatsapp-icon.svg" alt="Logo Opsbit" width={25} height={25} />
            <span>Fale conosco</span>
          </Button>
        </a>
      </SidebarProvider>
    </WebSocketProvider>
  );
}
