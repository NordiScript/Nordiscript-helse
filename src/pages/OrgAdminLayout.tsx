import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  Package, 
  LogOut,
  Home,
  ChevronRight,
  Settings,
  Stethoscope,
  GraduationCap,
  HardHat,
  Briefcase,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

const PERSONA_CONFIG: Record<string, { labelKey: string; icon: LucideIcon; color: string }> = {
  helse: { labelKey: "persona.helse.displayName", icon: Stethoscope, color: "bg-teal-500/20 text-teal-200" },
  student: { labelKey: "persona.student.displayName", icon: GraduationCap, color: "bg-violet-500/20 text-violet-200" },
  field: { labelKey: "persona.field.displayName", icon: HardHat, color: "bg-amber-500/20 text-amber-200" },
  business: { labelKey: "persona.business.displayName", icon: Briefcase, color: "bg-blue-500/20 text-blue-200" },
};

const OrgAdminLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();
  const { organization, loading, profile } = useUserProfile();

  const navItems = [
    { to: "/org-admin", icon: LayoutDashboard, label: t('nav.overview', 'Oversikt'), end: true },
    { to: "/org-admin/members", icon: Users, label: t('nav.members', 'Medlemmer') },
    { to: "/org-admin/invoices", icon: Receipt, label: t('nav.invoices', 'Fakturaer') },
    { to: "/org-admin/subscriptions", icon: Package, label: t('nav.subscriptions', 'Abonnementer') },
    { to: "/org-admin/settings", icon: Settings, label: t('common.settings', 'Innstillinger') },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top header bar - professional gray tone distinct from superadmin */}
      <header className="h-14 bg-[#4a4e69] text-white flex items-center px-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Building2 className="h-5 w-5 text-white/90" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{t('common.administrator', 'Administrasjon')}</span>
            {organization && (
              <span className="text-xs text-white/70 -mt-0.5">{organization.name}</span>
            )}
          </div>
          {profile?.persona && PERSONA_CONFIG[profile.persona] && (
            <Badge 
              variant="outline" 
              className={cn(
                "ml-2 border-0 gap-1 text-xs font-normal",
                PERSONA_CONFIG[profile.persona].color
              )}
            >
              {(() => {
                const PersonaIcon = PERSONA_CONFIG[profile.persona].icon;
                return <PersonaIcon className="h-3 w-3" />;
              })()}
              {t(PERSONA_CONFIG[profile.persona].labelKey)}
            </Badge>
          )}
        </div>
        
        <nav className="flex-1 flex items-center justify-center gap-1">
          {navItems.map((item) => {
            const isActive = item.end 
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to) && item.to !== "/org-admin";
            
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors",
                  isActive 
                    ? "bg-white/20 text-white" 
                    : "text-white/70 hover:text-white hover:bg-white/10"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span className="hidden md:inline">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="text-white/70 hover:text-white hover:bg-white/10 gap-2"
          >
            <Home className="h-4 w-4" />
            <span className="hidden md:inline">{t('orgAdmin.backToDashboard')}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await signOut();
              navigate("/");
            }}
            className="text-white/70 hover:text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="bg-white border-b px-6 py-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <NavLink to="/org-admin" className="hover:text-foreground flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5" />
            {organization?.name || t('orgAdmin.organization')}
          </NavLink>
          {location.pathname !== "/org-admin" && (
            <>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">
                {navItems.find(item => 
                  location.pathname.startsWith(item.to) && item.to !== "/org-admin"
                )?.label || t('orgAdmin.details')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main content */}
      <main className="p-6 max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default OrgAdminLayout;
