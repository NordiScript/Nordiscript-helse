import { useMemo } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { format, subMonths, endOfMonth } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { Organization } from "./types";
import { exportRevenue } from "./exportUtils";
import { getDateLocale, formatCurrency } from "@/lib/formatUtils";

interface RevenueTabProps {
  organizations: Organization[];
  filteredOrganizations: Organization[];
  dateRange: DateRange | undefined;
}

export const RevenueTab = ({ organizations, filteredOrganizations, dateRange }: RevenueTabProps) => {
  const { t, i18n } = useSuperadminT();

  const dateLocale = getDateLocale(i18n.language);

  // MRR by plan
  const mrrChartData = useMemo(() => {
    const mrrByPlan = organizations.reduce((acc, org) => {
      const plan = org.pricing_plan?.name || t("reports.charts.unknown");
      acc[plan] = (acc[plan] || 0) + (org.mrr_value || 0);
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(mrrByPlan).map(([name, value]) => ({
      name,
      mrr: value,
    }));
  }, [organizations, t]);

  // Top customers by MRR
  const topCustomers = useMemo(() => {
    return [...(dateRange?.from ? filteredOrganizations : organizations)]
      .sort((a, b) => (b.mrr_value || 0) - (a.mrr_value || 0))
      .slice(0, 5);
  }, [organizations, filteredOrganizations, dateRange]);

  // Customer growth (last 6 months)
  const customerGrowth = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      return {
        month: format(date, "MMM", { locale: dateLocale }),
        end: endOfMonth(date),
      };
    });

    return last6Months.map(({ month, end }) => {
      const customersAtDate = organizations.filter(
        (o) => new Date(o.created_at) <= end
      ).length;
      return {
        month,
        [t("reports.charts.customers")]: customersAtDate,
      };
    });
  }, [organizations, t, i18n.language]);

  const handleExport = () => {
    exportRevenue(organizations, t);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          {t("reports.actions.exportExcel")}
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              {t("reports.revenue.mrrPerPlan")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mrrChartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [
                    `${formatCurrency(value, i18n.language)} ${t("reports.kpi.currency")}`,
                    t("reports.kpi.mrr"),
                  ]}
                />
                <Bar dataKey="mrr" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {t("reports.revenue.topCustomers")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topCustomers.map((org, i) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{org.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {org.pricing_plan?.name || t("reports.charts.noPlan")}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold">
                    {formatCurrency(org.mrr_value || 0, i18n.language)} {t("reports.kpi.currency")}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {t("reports.revenue.customerGrowth")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={customerGrowth}>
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
              <Line
                type="monotone"
                dataKey={t("reports.charts.customers")}
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
