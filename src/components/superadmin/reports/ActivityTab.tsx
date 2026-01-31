import { useMemo } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import type { Session, Profile } from "./types";
import { exportActivity } from "./exportUtils";

interface ActivityTabProps {
  sessions: Session[];
  filteredSessions: Session[];
  profiles: Profile[];
}

export const ActivityTab = ({ sessions, filteredSessions, profiles }: ActivityTabProps) => {
  const { t, i18n } = useSuperadminT();

  const getLocale = () => {
    switch (i18n.language) {
      case "no":
        return nb;
      case "sv":
        return sv;
      default:
        return enUS;
    }
  };

  // Monthly activity (last 6 months)
  const monthlyActivity = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return {
        month: format(date, "MMM", { locale: getLocale() }),
        start: startOfMonth(date),
        end: endOfMonth(date),
      };
    });

    return last6Months.map(({ month, start, end }) => {
      const monthSessions = sessions.filter((s) => {
        const sessionDate = new Date(s.created_at);
        return sessionDate >= start && sessionDate <= end;
      });
      return {
        month,
        consultations: monthSessions.length,
        completed: monthSessions.filter((s) => s.is_completed).length,
      };
    });
  }, [sessions, i18n.language]);

  const totalSessions = filteredSessions.length;
  const completedSessions = filteredSessions.filter((s) => s.is_completed).length;
  const completionRate =
    totalSessions > 0 ? ((completedSessions / totalSessions) * 100).toFixed(0) : 0;
  const avgPerUser =
    profiles.length > 0 ? (totalSessions / profiles.length).toFixed(1) : 0;

  const handleExport = () => {
    exportActivity(monthlyActivity, t);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          {t("reports.actions.exportExcel")}
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {t("reports.activity.consultationActivity")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyActivity}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar
                dataKey="consultations"
                name={t("reports.activity.total")}
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="completed"
                name={t("reports.activity.completed")}
                fill="hsl(142, 71%, 45%)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-primary">{profiles.length}</p>
            <p className="text-sm text-muted-foreground">
              {t("reports.activity.registeredUsers")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-primary">{completionRate}%</p>
            <p className="text-sm text-muted-foreground">
              {t("reports.activity.completionRate")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-primary">{avgPerUser}</p>
            <p className="text-sm text-muted-foreground">
              {t("reports.activity.avgPerUser")}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
