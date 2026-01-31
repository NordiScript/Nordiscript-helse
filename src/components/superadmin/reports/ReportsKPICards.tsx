import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent } from "@/components/ui/card";
import { Users, DollarSign, Activity, AlertTriangle } from "lucide-react";
import type { Organization, Session } from "./types";
import { formatCurrency } from "@/lib/formatUtils";

interface ReportsKPICardsProps {
  organizations: Organization[];
  filteredSessions: Session[];
}

export const ReportsKPICards = ({ organizations, filteredSessions }: ReportsKPICardsProps) => {
  const { t, i18n } = useSuperadminT();

  const totalMRR = organizations.reduce((sum, org) => sum + (org.mrr_value || 0), 0);
  const activeCustomers = organizations.filter((o) => o.status === "Aktiv").length;
  const churnedCustomers = organizations.filter((o) => o.status === "Churned").length;
  const churnRate =
    organizations.length > 0
      ? ((churnedCustomers / organizations.length) * 100).toFixed(1)
      : "0";
  const totalSessions = filteredSessions.length;
  const completedSessions = filteredSessions.filter((s) => s.is_completed).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("reports.kpi.totalMrr")}
              </p>
              <p className="text-2xl font-bold">
                {formatCurrency(totalMRR, i18n.language)} {t("reports.kpi.currency")}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("reports.kpi.activeCustomers")}
              </p>
              <p className="text-2xl font-bold">{activeCustomers}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("reports.kpi.churnRate")}
              </p>
              <p className="text-2xl font-bold">{churnRate}%</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-orange-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("reports.kpi.consultations")}
              </p>
              <p className="text-2xl font-bold">{totalSessions}</p>
              <p className="text-xs text-muted-foreground">
                {completedSessions} {t("reports.kpi.completed")}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Activity className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
