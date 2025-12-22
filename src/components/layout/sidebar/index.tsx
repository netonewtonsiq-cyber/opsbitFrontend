'use client';

import UserAPI from '@/api/User';
import { BtcPriceDisplay } from '@/components/layout/BtcPriceDisplay';
import UserProfileModal from '@/components/modals/UserProfileModal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  getRemainingSubscriptionDays,
  getRemainingTrialDays,
  isUserInTrial,
  isUserSubscriptionActive,
} from '@/lib/utils/trial';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import type { LucideIcon } from 'lucide-react';
import {
  ChartAreaIcon,
  ChartBarIcon,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CreditCard,
  Crown,
  DollarSign,
  FolderOpen,
  HelpCircle,
  Home,
  LogOut,
  MessageCircleWarningIcon,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

// Type definitions for menu items
type MenuItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  subitems?: SubMenuItem[];
};

type SubMenuItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

// Menu items based on business requirements
const items: MenuItem[] = [
  {
    title: 'Início',
    url: '/home',
    icon: Home,
  },
  // {
  //   title: 'Automações',
  //   url: '/automacoes',
  //   icon: Bot,
  // },
  {
    title: 'Seguros',
    url: '/seguros',
    icon: Shield,
  },
  {
    title: 'Estratégias',
    url: '/estrategias',
    icon: ChartAreaIcon,
  },
  {
    title: 'Integrações',
    url: '/integracoes',
    icon: FolderOpen,
  },
  // {
  //   title: 'Configuracoes',
  //   url: '/settings',
  //   icon: Settings,
  // },
  // {
  //   title: 'Market',
  //   url: '/market',
  //   icon: ChartBar,
  //   subitems: [
  //     {
  //       title: 'Dashboard',
  //       url: '/documentos',
  //       icon: Home,
  //     },
  //   ],
  // },
  // {
  //   title: 'Tutorials',
  //   url: '/tutorials',
  //   icon: BookOpen,
  // },
  {
    title: 'Resultados',
    url: '/resultados',
    icon: ChartBarIcon,
  },
  {
    title: 'Conversor',
    url: '/conversor',
    icon: DollarSign,
  },
  {
    title: 'Suporte',
    url: '/suporte',
    icon: HelpCircle,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const { user, clearUser, getMe, isLoading } = useUserStore();
  const { logout: authLogout } = useAuthStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const router = useRouter();

  // Calculate remaining days for trial and subscription
  const remainingTrialDays = getRemainingTrialDays(user);
  const remainingSubscriptionDays = getRemainingSubscriptionDays(user);
  const isInTrial = isUserInTrial(user);
  const isSubscriptionActive = isUserSubscriptionActive(user);

  // Fetch user data when component mounts or on page refresh
  useEffect(() => {
    const routesToSkip = ['/login', '/register', '/recuperar-senha'];
    // Only fetch if we don't have user data yet
    if (!user && !isLoading && !routesToSkip.includes(window.location.pathname)) {
      getMe().catch((error) => {
        console.error('Failed to fetch user data:', error);
      });
    }
  }, [user, isLoading, getMe]);

  // Check if current path matches any subitem and expand parent
  useEffect(() => {
    items.forEach((item) => {
      if (item.subitems) {
        const hasActiveSubitem = item.subitems.some((subitem) => pathname === subitem.url);
        if (hasActiveSubitem && !expandedItems.includes(item.title)) {
          setExpandedItems((prev) => [...prev, item.title]);
        }
      }
    });
  }, [pathname, expandedItems]);

  const toggleExpanded = (itemTitle: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemTitle) ? prev.filter((title) => title !== itemTitle) : [...prev, itemTitle],
    );
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      UserAPI.logout();
    } catch (error) {
      console.error('Error calling logout API:', error);
      // Continue with logout even if API call fails
    } finally {
      clearUser();
      authLogout();
      await localStorage.clear();
      await sessionStorage.clear();
      // Redirect to login page
      window.location.href = '/login';
    }
  };

  // Get user name and email from Zustand store or use defaults
  const userName = user?.name || '';
  const userEmail = user?.email;
  const userAvatar = '';

  // Get user initials for avatar
  const userInitials = userName
    .split(' ')
    .map((name) => name[0])
    .join('')
    .toUpperCase();

  const deribitMaintenanceMargin = user?.margins?.DERIBIT?.maintenanceMargin || 0;
  const bybitMaintenanceMargin = user?.margins?.BYBIT?.maintenanceMargin || 0;

  const renderUserDropdown = () => {
    return (
      <div className="flex flex-col items-center gap-2">

        {/* MARGINS */}
        <div className='w-full flex flex-col gap-2 group-data-[collapsible=icon]:gap-4 group-data-[collapsible=icon]:mb-2'>
          {user?.margins?.DERIBIT &&(
            <div className={`p-2 border border-blue-500 text-blue-400 rounded relative group-data-[collapsible=icon]:border-none ${user.margins.DERIBIT.maintenanceMargin > 50 ? 'border-red-500 text-red-400' : ''}`}>
              {user.margins.DERIBIT.maintenanceMargin > 50 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className='absolute top-1 right-1'>
                        <MessageCircleWarningIcon className='text-red-500' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent className='bg-red-500 fill-red-500'>
                      Sua margem está abaixo de 50%, por favor adicione margem à Deribit!
                    </TooltipContent>
                  </Tooltip>
              </TooltipProvider>
              )}
              <div className='group-data-[collapsible=icon]:hidden'>
                <p className='font-bold text-sm'>DERIBIT</p>
                <p className='text-xs'>{`MM: ${deribitMaintenanceMargin.toFixed(2)} %`}</p>
                <p className='text-xs'>{`Balance: ${user.margins.DERIBIT.balance.toFixed(4)} BTC`}</p>
              </div>
            </div>
          )}

          {user?.margins?.BYBIT &&(
            <div className={`p-2 border rounded border-blue-500 text-blue-400 relative group-data-[collapsible=icon]:border-none ${user.margins.BYBIT.maintenanceMargin > 50 ? 'border-red-500 text-red-400' : ''}`}>
              {user.margins.BYBIT.maintenanceMargin > 50 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className='absolute top-1 right-1'>
                        <MessageCircleWarningIcon className='text-red-500' />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent className='bg-red-500 fill-red-500'>
                      Sua margem está abaixo de 50%, por favor adicione margem à Bybit!
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <div className='group-data-[collapsible=icon]:hidden'>
                <p className='font-bold text-sm'>BYBIT</p>
                <p className='text-xs'>{`MM: ${bybitMaintenanceMargin.toFixed(2)} %`}</p>
                <p className='text-xs'>{`Balance: ${user.margins.BYBIT.balance.toFixed(2)} USDT`}</p>
              </div>
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild className="group-data-[collapsible=icon]:border-none">
            <button className="flex items-center gap-3 w-full p-2 rounded-[0.5rem] bg-card hover:bg-muted/20 transition-colors cursor-pointer border border-border group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
              <Avatar className="w-8 h-8">
                <AvatarImage src={userAvatar || '/api/placeholder/32/32'} />
                <AvatarFallback className="bg-primary/20 text-primary">{userInitials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-medium text-sidebar-foreground truncate">{userName}</p>
                <p className="text-xs text-sidebar-foreground/70 truncate">{userEmail}</p>
              </div>
              <ChevronUp className="w-4 h-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" side="top">
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer" onClick={() => setIsProfileOpen(true)}>
              <User className="w-4 h-4 mr-2" />
              Perfil
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer" onClick={() => toast('Em breve...')}>
              <Settings className="w-4 h-4 mr-2" />
              Configurações
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer" onClick={() => router.push('/assinatura')}>
              <CreditCard className="w-4 h-4 mr-2" />
              Assinaturas
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Trial/Subscription Status */}
        <div className="mt-1 space-y-1 group-data-[collapsible=icon]:hidden">
          {/* {isInTrial && remainingTrialDays !== null && (
            <Badge
              variant="outline"
              className="bg-orange-50 text-orange-700 border-orange-200 text-xs font-medium px-2 py-0.5 flex items-center gap-1 w-fit"
            >
              <Clock className="h-3 w-3" />
              {remainingTrialDays === 0 ? 'Trial expira hoje' : `${remainingTrialDays} dias restantes`}
            </Badge>
          )} */}
          {!isInTrial && isSubscriptionActive && remainingSubscriptionDays !== null && (
            <Badge
              variant="outline"
              className={`${remainingSubscriptionDays === 0 ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-green-50 text-green-700 border-green-200'} text-xs font-medium px-2 py-0.5 flex items-center gap-1 w-fit`}
            >
              {remainingSubscriptionDays === 0 ? <Clock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
              {remainingSubscriptionDays === 0 ? 'Plano expira hoje' : `Ativo - ${remainingSubscriptionDays} dias restantes`}
            </Badge>
          )}
          {isInTrial && remainingTrialDays !== null && (
            <Badge
              variant="outline"
              className={`${remainingTrialDays === 0 ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-green-50 text-green-700 border-green-200'} text-xs font-medium px-2 py-0.5 flex items-center gap-1 w-fit`}
            >
              {remainingTrialDays === 0 ? <Clock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
              {remainingTrialDays === 0 ? 'Período de teste expira hoje' : `Ativo (Trial) - ${remainingTrialDays} dias restantes`}
            </Badge>
          )}
        </div>
      </div>
    );
  };

  // Full screen loading overlay
  const LoadingOverlay = () => {
    if (!isLoggingOut) return null;

    return (
      <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-[9999] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="text-muted-foreground font-medium">Fazendo logout...</p>
        </div>
      </div>
    );
  };

  // Mobile layout
  if (isMobile) {
    return (
      <>
        <LoadingOverlay />
        <Sidebar variant="inset" className="w-full">
          <SidebarContent className="w-full min-h-screen">
            {/* Mobile User Profile Section */}
            <div className="p-6 pb-0">
              <div className="flex flex-col items-center text-center">
                <Avatar className="w-20 h-20 mb-4">
                  <AvatarImage src={userAvatar || '/api/placeholder/80/80'} />
                  <AvatarFallback className="bg-primary/20 text-primary text-xl font-semibold">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-lg font-semibold text-foreground mb-1 capitalize">{userName}</h2>
              </div>

              {/* Bitcoin Price - Mobile */}
              <div className="mt-4">
                <BtcPriceDisplay isCollapsed={false} className="w-full" />
              </div>
            </div>

            {/* Navigation Cards Grid */}
            <div className="p-4 flex-1 pt-2">
              <div className="grid grid-cols-2 gap-3">
                {items.map((item) => (
                  <Link
                    key={item.title}
                    href={item.url}
                    className="bg-card border border-border rounded-[0.75rem] p-4 flex flex-col items-center text-center justify-center gap-1 shadow-sm hover:bg-muted/20 transition-colors min-h-[100px] cursor-pointer"
                  >
                    <item.icon className="w-6 h-6 text-primary" />
                    <span className="text-sm font-medium text-foreground leading-tight">{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-2">{renderUserDropdown()}</div>
          </SidebarContent>

          <SidebarFooter className="w-full"></SidebarFooter>
        </Sidebar>
      </>
    );
  }

  // Desktop layout with collapsible support
  return (
    <div>
      <LoadingOverlay />
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader>
          <div className="flex flex-col gap-3 p-0">
            {/* Logo Section */}
            <div className="flex items-center gap-2 justify-center">
              {/* Show logo only in expanded state */}
              <div className="group-data-[collapsible=icon]:hidden w-full">
                <div
                  className="flex flex-col gap-0 items-center rounded-lg p-2 rounded-2xl bg-primary flex items-center justify-center shadow-lg"
                  style={{ borderRadius: '0.75rem' }}
                >
                  <Image src="/logo.png" alt="Logo Opsbit" width={100} height={50} />
                </div>
              </div>

              {/* Show logo only in minimized state */}
              <div className="group-data-[collapsible=icon]:flex hidden">
                <Image src="/favicon-32x32.png" alt="Logo Opsbit" width={30} height={30} />
              </div>
            </div>

            {/* Bitcoin Price Section */}
            <div>
              {/* Expanded view */}
              <div className="group-data-[collapsible=icon]:hidden">
                <BtcPriceDisplay isCollapsed={false} className="w-full" />
              </div>

              {/* Collapsed view */}
              <div className="group-data-[collapsible=icon]:flex hidden justify-center">
                <BtcPriceDisplay isCollapsed={true} />
              </div>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup className="p-0 justify-center items-center w-full">
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title} className="w-full align-center justify-center flex flex-row">
                    {item.subitems ? (
                      // Item with subitems - expandable
                      <div>
                        <SidebarMenuButton
                          onClick={() => toggleExpanded(item.title)}
                          tooltip={item.title}
                          className="cursor-pointer"
                        >
                          <div className="flex items-center gap-3 w-full group-data-[collapsible=icon]:hidden">
                            <item.icon className="w-5 h-5 text-muted-foreground" />
                            <span className="text-base text-muted-foreground font-medium flex-1">{item.title}</span>
                            {expandedItems.includes(item.title) ? (
                              <ChevronDown className="w-4 h-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                            )}
                          </div>

                          <Link
                            href={item.url}
                            className="items-center gap-3 w-full hidden group-data-[collapsible=icon]:flex"
                          >
                            <item.icon className="w-5 h-5 text-muted-foreground" />
                          </Link>
                        </SidebarMenuButton>

                        {/* Subitems */}
                        {expandedItems.includes(item.title) && (
                          <div className="ml-6 mt-1 space-y-1 group-data-[collapsible=icon]:hidden">
                            {item.subitems.map((subitem) => (
                              <SidebarMenuButton
                                key={subitem.title}
                                asChild
                                isActive={pathname === subitem.url}
                                tooltip={subitem.title}
                                className={`h-10 mt-1 ${
                                  pathname === subitem.url
                                    ? 'bg-primary/50 border border-primary text-primary'
                                    : 'text-muted-foreground'
                                } text-sm`}
                              >
                                <Link href={subitem.url} className="flex items-center gap-3">
                                  <subitem.icon
                                    className={`w-4 h-4 ${
                                      pathname === subitem.url ? 'text-primary' : 'text-muted-foreground'
                                    }`}
                                  />
                                  <span
                                    className={`text-sm ${
                                      pathname === subitem.url
                                        ? 'text-primary font-semibold'
                                        : 'text-muted-foreground font-medium'
                                    }`}
                                  >
                                    {subitem.title}
                                  </span>
                                </Link>
                              </SidebarMenuButton>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      // Regular item without subitems
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === item.url}
                        tooltip={item.title}
                        className={`h-10 mt-1 group-data-[collapsible=icon]:border ${
                          pathname === item.url
                            ? 'bg-primary/50 border border-primary text-primary'
                            : 'text-muted-foreground'
                        }`}
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon
                            className={`w-5 h-5 ${pathname === item.url ? 'text-primary' : 'text-muted-foreground'}`}
                          />
                          <span
                            className={`text-base ${
                              pathname === item.url ? 'text-primary font-semibold' : 'text-muted-foreground font-medium'
                            }`}
                          >
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <div className="py-2 w-full">
            <div>{renderUserDropdown()}</div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <UserProfileModal open={isProfileOpen} onOpenChange={setIsProfileOpen} />
    </div>
  );
}
