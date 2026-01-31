import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  Shield, 
  LayoutDashboard, 
  Building2, 
  CreditCard, 
  BarChart3, 
  LogOut,
  Home,
  ChevronRight,
  Ticket,
  Users,
  Mail,
  Headphones,
  ChevronDown,
  Receipt,
  Languages
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Navigation items with i18n keys
const getNavItems = (t: (key: string) => string) => [
  { to: "/superadmin", icon: LayoutDashboard, label: t('navigation.dashboard'), labelKey: 'dashboard', end: true },
  { to: "/superadmin/organizations", icon: Building2, label: t('navigation.customers'), labelKey: 'customers' },
  { to: "/superadmin/invoices", icon: Receipt, label: t('navigation.invoices'), labelKey: 'invoices' },
  { to: "/superadmin/staff", icon: Users, label: t('navigation.staff'), labelKey: 'staff' },
  { to: "/superadmin/pricing", icon: CreditCard, label: t('navigation.pricing'), labelKey: 'pricing' },
  { to: "/superadmin/languages", icon: Languages, label: t('navigation.languages'), labelKey: 'languages' },
  { to: "/superadmin/reports", icon: BarChart3, label: t('navigation.reports'), labelKey: 'reports' },
];

const getSupportSubItems = (t: (key: string) => string) => [
  { to: "/superadmin/tickets", icon: Ticket, label: t('navigation.tickets') },
  { to: "/superadmin/email-logs", icon: Mail, label: t('navigation.emailLogs') },
];

const SuperAdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const { t } = useSuperadminT();

  // Generate nav items with translations
  const navItems = getNavItems(t);
  const supportSubItems = getSupportSubItems(t);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top header bar */}
      <header className="h-14 bg-slate-900 text-white flex items-center px-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-amber-400" />
          <span className="font-semibold text-sm">SuperAdmin</span>
        </div>
        
        <nav className="flex-1 flex items-center justify-center gap-1">
          {navItems.slice(0, 2).map((item) => {
            const isActive = item.end 
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors",
                  isActive 
                    ? "bg-white/10 text-white" 
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* Support with dropdown */}
          <div className="flex items-center">
            <NavLink
              to="/superadmin/support"
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-l-lg text-sm transition-colors",
                location.pathname === "/superadmin/support" || supportSubItems.some(item => location.pathname.startsWith(item.to))
                  ? "bg-white/10 text-white" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <Headphones className="h-4 w-4" />
              <span>{t('navigation.support')}</span>
            </NavLink>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className={cn(
                    "flex items-center px-2 py-2 rounded-r-lg text-sm transition-colors border-l border-white/10",
                    location.pathname === "/superadmin/support" || supportSubItems.some(item => location.pathname.startsWith(item.to))
                      ? "bg-white/10 text-white" 
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  )}
                >
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="bg-slate-800 border-slate-700">
                {supportSubItems.map((item) => (
                  <DropdownMenuItem
                    key={item.to}
                    onClick={() => navigate(item.to)}
                    className={cn(
                      "cursor-pointer text-white/80 hover:text-white hover:bg-white/10 focus:bg-white/10 focus:text-white",
                      location.pathname === item.to && "bg-white/10 text-white"
                    )}
                  >
                    <item.icon className="h-4 w-4 mr-2" />
                    {item.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {navItems.slice(2).map((item) => {
            const isActive = item.end 
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors",
                  isActive 
                    ? "bg-white/10 text-white" 
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="text-white/60 hover:text-white hover:bg-white/10 gap-2"
          >
            <Home className="h-4 w-4" />
            {t('navigation.customerView')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
            className="text-white/60 hover:text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b px-6 py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <NavLink to="/superadmin" className="hover:text-foreground">
            SuperAdmin
          </NavLink>
          {location.pathname !== "/superadmin" && (
            <>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">
                {navItems.find(item => location.pathname.startsWith(item.to) && item.to !== "/superadmin")?.label || t('navigation.details')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main content */}
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default SuperAdminLayout;
