import { useMemo } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, AlertTriangle } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import type { Organization } from "./types";
import { COLORS } from "./types";
import { exportChurn } from "./exportUtils";

interface ChurnTabProps {
  filteredChurnedOrgs: Organization[];
}

export const ChurnTab = ({ filteredChurnedOrgs }: ChurnTabProps) => {
  const { t } = useSuperadminT();

  const churnReasonData = useMemo(() => {
    const churnReasons = filteredChurnedOrgs.reduce((acc, org) => {
      const reason = org.churn_reason || t("reports.churn.notProvided");
      acc[reason] = (acc[reason] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(churnReasons).map(([name, value]) => ({ name, value }));
  }, [filteredChurnedOrgs, t]);

  const handleExport = () => exportChurn(filteredChurnedOrgs, t);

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
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              {t("reports.churn.reasons")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {churnReasonData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={churnReasonData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {churnReasonData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                {t("reports.churn.noChurn")} 🎉
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("reports.churn.churnedCustomers")}</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredChurnedOrgs.length > 0 ? (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {filteredChurnedOrgs.map((org) => (
                  <div key={org.id} className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{org.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {org.churn_date ? format(new Date(org.churn_date), "dd.MM.yyyy") : "-"}
                      </p>
                    </div>
                    {org.churn_reason && <p className="text-sm text-muted-foreground mt-1">{org.churn_reason}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                {t("reports.churn.noChurn")} 🎉
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
