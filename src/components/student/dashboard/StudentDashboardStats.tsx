import { useTranslation } from "react-i18next";
import { BookOpen, Brain, Clock, GraduationCap } from "lucide-react";

interface StudentDashboardStatsProps {
  stats: {
    totalSessions: number;
    sessionsThisWeek: number;
    lectureNotesCount: number;
    flashcardsCount: number;
    timeSaved: string;
  } | null | undefined;
  isLoading: boolean;
}

export const StudentDashboardStats = ({ stats, isLoading }: StudentDashboardStatsProps) => {
  const { t } = useTranslation();

  const statCards = [
    {
      icon: GraduationCap,
      value: stats?.totalSessions || 0,
      label: t('studentDashboard.totalLectures'),
      subtext: `${stats?.sessionsThisWeek || 0} ${t('studentDashboard.thisWeek')}`,
      accent: "from-primary/20 to-primary/5",
    },
    {
      icon: BookOpen,
      value: stats?.lectureNotesCount || 0,
      label: t('studentDashboard.lectureNotes'),
      subtext: t('studentDashboard.generated'),
      accent: "from-emerald-500/15 to-emerald-500/5",
    },
    {
      icon: Brain,
      value: stats?.flashcardsCount || 0,
      label: t('studentDashboard.flashcardSets'),
      subtext: t('studentDashboard.available'),
      accent: "from-violet-500/15 to-violet-500/5",
    },
    {
      icon: Clock,
      value: stats?.timeSaved || "0t",
      label: t('studentDashboard.timeSaved'),
      subtext: t('studentDashboard.estimatedStudyTime'),
      accent: "from-amber-500/15 to-amber-500/5",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="relative overflow-hidden p-5 rounded-md bg-card border border-border/50 shadow-soft hover:shadow-elevated transition-all duration-300 group"
        >
          {/* Subtle gradient overlay */}
          <div className={`absolute inset-0 bg-gradient-to-br ${card.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-md bg-primary/10 group-hover:bg-primary/15 transition-colors">
                <card.icon className="h-4 w-4 text-primary" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground mb-0.5">
              {isLoading ? (
                <span className="inline-block w-12 h-7 bg-muted animate-pulse rounded" />
              ) : (
                card.value
              )}
            </p>
            <p className="text-sm text-muted-foreground leading-tight">{card.label}</p>
            <p className="text-xs text-primary/80 mt-1.5 font-medium">
              {isLoading ? "" : card.subtext}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
