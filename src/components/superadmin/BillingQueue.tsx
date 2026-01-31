import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Receipt, Check, Download, RefreshCw, FileText, Building2, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import { format, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { GenerateInvoiceFromQueueDialog } from "./GenerateInvoiceFromQueueDialog";

const dateLocales: Record<string, Locale> = { no: nb, en: enGB, sv: sv };

interface BillingQueueItem {
  id: string;
  organization_id: string;
  pricing_plan_id: string | null;
  addon_package_id: string | null;
  status: string;
  billing_status: string | null;
  locked_price: number | null;
  billing_ready_at: string | null;
  synced_at: string | null;
  fiken_invoice_id: string | null;
  activated_at: string | null;
  organization: {
    id: string;
    name: string;
    customer_number: string | null;
    organization_number: string | null;
    invoice_email: string | null;
  };
  pricing_plan: {
    id: string;
    name: string;
  } | null;
  addon_package: {
    id: string;
    name: string;
  } | null;
}

type BillingStatusFilter = "pending" | "synced" | "billed" | "all";

export const BillingQueue = () => {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = dateLocales[i18n.language] || nb;
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<BillingStatusFilter>("pending");
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);

  // Fetch billing queue items
  const { data: billingItems, isLoading, refetch } = useQuery({
    queryKey: ["billing-queue", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("customer_subscriptions")
        .select(`
          id,
          organization_id,
          pricing_plan_id,
          addon_package_id,
          status,
          billing_status,
          locked_price,
          billing_ready_at,
          synced_at,
          fiken_invoice_id,
          activated_at,
          organization:organizations!inner (
            id,
            name,
            customer_number,
            organization_number,
            invoice_email
          ),
          pricing_plan:pricing_plans (
            id,
            name
          ),
          addon_package:addon_packages (
            id,
            name
          )
        `)
        .not("billing_status", "is", null);

      if (statusFilter !== "all") {
        query = query.eq("billing_status", statusFilter);
      }

      query = query.order("billing_ready_at", { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as BillingQueueItem[];
    },
  });

  // Mark as synced mutation
  const markAsSyncedMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const { error } = await supabase
        .from("customer_subscriptions")
        .update({
          billing_status: "synced",
          synced_at: new Date().toISOString(),
        })
        .eq("id", subscriptionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing-queue"] });
      toast.success(t('billingQueue.markedAsSynced'));
    },
    onError: (error: Error) => {
      console.error("Error marking as synced:", error);
      toast.error(t(getErrorMessage(error, "subscription")));
    },
  });

  // Mark as billed mutation
  const markAsBilledMutation = useMutation({
    mutationFn: async ({ subscriptionId, fikenInvoiceId }: { subscriptionId: string; fikenInvoiceId?: string }) => {
      const { error } = await supabase
        .from("customer_subscriptions")
        .update({
          billing_status: "billed",
          fiken_invoice_id: fikenInvoiceId || null,
        })
        .eq("id", subscriptionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billing-queue"] });
      toast.success(t('billingQueue.markedAsBilled'));
    },
    onError: (error: Error) => {
      console.error("Error marking as billed:", error);
      toast.error(t(getErrorMessage(error, "invoice")));
    },
  });

  // Export to CSV
  const exportToCSV = () => {
    if (!billingItems || billingItems.length === 0) {
      toast.error(t('billingQueue.noDataToExport'));
      return;
    }

    const headers = [
      t('billingQueue.customerNo'),
      t('billingQueue.customer'),
      t('billingQueue.orgNumber'),
      t('billingQueue.invoiceEmail'),
      t('billingQueue.product'),
      t('billingQueue.type'),
      t('billingQueue.amount'),
      t('billingQueue.date'),
      t('common.status'),
    ];

    const rows = billingItems.map((item) => [
      item.organization.customer_number || "",
      item.organization.name,
      item.organization.organization_number || "",
      item.organization.invoice_email || "",
      item.pricing_plan?.name || item.addon_package?.name || t('common.unknown'),
      item.pricing_plan ? t('billingQueue.subscription') : t('billingQueue.addonPackage'),
      item.locked_price?.toString() || "0",
      item.billing_ready_at
        ? format(new Date(item.billing_ready_at), "yyyy-MM-dd", { locale: dateLocale })
        : "",
      item.billing_status || "",
    ]);

    const csvContent = [
      headers.join(";"),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(";")),
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `billing-queue-${format(new Date(), "yyyy-MM-dd")}.csv`);
    link.click();
    URL.revokeObjectURL(url);
    toast.success(t('billingQueue.csvExported'));
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">{t('billingQueue.pending')}</Badge>;
      case "synced":
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20">{t('billingQueue.synced')}</Badge>;
      case "billed":
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">{t('billingQueue.billed')}</Badge>;
      case "cancelled":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">{t('billingQueue.cancelled')}</Badge>;
      default:
        return <Badge variant="outline">{t('common.unknown')}</Badge>;
    }
  };

  const pendingCount = billingItems?.filter((i) => i.billing_status === "pending").length || 0;

  if (isLoading) {
    return (
      <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                {t('billingQueue.title')}
                {pendingCount > 0 && (
                  <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                    {pendingCount} {t('billingQueue.waiting')}
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {t('billingQueue.subtitle')}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              {t('common.refresh')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={exportToCSV}
              className="gap-2"
              disabled={!billingItems || billingItems.length === 0}
            >
              <Download className="h-4 w-4" />
              {t('common.exportCsv')}
            </Button>
            <Button
              size="sm"
              onClick={() => setGenerateDialogOpen(true)}
              className="gap-2"
              disabled={pendingCount === 0}
            >
              <FileSpreadsheet className="h-4 w-4" />
              {t('billingQueue.generateInvoices')}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filter buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={statusFilter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("pending")}
          >
            {t('billingQueue.pending')}
          </Button>
          <Button
            variant={statusFilter === "synced" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("synced")}
          >
            {t('billingQueue.synced')}
          </Button>
          <Button
            variant={statusFilter === "billed" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("billed")}
          >
            {t('billingQueue.billed')}
          </Button>
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("all")}
          >
            {t('common.all')}
          </Button>
        </div>

        {/* Billing queue table */}
        {billingItems && billingItems.length > 0 ? (
          <div className="rounded-xl border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>{t('billingQueue.customer')}</TableHead>
                  <TableHead>{t('billingQueue.product')}</TableHead>
                  <TableHead className="text-right">{t('billingQueue.amount')}</TableHead>
                  <TableHead>{t('billingQueue.date')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead className="text-right">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billingItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">{item.organization.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.organization.customer_number || t('billingQueue.noCustomerNo')}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm">
                            {item.pricing_plan?.name || item.addon_package?.name || t('common.unknown')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.pricing_plan ? t('billingQueue.subscription') : t('billingQueue.addonPackage')}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-semibold">
                        {item.locked_price?.toLocaleString("nb-NO") || 0} {t('common.currencySuffix')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {item.billing_ready_at
                          ? format(new Date(item.billing_ready_at), "d. MMM yyyy", { locale: dateLocale })
                          : "-"}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.billing_status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {item.billing_status === "pending" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsSyncedMutation.mutate(item.id)}
                              disabled={markAsSyncedMutation.isPending}
                              className="h-8 gap-1"
                            >
                              <RefreshCw className="h-3 w-3" />
                              {t('billingQueue.markAsSynced')}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsBilledMutation.mutate({ subscriptionId: item.id })}
                              disabled={markAsBilledMutation.isPending}
                              className="h-8 gap-1 text-emerald-600 hover:text-emerald-700"
                            >
                              <Check className="h-3 w-3" />
                              {t('billingQueue.markAsBilled')}
                            </Button>
                          </>
                        )}
                        {item.billing_status === "synced" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => markAsBilledMutation.mutate({ subscriptionId: item.id })}
                            disabled={markAsBilledMutation.isPending}
                            className="h-8 gap-1 text-emerald-600 hover:text-emerald-700"
                          >
                            <Check className="h-3 w-3" />
                            {t('billingQueue.markAsBilled')}
                          </Button>
                        )}
                        {item.billing_status === "billed" && item.fiken_invoice_id && (
                          <span className="text-xs text-muted-foreground">
                            {t('billingQueue.fikenId')}: {item.fiken_invoice_id}
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">{t('billingQueue.noItemsInQueue')}</p>
          </div>
        )}

        {/* Summary stats */}
        {billingItems && billingItems.length > 0 && statusFilter === "pending" && (
          <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {t('billingQueue.totalPendingItems', { count: billingItems.length })}
              </span>
              <span className="text-lg font-semibold">
                {t('billingQueue.sum')}: {billingItems.reduce((acc, item) => acc + (item.locked_price || 0), 0).toLocaleString("nb-NO")} {t('common.currencySuffix')}
              </span>
            </div>
          </div>
        )}
      </CardContent>

      {/* Generate Invoice Dialog */}
      <GenerateInvoiceFromQueueDialog
        open={generateDialogOpen}
        onOpenChange={setGenerateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["billing-queue"] });
        }}
      />
    </Card>
  );
};
