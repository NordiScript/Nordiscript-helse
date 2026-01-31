import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FileText, 
  Download, 
  Search, 
  Receipt,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Building2,
  TrendingUp,
  Eye,
  RefreshCw,
  Calendar,
  ChevronsUpDown,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { format, isAfter, parseISO, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { toast } from "sonner";
import { InvoiceDetailDialog } from "@/components/superadmin/InvoiceDetailDialog";
import { CreateInvoiceDialog } from "@/components/superadmin/CreateInvoiceDialog";
import { BillingQueue } from "@/components/superadmin/BillingQueue";

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled" | "partially_paid" | "credited";

interface Invoice {
  id: string;
  invoice_number: string;
  organization_id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_address: string | null;
  invoice_reference: string | null;
  our_reference: string | null;
  issue_date: string;
  due_date: string;
  status: string;
  net_amount: number;
  vat_amount: number;
  gross_amount: number;
  paid_amount: number | null;
  paid_date: string | null;
  notes: string | null;
  fiken_id: string | null;
  created_at: string;
  updated_at: string;
  organization?: {
    id: string;
    name: string;
    customer_number: string | null;
    organization_number?: string | null;
    invoice_email?: string | null;
    billing_address?: string | null;
  };
  document?: {
    id: string;
    file_name: string;
    file_path: string;
  } | null;
}

const statusIconConfig: Record<InvoiceStatus, { icon: typeof Receipt; className: string }> = {
  draft: { icon: FileText, className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
  sent: { icon: Clock, className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  paid: { icon: CheckCircle, className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  overdue: { icon: AlertCircle, className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  cancelled: { icon: AlertCircle, className: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400" },
  partially_paid: { icon: Clock, className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  credited: { icon: FileText, className: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
};

const SuperAdminInvoices = () => {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const dateLocale = i18n.language === 'sv' ? sv : i18n.language === 'en' ? enUS : nb;

  // Fetch all invoices across all organizations
  const { data: invoices, isLoading, refetch } = useQuery({
    queryKey: ["superadmin-invoices"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select(`
          *,
          organization:organizations(id, name, customer_number, organization_number, invoice_email, billing_address),
          document:organization_documents(id, file_name, file_path)
        `)
        .order("issue_date", { ascending: false });

      if (error) throw error;
      return (data || []) as Invoice[];
    },
  });

  // Update overdue status mutation
  const updateOverdueMutation = useMutation({
    mutationFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from("invoices")
        .update({ status: "overdue" })
        .eq("status", "sent")
        .lt("due_date", today)
        .select();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      if (data && data.length > 0) {
        toast.success(t("invoicesPage.invoicesMarkedOverdue", { count: data.length }));
        queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
      } else {
        toast.info(t("invoicesPage.noInvoicesToUpdate"));
      }
    },
    onError: () => {
      toast.error(t("invoicesPage.couldNotUpdateOverdue"));
    },
  });

  // Calculate comprehensive stats
  const stats = {
    total: invoices?.length || 0,
    draft: invoices?.filter(i => i.status === "draft").length || 0,
    sent: invoices?.filter(i => i.status === "sent").length || 0,
    paid: invoices?.filter(i => i.status === "paid").length || 0,
    overdue: invoices?.filter(i => i.status === "overdue").length || 0,
    partiallyPaid: invoices?.filter(i => i.status === "partially_paid").length || 0,
    totalAmount: invoices?.reduce((sum, i) => sum + (i.gross_amount || 0), 0) || 0,
    paidAmount: invoices?.filter(i => i.status === "paid").reduce((sum, i) => sum + (i.paid_amount || i.gross_amount || 0), 0) || 0,
    outstandingAmount: invoices?.filter(i => !["paid", "cancelled", "credited"].includes(i.status))
      .reduce((sum, i) => sum + ((i.gross_amount || 0) - (i.paid_amount || 0)), 0) || 0,
    overdueAmount: invoices?.filter(i => i.status === "overdue")
      .reduce((sum, i) => sum + ((i.gross_amount || 0) - (i.paid_amount || 0)), 0) || 0,
  };

  // This month stats
  const thisMonthStart = startOfMonth(new Date());
  const thisMonthEnd = endOfMonth(new Date());
  const lastMonthStart = startOfMonth(subMonths(new Date(), 1));
  const lastMonthEnd = endOfMonth(subMonths(new Date(), 1));

  const thisMonthInvoices = invoices?.filter(i => {
    const issueDate = parseISO(i.issue_date);
    return issueDate >= thisMonthStart && issueDate <= thisMonthEnd;
  }) || [];

  const lastMonthInvoices = invoices?.filter(i => {
    const issueDate = parseISO(i.issue_date);
    return issueDate >= lastMonthStart && issueDate <= lastMonthEnd;
  }) || [];

  const thisMonthTotal = thisMonthInvoices.reduce((sum, i) => sum + (i.gross_amount || 0), 0);
  const lastMonthTotal = lastMonthInvoices.reduce((sum, i) => sum + (i.gross_amount || 0), 0);
  const monthlyGrowth = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  // Filter invoices
  const filteredInvoices = invoices?.filter(invoice => {
    // Search filter
    const matchesSearch = 
      invoice.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.organization?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.organization?.customer_number?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    
    // Period filter
    let matchesPeriod = true;
    if (periodFilter !== "all") {
      const issueDate = parseISO(invoice.issue_date);
      if (periodFilter === "this_month") {
        matchesPeriod = issueDate >= thisMonthStart && issueDate <= thisMonthEnd;
      } else if (periodFilter === "last_month") {
        matchesPeriod = issueDate >= lastMonthStart && issueDate <= lastMonthEnd;
      } else if (periodFilter === "overdue") {
        matchesPeriod = invoice.status === "overdue" || 
          (invoice.status === "sent" && isAfter(new Date(), parseISO(invoice.due_date)));
      }
    }
    
    return matchesSearch && matchesStatus && matchesPeriod;
  }) || [];

  const handleDownloadPdf = async (invoice: Invoice) => {
    if (!invoice.document?.file_path) {
      toast.error(t("invoicesPage.noPdfAvailable"));
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from("organization-documents")
        .download(invoice.document.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = invoice.document.file_name || `faktura-${invoice.invoice_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(t("invoicesPage.invoiceDownloaded"));
    } catch (error) {
      console.error("Download error:", error);
      toast.error(t("invoicesPage.couldNotDownload"));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("nb-NO", {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setDetailDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("invoicesPage.title")}</h1>
          <p className="text-muted-foreground">
            {t("invoicesPage.subtitle")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => updateOverdueMutation.mutate()}
            disabled={updateOverdueMutation.isPending}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${updateOverdueMutation.isPending ? 'animate-spin' : ''}`} />
            {t("invoicesPage.updateOverdue")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {t("invoicesPage.refresh")}
          </Button>
          <Button
            size="sm"
            onClick={() => setCreateDialogOpen(true)}
          >
            <Receipt className="h-4 w-4 mr-2" />
            {t("invoicesPage.newInvoice")}
          </Button>
        </div>
      </div>

      {/* Billing Queue - Fakturakø */}
      <Collapsible defaultOpen={false} className="space-y-2">
        <div className="flex items-center justify-between">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 p-0 h-auto hover:bg-transparent">
              <ChevronsUpDown className="h-4 w-4" />
              <h2 className="text-lg font-semibold">{t("invoicesPage.billingQueue")}</h2>
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <BillingQueue />
        </CollapsibleContent>
      </Collapsible>
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.totalInvoiced")}</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
            <p className="text-xs text-muted-foreground">{t("invoicesPage.totalInvoices", { count: stats.total })}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.paid")}</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paidAmount)}</div>
            <p className="text-xs text-muted-foreground">{t("invoicesPage.paidInvoices", { count: stats.paid })}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.outstanding")}</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.outstandingAmount)}</div>
            <p className="text-xs text-muted-foreground">{t("invoicesPage.pendingCount", { count: stats.sent + stats.partiallyPaid })}</p>
          </CardContent>
        </Card>

        <Card className={stats.overdue > 0 ? "border-red-200 dark:border-red-900/50" : ""}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.overdue")}</CardTitle>
            <AlertCircle className={`h-4 w-4 ${stats.overdue > 0 ? "text-red-600" : "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.overdue > 0 ? "text-red-600" : ""}`}>
              {formatCurrency(stats.overdueAmount)}
            </div>
            <p className="text-xs text-muted-foreground">{t("invoicesPage.overdueInvoices", { count: stats.overdue })}</p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.thisMonth")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(thisMonthTotal)}</div>
            <div className="flex items-center text-xs">
              <TrendingUp className={`h-3 w-3 mr-1 ${monthlyGrowth >= 0 ? "text-green-600" : "text-red-600"}`} />
              <span className={monthlyGrowth >= 0 ? "text-green-600" : "text-red-600"}>
                {monthlyGrowth >= 0 ? "+" : ""}{monthlyGrowth.toFixed(1)}% {t("invoicesPage.fromLastMonth")}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.invoiceStatus")}</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("invoicesPage.draft")}:</span>
                <span className="font-medium">{stats.draft}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("invoicesPage.sent")}:</span>
                <span className="font-medium">{stats.sent}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("invoicesPage.partiallyPaid")}:</span>
                <span className="font-medium">{stats.partiallyPaid}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("invoicesPage.paymentRate")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.total > 0 ? ((stats.paid / stats.total) * 100).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              {t("invoicesPage.paidOfTotal", { paid: stats.paid, total: stats.total })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {t("invoicesPage.allInvoices")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("invoicesPage.searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t("invoicesPage.allStatuses")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("invoicesPage.allStatuses")}</SelectItem>
                <SelectItem value="draft">{t("invoicesPage.status.draft")}</SelectItem>
                <SelectItem value="sent">{t("invoicesPage.status.sent")}</SelectItem>
                <SelectItem value="paid">{t("invoicesPage.status.paid")}</SelectItem>
                <SelectItem value="overdue">{t("invoicesPage.status.overdue")}</SelectItem>
                <SelectItem value="partially_paid">{t("invoicesPage.status.partially_paid")}</SelectItem>
                <SelectItem value="cancelled">{t("invoicesPage.status.cancelled")}</SelectItem>
                <SelectItem value="credited">{t("invoicesPage.status.credited")}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t("invoicesPage.allPeriods")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("invoicesPage.allPeriods")}</SelectItem>
                <SelectItem value="this_month">{t("invoicesPage.thisMonth")}</SelectItem>
                <SelectItem value="last_month">{t("invoicesPage.lastMonth")}</SelectItem>
                <SelectItem value="overdue">{t("invoicesPage.onlyOverdue")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t("invoicesPage.noInvoicesFound")}</p>
              {(searchQuery || statusFilter !== "all" || periodFilter !== "all") && (
                <Button
                  variant="link"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setPeriodFilter("all");
                  }}
                >
                  {t("invoicesPage.resetFilters")}
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="text-sm text-muted-foreground mb-2">
                {t("invoicesPage.showingOfTotal", { shown: filteredInvoices.length, total: invoices?.length || 0 })}
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("invoicesPage.invoiceNo")}</TableHead>
                      <TableHead>{t("invoicesPage.customer")}</TableHead>
                      <TableHead>{t("invoicesPage.date")}</TableHead>
                      <TableHead>{t("invoicesPage.dueDate")}</TableHead>
                      <TableHead>{t("invoicesPage.status")}</TableHead>
                      <TableHead className="text-right">{t("invoicesPage.amount")}</TableHead>
                      <TableHead className="text-right">{t("invoicesPage.paidAmount")}</TableHead>
                      <TableHead className="text-right">{t("invoicesPage.actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.map((invoice) => {
                      const status = (invoice.status as InvoiceStatus) || "draft";
                      const config = statusIconConfig[status] || statusIconConfig.draft;
                      const StatusIcon = config.icon;
                      const isOverdue = invoice.status === "sent" && isAfter(new Date(), parseISO(invoice.due_date));

                      return (
                        <TableRow 
                          key={invoice.id}
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          <TableCell className="font-medium">
                            {invoice.invoice_number}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{invoice.organization?.name || invoice.customer_name || "-"}</div>
                              <div className="text-xs text-muted-foreground">
                                {invoice.organization?.customer_number}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {invoice.issue_date
                              ? format(parseISO(invoice.issue_date), "d. MMM yyyy", { locale: dateLocale })
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                              {invoice.due_date
                                ? format(parseISO(invoice.due_date), "d. MMM yyyy", { locale: dateLocale })
                                : "-"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge className={isOverdue && status === "sent" ? statusIconConfig.overdue.className : config.className} variant="secondary">
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {isOverdue && status === "sent" ? t("invoicesPage.status.overdue") : t(`invoicesPage.status.${status}`)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(invoice.gross_amount || 0)}
                          </TableCell>
                          <TableCell className="text-right">
                            {invoice.paid_amount ? formatCurrency(invoice.paid_amount) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleViewInvoice(invoice)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {invoice.document && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDownloadPdf(invoice)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Invoice Detail Dialog */}
      <InvoiceDetailDialog
        invoice={selectedInvoice}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onStatusUpdate={() => {
          queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
        }}
      />

      {/* Create Invoice Dialog */}
      <CreateInvoiceDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
        }}
      />
    </div>
  );
};

export default SuperAdminInvoices;
