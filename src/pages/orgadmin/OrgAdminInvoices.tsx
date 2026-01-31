import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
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
} from "lucide-react";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/useLanguage";

const dateLocales: Record<string, typeof nb> = { no: nb, en: enUS, sv: sv };

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

const OrgAdminInvoices = () => {
  const { t, i18n } = useTranslation();
  const { currentLanguage } = useLanguage();
  const dateLocale = dateLocales[i18n.language] || dateLocales[currentLanguage.code] || nb;
  const { organization } = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const statusConfig: Record<InvoiceStatus, { label: string; icon: typeof Receipt; className: string }> = {
    draft: { label: t('orgAdmin.invoices.draft'), icon: FileText, className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
    sent: { label: t('orgAdmin.invoices.sent'), icon: Clock, className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    paid: { label: t('orgAdmin.invoices.paid'), icon: CheckCircle, className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
    overdue: { label: t('orgAdmin.invoices.overdue'), icon: AlertCircle, className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    cancelled: { label: t('orgAdmin.invoices.cancelled'), icon: AlertCircle, className: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400" },
  };

  // Fetch invoices for the organization
  const { data: invoices, isLoading: loadingInvoices } = useQuery({
    queryKey: ["org-invoices", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return [];
      
      const { data, error } = await supabase
        .from("invoices")
        .select(`
          *,
          document:organization_documents(id, file_name, file_path)
        `)
        .eq("organization_id", organization.id)
        .order("issue_date", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!organization?.id,
  });

  // Calculate summary stats
  const stats = {
    total: invoices?.length || 0,
    paid: invoices?.filter(i => i.status === "paid").length || 0,
    pending: invoices?.filter(i => ["sent", "draft"].includes(i.status)).length || 0,
    overdue: invoices?.filter(i => i.status === "overdue").length || 0,
    totalAmount: invoices?.reduce((sum, i) => sum + (i.gross_amount || 0), 0) || 0,
    paidAmount: invoices?.filter(i => i.status === "paid").reduce((sum, i) => sum + (i.paid_amount || i.gross_amount || 0), 0) || 0,
    outstandingAmount: invoices?.filter(i => i.status !== "paid" && i.status !== "cancelled").reduce((sum, i) => sum + (i.gross_amount || 0), 0) || 0,
  };

  // Filter invoices
  const filteredInvoices = invoices?.filter(invoice => {
    const matchesSearch = 
      invoice.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.customer_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const handleDownloadPdf = async (invoice: { document?: { file_path?: string; file_name?: string } | null; invoice_number?: string }) => {
    if (!invoice.document?.file_path) {
      toast.error(t('orgAdmin.invoices.noPdfAvailable'));
      return;
    }

    try {
      const { data, error } = await supabase.storage
        .from("organization-documents")
        .download(invoice.document.file_path);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = invoice.document.file_name || `faktura-${invoice.invoice_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(t('orgAdmin.invoices.invoiceDownloaded'));
    } catch (error) {
      console.error("Download error:", error);
      toast.error(t('orgAdmin.invoices.downloadError'));
    }
  };

  const formatCurrency = (amount: number) => {
    const locale = i18n.language === 'en' ? 'en-GB' : i18n.language === 'sv' ? 'sv-SE' : 'nb-NO';
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loadingInvoices) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('orgAdmin.invoices.title')}</h1>
        <p className="text-muted-foreground">
          {t('orgAdmin.invoices.description')}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('orgAdmin.invoices.totalInvoiced')}</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
            <p className="text-xs text-muted-foreground">{stats.total} {t('orgAdmin.invoices.invoicesCount')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('orgAdmin.invoices.paid')}</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paidAmount)}</div>
            <p className="text-xs text-muted-foreground">{stats.paid} {t('orgAdmin.invoices.invoicesCount')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('orgAdmin.invoices.outstanding')}</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(stats.outstandingAmount)}</div>
            <p className="text-xs text-muted-foreground">{stats.pending} {t('orgAdmin.invoices.pending')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('orgAdmin.invoices.overdue')}</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
            <p className="text-xs text-muted-foreground">{t('orgAdmin.invoices.invoicesCount')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('orgAdmin.invoices.invoiceOverview')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('orgAdmin.invoices.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder={t('orgAdmin.invoices.filterStatus')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('orgAdmin.invoices.allStatuses')}</SelectItem>
                <SelectItem value="draft">{t('orgAdmin.invoices.draft')}</SelectItem>
                <SelectItem value="sent">{t('orgAdmin.invoices.sent')}</SelectItem>
                <SelectItem value="paid">{t('orgAdmin.invoices.paid')}</SelectItem>
                <SelectItem value="overdue">{t('orgAdmin.invoices.overdue')}</SelectItem>
                <SelectItem value="cancelled">{t('orgAdmin.invoices.cancelled')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredInvoices.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t('orgAdmin.invoices.noInvoices')}</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('orgAdmin.invoices.invoiceNumber')}</TableHead>
                    <TableHead>{t('orgAdmin.invoices.date')}</TableHead>
                    <TableHead>{t('orgAdmin.invoices.dueDate')}</TableHead>
                    <TableHead>{t('orgAdmin.invoices.status')}</TableHead>
                    <TableHead className="text-right">{t('orgAdmin.invoices.amount')}</TableHead>
                    <TableHead className="text-right">{t('orgAdmin.invoices.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => {
                    const status = (invoice.status as InvoiceStatus) || "draft";
                    const config = statusConfig[status] || statusConfig.draft;
                    const StatusIcon = config.icon;

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">
                          {invoice.invoice_number}
                        </TableCell>
                        <TableCell>
                          {invoice.issue_date
                            ? format(new Date(invoice.issue_date), "d. MMM yyyy", { locale: dateLocale })
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {invoice.due_date
                            ? format(new Date(invoice.due_date), "d. MMM yyyy", { locale: dateLocale })
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge className={config.className} variant="secondary">
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(invoice.gross_amount || 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {invoice.document ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadPdf(invoice)}
                                className="gap-1"
                              >
                                <Download className="h-4 w-4" />
                                <span className="hidden sm:inline">PDF</span>
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {t('orgAdmin.invoices.noPdf')}
                              </span>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OrgAdminInvoices;