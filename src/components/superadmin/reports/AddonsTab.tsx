import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Package, TrendingUp, DollarSign, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import type { ReportsDateRange } from "./types";
import { getDateLocale, formatCurrency, getCurrencySuffix } from "@/lib/formatUtils";

interface AddonsTabProps {
  dateRange: ReportsDateRange;
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

export function AddonsTab({ dateRange }: AddonsTabProps) {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = getDateLocale(i18n.language);
  const currencySuffix = getCurrencySuffix(i18n.language);

  // Fetch addon packages
  const { data: addonPackages, isLoading: loadingPackages } = useQuery({
    queryKey: ["addon-packages-report"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      return data;
    },
  });

  // Fetch user addon subscriptions
  const { data: userAddons, isLoading: loadingUserAddons } = useQuery({
    queryKey: ["user-addons-report", dateRange],
    queryFn: async () => {
      let query = supabase
        .from("user_addon_packages")
        .select(`
          *,
          addon_package:addon_packages(id, name, base_price),
          profile:profiles(id, full_name, organization_id, organizations:organization_id(id, name))
        `)
        .eq("is_active", true);

      if (dateRange.from) {
        query = query.gte("activated_at", dateRange.from.toISOString());
      }

      const { data, error } = await query.order("activated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Fetch customer subscriptions for addon packages
  const { data: customerSubscriptions, isLoading: loadingSubscriptions } = useQuery({
    queryKey: ["customer-addon-subscriptions-report", dateRange],
    queryFn: async () => {
      let query = supabase
        .from("customer_subscriptions")
        .select(`
          *,
          addon_package:addon_packages(id, name, base_price),
          organization:organizations(id, name)
        `)
        .not("addon_package_id", "is", null)
        .eq("status", "active");

      if (dateRange.from) {
        query = query.gte("activated_at", dateRange.from.toISOString());
      }

      const { data, error } = await query.order("activated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const isLoading = loadingPackages || loadingUserAddons || loadingSubscriptions;

  // Calculate stats
  const totalAddonMRR = customerSubscriptions?.reduce((acc, sub) => acc + (sub.locked_price || 0), 0) || 0;
  const totalActiveSubscriptions = customerSubscriptions?.length || 0;
  const uniqueOrganizations = new Set(customerSubscriptions?.map(s => s.organization_id)).size;

  // Group by addon package
  const addonStats = addonPackages?.map(pkg => {
    const subs = customerSubscriptions?.filter(s => s.addon_package_id === pkg.id) || [];
    return {
      name: pkg.name,
      count: subs.length,
      mrr: subs.reduce((acc, s) => acc + (s.locked_price || 0), 0),
    };
  }).sort((a, b) => b.mrr - a.mrr) || [];

  // Billing status distribution
  const billingStats = customerSubscriptions?.reduce((acc, sub) => {
    const status = sub.billing_status || "pending";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  const billingData = Object.entries(billingStats).map(([status, count]) => ({
    name: status === "billed" ? t('reports.addons.invoiced') : t('reports.addons.pending'),
    value: count,
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.languagePackageMrr')}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalAddonMRR, i18n.language)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.activeSubscriptions')}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalActiveSubscriptions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('reports.organization')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueOrganizations}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('addonPackages.title')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{addonPackages?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* MRR per Addon */}
        <Card>
          <CardHeader>
            <CardTitle>{t('reports.mrrPerSubscription')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={addonStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `${value} ${currencySuffix}`} />
                  <Tooltip formatter={(value) => [`${value} ${currencySuffix}`, "MRR"]} />
                  <Bar dataKey="mrr" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Billing Status */}
        <Card>
          <CardHeader>
            <CardTitle>{t('reports.invoiceStatus')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={billingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {billingData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions Table */}
      <Card>
        <CardHeader>
            <CardTitle>{t('reports.languagePackageSubscriptions')}</CardTitle>
          <CardDescription>
            {totalActiveSubscriptions} {t('reports.activeSubscriptions')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {customerSubscriptions && customerSubscriptions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('reports.organization')}</TableHead>
                  <TableHead>{t('billingQueue.product')}</TableHead>
                  <TableHead>{t('reports.activatedDate')}</TableHead>
                  <TableHead>{t('reports.invoiceStatus')}</TableHead>
                  <TableHead className="text-right">{t('reports.pricePerMonth')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerSubscriptions.slice(0, 20).map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">
                      {sub.organization?.name || "-"}
                    </TableCell>
                    <TableCell>{sub.addon_package?.name || "-"}</TableCell>
                    <TableCell>
                      {sub.activated_at
                        ? format(new Date(sub.activated_at), "d. MMM yyyy", { locale: dateLocale })
                        : "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={sub.billing_status === "billed" ? "default" : "secondary"}>
                        {sub.billing_status === "billed" ? t('reports.addons.invoiced') : t('reports.addons.pending')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(sub.locked_price || 0, i18n.language)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('reports.noSubscriptions')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
