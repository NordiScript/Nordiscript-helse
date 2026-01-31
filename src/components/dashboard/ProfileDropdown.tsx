import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMemo, ReactNode } from "react";
import { User, CreditCard, Shield, Bell, LogOut, Settings, Palette, MessageSquare } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/hooks/useAuth";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProfileDropdownProps {
  notificationSlot?: ReactNode;
}

export function ProfileDropdown({ notificationSlot }: ProfileDropdownProps) {
  const { t } = useTranslation();
  const { displayName, organizationName, loading } = useUserProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { persona } = usePersona();
  
  const isStudent = persona === 'student';

  // Get base path for navigation based on current persona
  const basePath = useMemo(() => {
    const match = location.pathname.match(/^\/(helse|student|field|business)\/dashboard/);
    if (match) return `/${match[1]}/dashboard`;
    return "/dashboard";
  }, [location.pathname]);

  const profileMenuItems = [
    { to: `${basePath}/settings/profile`, icon: User, label: t('profile.profile') },
    { to: `${basePath}/settings/subscription`, icon: CreditCard, label: t('profile.subscription') },
    { to: `${basePath}/settings/security`, icon: Shield, label: t('profile.security') },
    { to: `${basePath}/settings/notifications`, icon: Bell, label: t('profile.notifications') },
    { to: `${basePath}/settings/appearance`, icon: Palette, label: t('profile.appearance') },
    { to: `${basePath}/settings/support`, icon: MessageSquare, label: t('profile.messages') },
  ];

  const handleNavigate = (to: string) => {
    navigate(to);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className={cn(
      "flex items-center gap-3 pl-4 border-l",
      isStudent ? "border-[hsl(168,42%,36%,0.2)]" : "border-sidebar-border"
    )}>
      {/* Notification slot - separate from profile dropdown */}
      {notificationSlot}
      
      {/* Profile info and settings - triggers dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 transition-all focus:outline-none focus-visible:outline-none focus-visible:ring-0 data-[state=open]:outline-none data-[state=closed]:outline-none border-0 ring-0 outline-none">
            <div className="text-right hidden sm:block">
              <p className={cn(
                "text-sm font-medium transition-all",
                isStudent 
                  ? "text-[#E8F5F0] hover:drop-shadow-[0_0_6px_hsl(168,42%,60%,0.5)]" 
                  : "text-sidebar-foreground"
              )}>
                {loading ? t('common.loading') : displayName}
              </p>
              <p className={cn(
                "text-xs transition-all",
                isStudent 
                  ? "text-[#A0B8B0] hover:drop-shadow-[0_0_6px_hsl(168,42%,60%,0.4)]" 
                  : "text-sidebar-foreground/60"
              )}>
                {loading ? "–" : (organizationName || t('profile.noOrganization'))}
              </p>
            </div>
            <div className={cn(
              "w-10 h-10 rounded-full border flex items-center justify-center transition-all",
              isStudent 
                ? "bg-transparent border-[hsl(168,42%,36%,0.3)] hover:shadow-[0_0_8px_hsl(168,42%,50%,0.3)]" 
                : "bg-sidebar-accent border-sidebar-border"
            )}>
              <User className={cn(
                "h-5 w-5",
                isStudent ? "text-[#E8F5F0]" : "text-sidebar-primary"
              )} />
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={cn(
                  "w-9 h-9 rounded-full flex items-center justify-center transition-all",
                  isStudent 
                    ? "bg-transparent hover:shadow-[0_0_8px_hsl(168,42%,50%,0.3)]" 
                    : "bg-sidebar-accent hover:bg-sidebar-accent/80"
                )}>
                  <Settings className={cn(
                    "h-5 w-5",
                    isStudent ? "text-[#E8F5F0]" : "text-sidebar-foreground/70"
                  )} />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{t('common.settings')}</p>
              </TooltipContent>
            </Tooltip>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-popover border-border">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium text-foreground">
                {loading ? t('common.loading') : displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {loading ? "–" : (organizationName || t('profile.noOrganization'))}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {profileMenuItems.map((item) => (
            <DropdownMenuItem
              key={item.to}
              onClick={() => handleNavigate(item.to)}
              className="cursor-pointer gap-3"
            >
              <item.icon className="h-4 w-4 text-muted-foreground" />
              <span>{item.label}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleSignOut}
            className="cursor-pointer gap-3 text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>{t('common.logout')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
