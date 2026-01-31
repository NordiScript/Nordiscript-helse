import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  FileJson,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import { useSuperadminT } from "@/hooks/useSuperadminT";

interface Organization {
  id: string;
  name: string;
  customer_number: string | null;
  organization_number?: string | null;
  invoice_email?: string | null;
  billing_address?: string | null;
}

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
  organization?: Organization;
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

interface FikenPreviewDialogProps {
  invoice: Invoice | null;
  invoiceLines: InvoiceLine[];
  organization: Organization | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Fiken VAT codes mapping
const vatCodeMapping: Record<number, string> = {
  0: "EXEMPT",
  25: "HIGH",
  15: "MEDIUM",
  12: "LOW",
};

export const FikenPreviewDialog = ({
  invoice,
  invoiceLines,
  organization,
  open,
  onOpenChange,
}: FikenPreviewDialogProps) => {
  const { t } = useSuperadminT();
  const [copied, setCopied] = useState(false);

  // Validate invoice for Fiken
  const validation = useMemo((): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!invoice) {
      return { isValid: false, errors: [t("fiken.validation.noInvoice")], warnings };
    }

    // Required fields
    if (!organization?.organization_number) {
      errors.push(t("fiken.validation.orgNumberMissing"));
    } else if (!/^\d{9}$/.test(organization.organization_number.replace(/\s/g, ""))) {
      errors.push(t("fiken.validation.orgNumberFormat"));
    }

    if (!invoice.invoice_number) {
      errors.push(t("fiken.validation.invoiceNumberMissing"));
    }

    if (!invoice.issue_date) {
      errors.push(t("fiken.validation.issueDateMissing"));
    }

    if (!invoice.due_date) {
      errors.push(t("fiken.validation.dueDateMissing"));
    }

    if (!invoiceLines || invoiceLines.length === 0) {
      errors.push(t("fiken.validation.noLines"));
    }

    // Warnings
    if (!organization?.invoice_email && !invoice.customer_email) {
      warnings.push(t("fiken.validation.emailMissing"));
    }

    if (!organization?.billing_address && !invoice.customer_address) {
      warnings.push(t("fiken.validation.addressMissing"));
    }

    if (invoice.status === "draft") {
      warnings.push(t("fiken.validation.isDraft"));
    }

    if (!invoice.our_reference) {
      warnings.push(t("fiken.validation.noOurRef"));
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }, [invoice, invoiceLines, organization, t]);

  // Generate Fiken-compatible JSON
  const fikenJson = useMemo(() => {
    if (!invoice || !organization) return null;

    // Build invoice lines in Fiken format
    const lines = invoiceLines.map((line, index) => ({
      productId: null, // Optional - can be linked to Fiken product
      quantity: line.quantity,
      unitPrice: Math.round(line.unit_price * 100), // Fiken uses øre (cents)
      vatType: vatCodeMapping[line.vat_rate] || "HIGH",
      discount: 0,
      description: line.description,
      // Optional fields
      ...(line.product_code && { productCode: line.product_code }),
      sortOrder: index + 1,
    }));

    // Build the Fiken invoice object
    // Reference: https://api.fiken.no/api/v2/docs/#tag/Invoices
    const fikenInvoice = {
      // Invoice identification
      invoiceNumber: parseInt(invoice.invoice_number.replace(/\D/g, "")) || null,
      issueDate: invoice.issue_date,
      dueDate: invoice.due_date,
      
      // Customer information
      customer: {
        name: organization.name,
        organizationNumber: organization.organization_number?.replace(/\s/g, "") || null,
        email: organization.invoice_email || invoice.customer_email || null,
        address: {
          streetAddress: organization.billing_address || invoice.customer_address || null,
          city: null, // Would need to parse from address
          postCode: null, // Would need to parse from address
          country: "NO",
        },
        ...(organization.customer_number && { 
          customerNumber: parseInt(organization.customer_number) || null 
        }),
      },

      // Invoice lines
      lines,

      // Amounts (in øre)
      net: Math.round(invoice.net_amount * 100),
      vat: Math.round(invoice.vat_amount * 100),
      gross: Math.round(invoice.gross_amount * 100),

      // References
      ...(invoice.our_reference && { ourReference: invoice.our_reference }),
      ...(invoice.invoice_reference && { yourReference: invoice.invoice_reference }),

      // Payment info
      currency: "NOK",
      paid: invoice.status === "paid",
      ...(invoice.paid_amount && { paidAmount: Math.round(invoice.paid_amount * 100) }),
      ...(invoice.paid_date && { paymentDate: invoice.paid_date }),

      // Metadata
      projectId: null, // Optional - link to Fiken project
      bankAccountCode: null, // Bank account for payment (set in Fiken)
    };

    return fikenInvoice;
  }, [invoice, invoiceLines, organization]);

  const handleCopyJson = async () => {
    if (!fikenJson) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(fikenJson, null, 2));
      setCopied(true);
      toast.success(t("fiken.jsonCopied"));
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(t("fiken.jsonCopyError"));
    }
  };

  const handleDownloadJson = () => {
    if (!fikenJson || !invoice) return;

    const blob = new Blob([JSON.stringify(fikenJson, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fiken-faktura-${invoice.invoice_number}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(t("fiken.jsonDownloaded"));
  };

  if (!invoice) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            {t("fiken.title")} - {t("fiken.invoiceLabel")} {invoice.invoice_number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Validation Status */}
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                {validation.isValid ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <span className="text-green-600">{t("fiken.validation.ready")}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <span className="text-red-600">{t("fiken.validation.errors")}</span>
                  </>
                )}
              </h3>
              {validation.isValid && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {t("fiken.validation.validated")}
                </Badge>
              )}
            </div>

            {/* Errors */}
            {validation.errors.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-600">{t("fiken.validation.errorsMustFix")}</p>
                <ul className="text-sm text-red-600 list-disc list-inside space-y-1">
                  {validation.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warnings */}
            {validation.warnings.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-amber-600">{t("fiken.validation.warnings")}</p>
                <ul className="text-sm text-amber-600 list-disc list-inside space-y-1">
                  {validation.warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Organization info */}
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Building2 className="h-4 w-4" />
              {t("fiken.customerInfo")}
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-muted-foreground">{t("fiken.name")}:</div>
              <div>{organization?.name || "-"}</div>
              <div className="text-muted-foreground">{t("fiken.orgNumber")}:</div>
              <div className={!organization?.organization_number ? "text-red-600" : ""}>
                {organization?.organization_number || t("fiken.missing")}
              </div>
              <div className="text-muted-foreground">{t("fiken.invoiceEmail")}:</div>
              <div>{organization?.invoice_email || invoice.customer_email || "-"}</div>
              <div className="text-muted-foreground">{t("fiken.customerNumber")}:</div>
              <div>{organization?.customer_number || "-"}</div>
            </div>
          </div>

          <Separator />

          {/* JSON Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{t("fiken.jsonFormat")}</h3>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyJson}
                  disabled={!validation.isValid}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  {copied ? t("fiken.copied") : t("fiken.copy")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadJson}
                  disabled={!validation.isValid}
                >
                  <FileJson className="h-4 w-4 mr-2" />
                  {t("fiken.downloadJson")}
                </Button>
              </div>
            </div>

            <ScrollArea className="h-[300px] rounded-md border bg-muted/30">
              <pre className="p-4 text-xs font-mono whitespace-pre-wrap">
                {fikenJson ? JSON.stringify(fikenJson, null, 2) : t("fiken.jsonGenerateError")}
              </pre>
            </ScrollArea>

            <p className="text-xs text-muted-foreground">
              {t("fiken.description")}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};