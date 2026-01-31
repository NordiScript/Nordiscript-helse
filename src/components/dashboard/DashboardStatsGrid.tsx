import { useTranslation } from "react-i18next";
import { Clock, Users, FileText, TrendingUp } from "lucide-react";

interface DashboardStatsGridProps {
  stats: {
    consultationsToday: number;
    consultationsDiff: string;
    timeSaved: string;
    documentsGenerated: number;
    efficiencyChange: string;
  } | null | undefined;
  isLoading: boolean;
}

export const DashboardStatsGrid = ({ stats, isLoading }: DashboardStatsGridProps) => {
  const { t } = useTranslation();

  const statCards = [
    {
      icon: Users,
      value: stats?.consultationsToday || 0,
      label: t('dashboard.consultationsToday'),
      subtext: `${stats?.consultationsDiff || "+0"} ${t('dashboard.fromYesterday')}`,
    },
    {
      icon: Clock,
      value: stats?.timeSaved || "0t",
      label: t('dashboard.timeSaved'),
      subtext: t('dashboard.thisWeek'),
    },
    {
      icon: FileText,
      value: stats?.documentsGenerated || 0,
      label: t('dashboard.documentsGenerated'),
      subtext: t('dashboard.thisMonth'),
    },
    {
      icon: TrendingUp,
      value: stats?.efficiencyChange || "+0%",
      label: t('dashboard.efficiency'),
      subtext: t('dashboard.vsLastMonth'),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="p-6 rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft hover:shadow-elevated hover:bg-card/90 transition-all duration-300 group"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="p-2.5 rounded-md bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/10 group-hover:from-primary/20 group-hover:to-primary/10 transition-all">
              <card.icon className="h-5 w-5 text-primary" />
            </div>
          </div>
          <p className="text-3xl font-bold text-foreground mb-1">
            {isLoading ? "..." : card.value}
          </p>
          <p className="text-sm text-muted-foreground">{card.label}</p>
          <p className="text-xs text-primary mt-2 font-medium">
            {isLoading ? "" : card.subtext}
          </p>
        </div>
      ))}
    </div>
  );
};
