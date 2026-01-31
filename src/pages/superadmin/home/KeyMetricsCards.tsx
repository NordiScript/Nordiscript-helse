import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  TrendingUp, 
  DollarSign,
  Activity,
  Calendar,
  Users
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { KPIData } from "./useHomeData";

interface KeyMetricsCardsProps {
  kpis: KPIData | undefined;
  isLoading: boolean;
  formatCurrency: (value: number) => string;
}

export const KeyMetricsCards = ({ kpis, isLoading, formatCurrency }: KeyMetricsCardsProps) => {
  const { t } = useSuperadminT();
  const navigate = useNavigate();

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-3">{t("home.keyMetrics")}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/organizations")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Building2 className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.customers")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{kpis?.totalCustomers}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/organizations")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Activity className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.activeCustomers")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{kpis?.activeCustomers}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/reports")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <DollarSign className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.mrr")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <p className="text-xl font-bold">{formatCurrency(kpis?.totalMRR || 0)}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/organizations")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100">
                <Users className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.users")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{kpis?.totalUsers}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/reports")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-fuchsia-100">
                <Calendar className="h-4 w-4 text-fuchsia-700" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.consultations30d")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{kpis?.sessionsLast30Days}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/organizations")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-100">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.new30d")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{kpis?.newCustomersThisMonth}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
