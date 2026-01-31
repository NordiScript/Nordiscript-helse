import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  Calendar,
  Mail,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Receipt,
} from "lucide-react";
import { FikenPreviewDialog } from "./FikenPreviewDialog";
import { InvoiceStatusActions } from "./InvoiceStatusActions";
import { InvoiceItemsTable } from "./InvoiceItemsTable";
import { format, parseISO } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";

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

interface InvoiceLine {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  vat_rate: number;
  net_amount: number;
  vat_amount: number;
  gross_amount: number;
  product_code: string | null;
  line_order: number;
}

interface InvoiceDetailDialogProps {
  invoice: Invoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusUpdate: () => void;
}

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled" | "partially_paid" | "credited";

export const useInvoiceStatusConfig = () => {
  const { t } = useSuperadminT();
  
  const statusConfig: Record<InvoiceStatus, { label: string; icon: typeof Receipt; className: string }> = {
    draft: { label: t("invoices.status.draft"), icon: FileText, className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
    sent: { label: t("invoices.status.sent"), icon: Clock, className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
    paid: { label: t("invoices.status.paid"), icon: CheckCircle, className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
    overdue: { label: t("invoices.status.overdue"), icon: AlertCircle, className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
    cancelled: { label: t("invoices.status.cancelled"), icon: AlertCircle, className: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400" },
    partially_paid: { label: t("invoices.status.partiallyPaid"), icon: Clock, className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
    credited: { label: t("invoices.status.credited"), icon: FileText, className: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  };
  
  return statusConfig;
};

export const InvoiceDetailDialog = ({
  invoice,
  open,
  onOpenChange,
  onStatusUpdate,
}: InvoiceDetailDialogProps) => {
  const { t, i18n } = useSuperadminT();
  const [fikenPreviewOpen, setFikenPreviewOpen] = useState(false);
  const statusConfig = useInvoiceStatusConfig();

  const dateLocale = i18n.language === "en" ? enUS : i18n.language === "sv" ? sv : nb;

  // Fetch invoice lines
  const { data: invoiceLines, isLoading: linesLoading } = useQuery({
    queryKey: ["invoice-lines", invoice?.id],
    queryFn: async () => {
      if (!invoice?.id) return [];
      const { data, error } = await supabase
        .from("invoice_lines")
        .select("*")
        .eq("invoice_id", invoice.id)
        .order("line_order", { ascending: true });

      if (error) throw error;
      return (data || []) as InvoiceLine[];
    },
    enabled: !!invoice?.id && open,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("nb-NO", {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  if (!invoice) return null;

  const status = (invoice.status as InvoiceStatus) || "draft";
  const config = statusConfig[status] || statusConfig.draft;
  const StatusIcon = config.icon;
  const remainingAmount = (invoice.gross_amount || 0) - (invoice.paid_amount || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              {t("invoices.invoice")} {invoice.invoice_number}
            </DialogTitle>
            <Badge className={config.className} variant="secondary">
              <StatusIcon className="h-3 w-3 mr-1" />
              {config.label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                {t("invoices.customer")}
              </h3>
              <div className="text-sm space-y-1">
                <p className="font-medium">{invoice.organization?.name || invoice.customer_name}</p>
                <p className="text-muted-foreground">
                  {invoice.organization?.customer_number && `${t("invoices.customerNumber")}: ${invoice.organization.customer_number}`}
                </p>
                {invoice.customer_email && (
                  <p className="flex items-center gap-1 text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {invoice.customer_email}
                  </p>
                )}
                {invoice.customer_address && (
                  <p className="text-muted-foreground whitespace-pre-line">{invoice.customer_address}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {t("invoices.dates")}
              </h3>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("invoices.invoiceDate")}:</span>
                  <span>{format(parseISO(invoice.issue_date), "d. MMMM yyyy", { locale: dateLocale })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("invoices.dueDate")}:</span>
                  <span className={status === "overdue" ? "text-red-600 font-medium" : ""}>
                    {format(parseISO(invoice.due_date), "d. MMMM yyyy", { locale: dateLocale })}
                  </span>
                </div>
                {invoice.paid_date && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t("invoices.paidOn")}:</span>
                    <span className="text-green-600">
                      {format(parseISO(invoice.paid_date), "d. MMMM yyyy", { locale: dateLocale })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* References */}
          {(invoice.invoice_reference || invoice.our_reference) && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                {invoice.invoice_reference && (
                  <div>
                    <span className="text-muted-foreground">{t("invoices.theirRef")}:</span>{" "}
                    <span>{invoice.invoice_reference}</span>
                  </div>
                )}
                {invoice.our_reference && (
                  <div>
                    <span className="text-muted-foreground">{t("invoices.ourRef")}:</span>{" "}
                    <span>{invoice.our_reference}</span>
                  </div>
                )}
              </div>
            </>
          )}

          <Separator />

          {/* Invoice Lines */}
          <div>
            <h3 className="font-semibold mb-3">{t("invoices.invoiceLines")}</h3>
            <InvoiceItemsTable
              invoiceLines={invoiceLines}
              isLoading={linesLoading}
              formatCurrency={formatCurrency}
            />
          </div>

          <Separator />

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("invoices.net")}:</span>
                <span>{formatCurrency(invoice.net_amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("invoices.vatAmount")}:</span>
                <span>{formatCurrency(invoice.vat_amount)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base">
                <span>{t("invoices.total")}:</span>
                <span>{formatCurrency(invoice.gross_amount)}</span>
              </div>
              {invoice.paid_amount && invoice.paid_amount > 0 && (
                <>
                  <div className="flex justify-between text-green-600">
                    <span>{t("invoices.paidAmount")}:</span>
                    <span>- {formatCurrency(invoice.paid_amount)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>{t("invoices.remaining")}:</span>
                    <span className={remainingAmount > 0 ? "text-amber-600" : "text-green-600"}>
                      {formatCurrency(remainingAmount)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">{t("invoices.notes")}</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{invoice.notes}</p>
              </div>
            </>
          )}

          <Separator />

          {/* Status Actions */}
          <InvoiceStatusActions
            invoice={invoice}
            onStatusUpdate={onStatusUpdate}
            onFikenPreviewOpen={() => setFikenPreviewOpen(true)}
          />
        </div>

        {/* Fiken Preview Dialog */}
        <FikenPreviewDialog
          invoice={invoice}
          invoiceLines={invoiceLines || []}
          organization={invoice.organization || null}
          open={fikenPreviewOpen}
          onOpenChange={setFikenPreviewOpen}
        />
      </DialogContent>
    </Dialog>
  );
};
