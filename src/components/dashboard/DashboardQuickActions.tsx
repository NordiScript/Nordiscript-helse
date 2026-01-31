import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FileText, GraduationCap } from "lucide-react";
import { usePersona, type PersonaType } from "@/contexts/PersonaContext";

export const DashboardQuickActions = () => {
  const { t } = useTranslation();
  const { persona, theme } = usePersona();

  const quickActionConfig = useMemo(() => {
    const configs: Record<Exclude<PersonaType, null>, { 
      path: string; 
      icon: React.ElementType;
      colorClass: string;
    }> = {
      student: { 
        path: "/student/dashboard/new", 
        icon: GraduationCap,
        colorClass: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 hover:from-emerald-500/15 hover:to-emerald-500/10 hover:border-emerald-500/30"
      },
    };
    return persona ? configs[persona] : configs.student;
  }, [persona]);

  const QuickActionIcon = quickActionConfig.icon;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Link to={quickActionConfig.path} className="group">
        <div className={`p-6 rounded-md bg-gradient-to-br ${quickActionConfig.colorClass} transition-all duration-300 flex items-center gap-4`}>
          <div 
            className="p-3 rounded-md transition-colors"
            style={theme ? {
              backgroundColor: `hsl(${theme.primaryHue} ${theme.primarySaturation}% ${theme.primaryLightness}% / 0.2)`,
            } : { backgroundColor: 'hsl(var(--primary) / 0.2)' }}
          >
            <QuickActionIcon 
              className="h-6 w-6" 
              style={theme ? {
                color: `hsl(${theme.primaryHue} ${theme.primarySaturation}% ${theme.primaryLightness}%)`
              } : { color: 'hsl(var(--primary))' }}
            />
          </div>
          <div>
            <p className="font-semibold text-foreground">
              {t(`dashboard.quickAction.${persona || 'student'}.title`)}
            </p>
            <p className="text-sm text-muted-foreground">
              {t(`dashboard.quickAction.${persona || 'student'}.description`)}
            </p>
          </div>
        </div>
      </Link>
      <Link to={`/${persona || 'student'}/dashboard/archive`} className="group">
        <div className="p-6 rounded-md bg-gradient-to-br from-muted/50 to-muted/30 border border-border/50 hover:from-muted/60 hover:to-muted/40 hover:border-border/70 transition-all duration-300 flex items-center gap-4">
          <div className="p-3 rounded-md bg-muted group-hover:bg-muted/80 transition-colors">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground">{t('sidebar.archive')}</p>
            <p className="text-sm text-muted-foreground">{t('dashboard.seeAllConsultations')}</p>
          </div>
        </div>
      </Link>
    </div>
  );
};
