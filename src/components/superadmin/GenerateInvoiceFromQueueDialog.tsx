import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Receipt,
  Loader2,
  Check,
  AlertTriangle,
  Building2,
  FileText,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { format, addDays, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { handleError } from "@/lib/errorHandler";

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
  organization: {
    id: string;
    name: string;
    customer_number: string | null;
    organization_number: string | null;
    invoice_email: string | null;
    billing_address: string | null;
    invoice_reference: string | null;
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

interface GenerateInvoiceFromQueueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const GenerateInvoiceFromQueueDialog = ({
  open,
  onOpenChange,
  onSuccess,
}: GenerateInvoiceFromQueueDialogProps) => {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const dateLocale = dateLocales[i18n.language] || nb;
  const queryClient = useQueryClient();
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [groupByOrganization, setGroupByOrganization] = useState(true);
  const [sendEmailNotification, setSendEmailNotification] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [dueDate, setDueDate] = useState(format(addDays(new Date(), 14), "yyyy-MM-dd"));
  const [issueDate, setIssueDate] = useState(format(new Date(), "yyyy-MM-dd"));

  // Fetch pending billing queue items
  const { data: pendingItems, isLoading } = useQuery({
    queryKey: ["billing-queue-pending-for-invoice"],
    queryFn: async () => {
      const { data, error } = await supabase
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
          organization:organizations!inner (
            id,
            name,
            customer_number,
            organization_number,
            invoice_email,
            billing_address,
            invoice_reference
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
        .eq("billing_status", "pending")
        .order("billing_ready_at", { ascending: false });

      if (error) throw error;
      return data as unknown as BillingQueueItem[];
    },
    enabled: open,
  });

  // Get next invoice number
  const { data: nextInvoiceNumber } = useQuery({
    queryKey: ["next-invoice-number-batch"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("invoice_number")
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      
      if (data && data.length > 0) {
        const lastNumber = data[0].invoice_number;
        const match = lastNumber.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          return { prefix: lastNumber.replace(/\d+$/, ""), startNum: num + 1, padLength: match[1].length };
        }
      }
      return { prefix: `F-${format(new Date(), "yyyy")}-`, startNum: 1, padLength: 4 };
    },
    enabled: open,
  });

  // Reset selection when dialog opens
  useEffect(() => {
    if (open) {
      setSelectedItems(new Set());
      setShowPreview(false);
    }
  }, [open]);

  // Group items by organization
  const itemsByOrganization = pendingItems?.reduce((acc, item) => {
    const orgId = item.organization_id;
    if (!acc[orgId]) {
      acc[orgId] = {
        organization: item.organization,
        items: [],
        totalAmount: 0,
      };
    }
    acc[orgId].items.push(item);
    acc[orgId].totalAmount += item.locked_price || 0;
    return acc;
  }, {} as Record<string, { organization: BillingQueueItem["organization"]; items: BillingQueueItem[]; totalAmount: number }>);

  const organizationGroups = Object.values(itemsByOrganization || {});

  // Toggle selection
  const toggleItem = (id: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
  };

  const toggleOrganization = (orgId: string) => {
    const orgItems = pendingItems?.filter(i => i.organization_id === orgId) || [];
    const allSelected = orgItems.every(i => selectedItems.has(i.id));
    
    const newSelected = new Set(selectedItems);
    if (allSelected) {
      orgItems.forEach(i => newSelected.delete(i.id));
    } else {
      orgItems.forEach(i => newSelected.add(i.id));
    }
    setSelectedItems(newSelected);
  };

  const selectAll = () => {
    if (pendingItems) {
      setSelectedItems(new Set(pendingItems.map(i => i.id)));
    }
  };

  const deselectAll = () => {
    setSelectedItems(new Set());
  };

  // Calculate selected totals
  const selectedTotals = pendingItems
    ?.filter(i => selectedItems.has(i.id))
    .reduce((acc, item) => acc + (item.locked_price || 0), 0) || 0;

  // Generate preview data for invoices
  const generatePreviewData = () => {
    const selectedItemsList = pendingItems?.filter(i => selectedItems.has(i.id)) || [];
    
    if (groupByOrganization) {
      const byOrg = selectedItemsList.reduce((acc, item) => {
        const orgId = item.organization_id;
        if (!acc[orgId]) acc[orgId] = [];
        acc[orgId].push(item);
        return acc;
      }, {} as Record<string, BillingQueueItem[]>);

      let invoiceIndex = 0;
      const previews = [];

      for (const [orgId, items] of Object.entries(byOrg)) {
        const org = items[0].organization;
        const netAmount = items.reduce((sum, item) => sum + (item.locked_price || 0), 0);
        const vatAmount = netAmount * 0.25;
        const grossAmount = netAmount + vatAmount;

        const invoiceNumber = nextInvoiceNumber
          ? `${nextInvoiceNumber.prefix}${String(nextInvoiceNumber.startNum + invoiceIndex).padStart(nextInvoiceNumber.padLength, '0')}`
          : `F-${format(new Date(), "yyyy")}-${String(1 + invoiceIndex).padStart(4, '0')}`;

        previews.push({
          invoiceNumber,
          customerName: org.name,
          customerNumber: org.customer_number,
          organizationNumber: org.organization_number,
          invoiceEmail: org.invoice_email,
          netAmount,
          vatAmount,
          grossAmount,
          lineItems: items.map(item => ({
            description: item.pricing_plan?.name || item.addon_package?.name || "Abonnement",
            unitPrice: item.locked_price || 0,
          })),
          hasValidationIssues: !org.organization_number || !org.invoice_email,
        });

        invoiceIndex++;
      }

      return previews;
    } else {
      return selectedItemsList.map((item, i) => {
        const org = item.organization;
        const netAmount = item.locked_price || 0;
        const vatAmount = netAmount * 0.25;
        const grossAmount = netAmount + vatAmount;

        const invoiceNumber = nextInvoiceNumber
          ? `${nextInvoiceNumber.prefix}${String(nextInvoiceNumber.startNum + i).padStart(nextInvoiceNumber.padLength, '0')}`
          : `F-${format(new Date(), "yyyy")}-${String(1 + i).padStart(4, '0')}`;

        return {
          invoiceNumber,
          customerName: org.name,
          customerNumber: org.customer_number,
          organizationNumber: org.organization_number,
          invoiceEmail: org.invoice_email,
          netAmount,
          vatAmount,
          grossAmount,
          lineItems: [{
            description: item.pricing_plan?.name || item.addon_package?.name || "Abonnement",
            unitPrice: item.locked_price || 0,
          }],
          hasValidationIssues: !org.organization_number || !org.invoice_email,
        };
      });
    }
  };

  const previewData = showPreview ? generatePreviewData() : [];

  // Helper function to send email notification
  const sendInvoiceNotification = async (
    invoiceNumber: string,
    customerName: string,
    customerEmail: string | null,
    grossAmount: number,
    dueDate: string
  ) => {
    if (!customerEmail) return;
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const formattedAmount = new Intl.NumberFormat("nb-NO", {
        style: "currency",
        currency: "NOK",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(grossAmount);

      const formattedDueDate = format(new Date(dueDate), "d. MMMM yyyy", { locale: dateLocale });

      const message = t("generateInvoice.emailTemplate.body", {
        invoiceNumber,
        amount: formattedAmount,
        dueDate: formattedDueDate,
        defaultValue: `Din faktura ${invoiceNumber} er nå klar.\n\nBeløp: ${formattedAmount}\nForfallsdato: ${formattedDueDate}\n\nHar du spørsmål om fakturaen, ta gjerne kontakt med oss.\n\nMed vennlig hilsen,\nNordiscript`
      });

      await supabase.functions.invoke("send-email", {
        body: {
          toEmail: customerEmail,
          toName: customerName,
          subject: t("generateInvoice.emailTemplate.subject", { invoiceNumber, defaultValue: `Faktura ${invoiceNumber} fra Nordiscript` }),
          message: message,
        },
      });
    } catch (error) {
      console.error("Failed to send invoice notification:", error);
    }
  };

  // Generate invoices mutation
  const generateInvoicesMutation = useMutation({
    mutationFn: async () => {
      if (selectedItems.size === 0) {
        throw new Error(t("generateInvoice.errors.selectAtLeastOne"));
      }

      const selectedItemsList = pendingItems?.filter(i => selectedItems.has(i.id)) || [];
      const invoicesCreated: Array<{
        invoiceNumber: string;
        customerName: string;
        customerEmail: string | null;
        grossAmount: number;
        dueDate: string;
      }> = [];
      
      if (groupByOrganization) {
        // Group by organization and create one invoice per org
        const byOrg = selectedItemsList.reduce((acc, item) => {
          const orgId = item.organization_id;
          if (!acc[orgId]) acc[orgId] = [];
          acc[orgId].push(item);
          return acc;
        }, {} as Record<string, BillingQueueItem[]>);

        let invoiceIndex = 0;
        const createdInvoices: string[] = [];

        for (const [orgId, items] of Object.entries(byOrg)) {
          const org = items[0].organization;
          
          // Calculate totals
          const netAmount = items.reduce((sum, item) => sum + (item.locked_price || 0), 0);
          const vatAmount = netAmount * 0.25; // 25% MVA
          const grossAmount = netAmount + vatAmount;

          // Generate invoice number
          const invoiceNumber = nextInvoiceNumber
            ? `${nextInvoiceNumber.prefix}${String(nextInvoiceNumber.startNum + invoiceIndex).padStart(nextInvoiceNumber.padLength, '0')}`
            : `F-${format(new Date(), "yyyy")}-${String(1 + invoiceIndex).padStart(4, '0')}`;

          // Create invoice
          const { data: invoice, error: invoiceError } = await supabase
            .from("invoices")
            .insert({
              organization_id: orgId,
              invoice_number: invoiceNumber,
              customer_name: org.name,
              customer_email: org.invoice_email,
              customer_address: org.billing_address,
              invoice_reference: org.invoice_reference,
              issue_date: issueDate,
              due_date: dueDate,
              status: "draft",
              net_amount: netAmount,
              vat_amount: vatAmount,
              gross_amount: grossAmount,
              notes: t("generateInvoice.generatedFromQueue") + `: ${items.length} ${t("generateInvoice.items")}`,
            })
            .select()
            .single();

          if (invoiceError) throw invoiceError;
          createdInvoices.push(invoice.id);

          // Store invoice info for notifications
          invoicesCreated.push({
            invoiceNumber,
            customerName: org.name,
            customerEmail: org.invoice_email,
            grossAmount,
            dueDate,
          });

          // Create invoice lines
          const lineData = items.map((item, index) => {
            const netPrice = item.locked_price || 0;
            const vatPrice = netPrice * 0.25;
            return {
              invoice_id: invoice.id,
              description: item.pricing_plan?.name || item.addon_package?.name || t("generateInvoice.subscription"),
              quantity: 1,
              unit_price: netPrice,
              vat_rate: 25,
              net_amount: netPrice,
              vat_amount: vatPrice,
              gross_amount: netPrice + vatPrice,
              product_code: item.pricing_plan_id || item.addon_package_id,
              line_order: index,
            };
          });

          const { error: linesError } = await supabase
            .from("invoice_lines")
            .insert(lineData);

          if (linesError) throw linesError;

          // Update billing queue items
          for (const item of items) {
            const { error: updateError } = await supabase
              .from("customer_subscriptions")
              .update({
                billing_status: "billed",
                fiken_invoice_id: invoiceNumber,
              })
              .eq("id", item.id);

            if (updateError) throw updateError;
          }

          invoiceIndex++;
        }

        return { count: createdInvoices.length, invoiceIds: createdInvoices, invoicesCreated };
      } else {
        // Create one invoice per item
        const createdInvoices: string[] = [];

        for (let i = 0; i < selectedItemsList.length; i++) {
          const item = selectedItemsList[i];
          const org = item.organization;

          const netAmount = item.locked_price || 0;
          const vatAmount = netAmount * 0.25;
          const grossAmount = netAmount + vatAmount;

          const invoiceNumber = nextInvoiceNumber
            ? `${nextInvoiceNumber.prefix}${String(nextInvoiceNumber.startNum + i).padStart(nextInvoiceNumber.padLength, '0')}`
            : `F-${format(new Date(), "yyyy")}-${String(1 + i).padStart(4, '0')}`;

          const { data: invoice, error: invoiceError } = await supabase
            .from("invoices")
            .insert({
              organization_id: item.organization_id,
              invoice_number: invoiceNumber,
              customer_name: org.name,
              customer_email: org.invoice_email,
              customer_address: org.billing_address,
              invoice_reference: org.invoice_reference,
              issue_date: issueDate,
              due_date: dueDate,
              status: "draft",
              net_amount: netAmount,
              vat_amount: vatAmount,
              gross_amount: grossAmount,
            })
            .select()
            .single();

          if (invoiceError) throw invoiceError;
          createdInvoices.push(invoice.id);

          // Store invoice info for notifications
          invoicesCreated.push({
            invoiceNumber,
            customerName: org.name,
            customerEmail: org.invoice_email,
            grossAmount,
            dueDate,
          });

          // Create invoice line
          const { error: lineError } = await supabase
            .from("invoice_lines")
            .insert({
              invoice_id: invoice.id,
              description: item.pricing_plan?.name || item.addon_package?.name || t("generateInvoice.subscription"),
              quantity: 1,
              unit_price: netAmount,
              vat_rate: 25,
              net_amount: netAmount,
              vat_amount: vatAmount,
              gross_amount: grossAmount,
              product_code: item.pricing_plan_id || item.addon_package_id,
              line_order: 0,
            });

          if (lineError) throw lineError;

          // Update billing queue item
          const { error: updateError } = await supabase
            .from("customer_subscriptions")
            .update({
              billing_status: "billed",
              fiken_invoice_id: invoiceNumber,
            })
            .eq("id", item.id);

          if (updateError) throw updateError;
        }

        return { count: createdInvoices.length, invoiceIds: createdInvoices, invoicesCreated };
      }
    },
    onSuccess: async (result) => {
      toast.success(`${result.count} ${t("generateInvoice.toast.invoicesCreated")}`);
      
      // Send email notifications if enabled
      if (sendEmailNotification && result.invoicesCreated.length > 0) {
        const emailsToSend = result.invoicesCreated.filter(inv => inv.customerEmail);
        
        if (emailsToSend.length > 0) {
          toast.info(`${t("generateInvoice.toast.sendingNotifications")} ${emailsToSend.length} ${t("generateInvoice.toast.customers")}`);
          
          for (const invoice of emailsToSend) {
            await sendInvoiceNotification(
              invoice.invoiceNumber,
              invoice.customerName,
              invoice.customerEmail,
              invoice.grossAmount,
              invoice.dueDate
            );
          }
          
          toast.success(t("generateInvoice.toast.notificationsSent"));
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["billing-queue"] });
      queryClient.invalidateQueries({ queryKey: ["billing-queue-pending-for-invoice"] });
      queryClient.invalidateQueries({ queryKey: ["next-invoice-number"] });
      queryClient.invalidateQueries({ queryKey: ["next-invoice-number-batch"] });
      onSuccess();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      handleError(error, "invoice", (key) => toast.error(t(key)));
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("nb-NO", {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Check for validation issues
  const getValidationIssues = (org: BillingQueueItem["organization"]) => {
    const issues: string[] = [];
    if (!org.organization_number) issues.push(t("generateInvoice.missingOrgNumber"));
    if (!org.invoice_email) issues.push(t("generateInvoice.missingEmail"));
    return issues;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            {showPreview ? t("generateInvoice.previewTitle") : t("generateInvoice.title")}
          </DialogTitle>
          <DialogDescription>
            {showPreview 
              ? t("generateInvoice.previewSubtitle")
              : t("generateInvoice.subtitle")
            }
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : showPreview ? (
          /* Preview View */
          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{previewData.length} {t("generateInvoice.invoicesWillBeCreated")}</span>
              <div className="flex items-center gap-2">
                <span>{t("generateInvoice.invoiceDate")}: {format(new Date(issueDate), "d. MMM yyyy", { locale: dateLocale })}</span>
                <span>•</span>
                <span>{t("generateInvoice.dueDate")}: {format(new Date(dueDate), "d. MMM yyyy", { locale: dateLocale })}</span>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="space-y-4 pr-4">
                {previewData.map((invoice, idx) => (
                  <div 
                    key={idx} 
                    className={`border rounded-lg p-4 ${invoice.hasValidationIssues ? 'border-yellow-500/50 bg-yellow-500/5' : ''}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{invoice.invoiceNumber}</span>
                          {invoice.hasValidationIssues && (
                            <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {t("generateInvoice.missingData")}
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          <div className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {invoice.customerName}
                            {invoice.customerNumber && <span className="text-xs">({invoice.customerNumber})</span>}
                          </div>
                          {invoice.organizationNumber && (
                            <div className="text-xs">{t("generateInvoice.orgNumberLabel")}: {invoice.organizationNumber}</div>
                          )}
                          {invoice.invoiceEmail ? (
                            <div className="flex items-center gap-1 text-xs">
                              <Mail className="h-3 w-3" />
                              {invoice.invoiceEmail}
                              {sendEmailNotification && (
                                <Badge variant="secondary" className="text-xs ml-1">
                                  {t("generateInvoice.emailWillBeSent")}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <div className="text-xs text-yellow-600">
                              {t("generateInvoice.missingEmailWarning")}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">{formatCurrency(invoice.grossAmount)}</div>
                        <div className="text-xs text-muted-foreground">
                          {t("generateInvoice.inclVat")} {formatCurrency(invoice.vatAmount)}
                        </div>
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="space-y-1">
                      <div className="text-xs font-medium text-muted-foreground uppercase">{t("generateInvoice.invoiceLines")}</div>
                      {invoice.lineItems.map((line, lineIdx) => (
                        <div key={lineIdx} className="flex justify-between text-sm">
                          <span>{line.description}</span>
                          <span>{formatCurrency(line.unitPrice)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Preview Summary */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {previewData.filter(i => i.hasValidationIssues).length > 0 && (
                    <span className="text-yellow-600">
                      <AlertTriangle className="h-4 w-4 inline mr-1" />
                      {previewData.filter(i => i.hasValidationIssues).length} {t("generateInvoice.invoicesMissingData")}
                    </span>
                  )}
                </div>
                <div className="text-lg font-semibold">
                  {t("generateInvoice.total")}: {formatCurrency(previewData.reduce((sum, inv) => sum + inv.grossAmount, 0))}
                </div>
              </div>
            </div>
          </div>
        ) : pendingItems && pendingItems.length > 0 ? (
          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
            {/* Options */}
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="group-by-org"
                    checked={groupByOrganization}
                    onCheckedChange={(checked) => setGroupByOrganization(checked === true)}
                  />
                  <Label htmlFor="group-by-org" className="text-sm cursor-pointer">
                    {t("generateInvoice.groupByOrg")}
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="send-email"
                    checked={sendEmailNotification}
                    onCheckedChange={setSendEmailNotification}
                  />
                  <Label htmlFor="send-email" className="text-sm cursor-pointer flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {t("generateInvoice.sendEmailNotification")}
                  </Label>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={selectAll}>
                  {t("generateInvoice.selectAll")}
                </Button>
                <Button variant="outline" size="sm" onClick={deselectAll}>
                  {t("generateInvoice.deselectAll")}
                </Button>
              </div>
            </div>

            {/* Date inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("generateInvoice.invoiceDate")}</Label>
                <Input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("generateInvoice.dueDate")}</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <Separator />

            {/* Items list */}
            <ScrollArea className="flex-1">
              <div className="space-y-4">
                {organizationGroups.map((group) => {
                  const orgItems = group.items;
                  const allOrgSelected = orgItems.every(i => selectedItems.has(i.id));
                  const someOrgSelected = orgItems.some(i => selectedItems.has(i.id));
                  const validationIssues = getValidationIssues(group.organization);

                  return (
                    <div
                      key={group.organization.id}
                      className="border rounded-lg overflow-hidden"
                    >
                      {/* Organization header */}
                      <div
                        className="flex items-center gap-3 p-3 bg-muted/30 cursor-pointer hover:bg-muted/50"
                        onClick={() => toggleOrganization(group.organization.id)}
                      >
                        <Checkbox
                          checked={allOrgSelected}
                          className={someOrgSelected && !allOrgSelected ? "data-[state=checked]:bg-primary/50" : ""}
                          onClick={(e) => e.stopPropagation()}
                          onCheckedChange={() => toggleOrganization(group.organization.id)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{group.organization.name}</span>
                            {group.organization.customer_number && (
                              <Badge variant="outline" className="text-xs">
                                {group.organization.customer_number}
                              </Badge>
                            )}
                            {validationIssues.length > 0 && (
                              <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                {validationIssues.join(", ")}
                              </Badge>
                            )}
                          </div>
                          {group.organization.invoice_email && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Mail className="h-3 w-3" />
                              {group.organization.invoice_email}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{formatCurrency(group.totalAmount)}</div>
                          <div className="text-xs text-muted-foreground">{orgItems.length} {t("generateInvoice.items")}</div>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="divide-y">
                        {orgItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 p-3 pl-10 hover:bg-muted/20 cursor-pointer"
                            onClick={() => toggleItem(item.id)}
                          >
                            <Checkbox
                              checked={selectedItems.has(item.id)}
                              onClick={(e) => e.stopPropagation()}
                              onCheckedChange={() => toggleItem(item.id)}
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <span>{item.pricing_plan?.name || item.addon_package?.name || t("generateInvoice.subscription")}</span>
                              </div>
                              {item.billing_ready_at && (
                                <div className="text-xs text-muted-foreground">
                                  {t("generateInvoice.ready")}: {format(new Date(item.billing_ready_at), "d. MMM yyyy", { locale: dateLocale })}
                                </div>
                              )}
                            </div>
                            <div className="font-medium">{formatCurrency(item.locked_price || 0)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Summary */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {selectedItems.size} {t("generateInvoice.selectedOf")} {pendingItems.length} {t("generateInvoice.postsSelected")}
                  {groupByOrganization && selectedItems.size > 0 && (
                    <span>
                      {" "}
                      → {new Set(pendingItems.filter(i => selectedItems.has(i.id)).map(i => i.organization_id)).size} {t("generateInvoice.invoices")}
                    </span>
                  )}
                </div>
                <div className="text-lg font-semibold">
                  {t("generateInvoice.sum")}: {formatCurrency(selectedTotals)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("generateInvoice.noItems")}</p>
          </div>
        )}

        <DialogFooter className="mt-4">
          {showPreview ? (
            <>
              <Button variant="outline" onClick={() => setShowPreview(false)}>
                {t("generateInvoice.back")}
              </Button>
              <Button
                onClick={() => generateInvoicesMutation.mutate()}
                disabled={generateInvoicesMutation.isPending}
                className="gap-2"
              >
                {generateInvoicesMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {t("generateInvoice.confirmGenerate")} {previewData.length} {previewData.length > 1 ? t("common.invoicesPlural", { defaultValue: "fakturaer" }) : t("common.invoiceSingular", { defaultValue: "faktura" })}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                {t("generateInvoice.cancel")}
              </Button>
              <Button
                onClick={() => setShowPreview(true)}
                disabled={selectedItems.size === 0}
                variant="secondary"
                className="gap-2"
              >
                <FileText className="h-4 w-4" />
                {t("generateInvoice.preview")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
