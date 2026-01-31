import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Building2,
  Plus,
  Trash2,
  Loader2,
  Receipt,
  Calculator,
} from "lucide-react";
import { toast } from "sonner";
import { format, addDays } from "date-fns";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { handleError } from "@/lib/errorHandler";

interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  productCode: string;
}

interface CreateInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const CreateInvoiceDialog = ({
  open,
  onOpenChange,
  onSuccess,
}: CreateInvoiceDialogProps) => {
  const { t, i18n } = useSuperadminT();
  const queryClient = useQueryClient();
  
  // Form state
  const [selectedOrganization, setSelectedOrganization] = useState<string>("");
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [issueDate, setIssueDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [dueDate, setDueDate] = useState<string>(format(addDays(new Date(), 14), "yyyy-MM-dd"));
  const [invoiceReference, setInvoiceReference] = useState<string>("");
  const [ourReference, setOurReference] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [lines, setLines] = useState<InvoiceLine[]>([
    { id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0, vatRate: 25, productCode: "" }
  ]);

  // Fetch organizations
  const { data: organizations, isLoading: loadingOrgs } = useQuery({
    queryKey: ["organizations-for-invoice"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organizations")
        .select("id, name, customer_number, invoice_email, billing_address, invoice_reference")
        .order("name");

      if (error) throw error;
      return data || [];
    },
    enabled: open,
  });

  // Get next invoice number
  const { data: nextInvoiceNumber } = useQuery({
    queryKey: ["next-invoice-number"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices")
        .select("invoice_number")
        .order("created_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      
      if (data && data.length > 0) {
        // Extract number and increment
        const lastNumber = data[0].invoice_number;
        const match = lastNumber.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10) + 1;
          return lastNumber.replace(/\d+$/, String(num).padStart(match[1].length, '0'));
        }
      }
      return `F-${format(new Date(), "yyyy")}-0001`;
    },
    enabled: open,
  });

  // Set invoice number when available
  useEffect(() => {
    if (nextInvoiceNumber && !invoiceNumber) {
      setInvoiceNumber(nextInvoiceNumber);
    }
  }, [nextInvoiceNumber]);

  // Get selected organization details
  const selectedOrg = organizations?.find(o => o.id === selectedOrganization);

  // Calculate totals
  const calculateLineTotals = (line: InvoiceLine) => {
    const netAmount = line.quantity * line.unitPrice;
    const vatAmount = netAmount * (line.vatRate / 100);
    const grossAmount = netAmount + vatAmount;
    return { netAmount, vatAmount, grossAmount };
  };

  const totals = lines.reduce(
    (acc, line) => {
      const { netAmount, vatAmount, grossAmount } = calculateLineTotals(line);
      return {
        net: acc.net + netAmount,
        vat: acc.vat + vatAmount,
        gross: acc.gross + grossAmount,
      };
    },
    { net: 0, vat: 0, gross: 0 }
  );

  // Add line
  const addLine = () => {
    setLines([
      ...lines,
      { id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0, vatRate: 25, productCode: "" }
    ]);
  };

  // Remove line
  const removeLine = (id: string) => {
    if (lines.length > 1) {
      setLines(lines.filter(l => l.id !== id));
    }
  };

  // Update line
  const updateLine = (id: string, field: keyof InvoiceLine, value: string | number) => {
    setLines(lines.map(l => 
      l.id === id ? { ...l, [field]: value } : l
    ));
  };

  // Create invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: async () => {
      if (!selectedOrganization) {
        throw new Error(t("createInvoice.errors.selectCustomer"));
      }
      if (!invoiceNumber) {
        throw new Error(t("createInvoice.errors.invoiceNumberRequired"));
      }
      if (lines.every(l => !l.description || l.unitPrice === 0)) {
        throw new Error(t("createInvoice.errors.addLine"));
      }

      // Create invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from("invoices")
        .insert({
          organization_id: selectedOrganization,
          invoice_number: invoiceNumber,
          customer_name: selectedOrg?.name || null,
          customer_email: selectedOrg?.invoice_email || null,
          customer_address: selectedOrg?.billing_address || null,
          invoice_reference: invoiceReference || selectedOrg?.invoice_reference || null,
          our_reference: ourReference || null,
          issue_date: issueDate,
          due_date: dueDate,
          status: "draft",
          net_amount: totals.net,
          vat_amount: totals.vat,
          gross_amount: totals.gross,
          notes: notes || null,
        })
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      // Create invoice lines
      const validLines = lines.filter(l => l.description && l.unitPrice > 0);
      if (validLines.length > 0) {
        const lineData = validLines.map((line, index) => {
          const { netAmount, vatAmount, grossAmount } = calculateLineTotals(line);
          return {
            invoice_id: invoice.id,
            description: line.description,
            quantity: line.quantity,
            unit_price: line.unitPrice,
            vat_rate: line.vatRate,
            net_amount: netAmount,
            vat_amount: vatAmount,
            gross_amount: grossAmount,
            product_code: line.productCode || null,
            line_order: index,
          };
        });

        const { error: linesError } = await supabase
          .from("invoice_lines")
          .insert(lineData);

        if (linesError) throw linesError;
      }

      return invoice;
    },
    onSuccess: () => {
      toast.success(t("createInvoice.success"));
      queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["next-invoice-number"] });
      onSuccess();
      resetForm();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      handleError(error, "invoice", (key) => toast.error(t(key)));
    },
  });

  const resetForm = () => {
    setSelectedOrganization("");
    setInvoiceNumber("");
    setIssueDate(format(new Date(), "yyyy-MM-dd"));
    setDueDate(format(addDays(new Date(), 14), "yyyy-MM-dd"));
    setInvoiceReference("");
    setOurReference("");
    setNotes("");
    setLines([{ id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0, vatRate: 25, productCode: "" }]);
  };

  const formatCurrency = (amount: number) => {
    const locale = i18n.language === "en" ? "en-US" : i18n.language === "sv" ? "sv-SE" : "nb-NO";
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "NOK",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            {t("createInvoice.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Selection */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {t("createInvoice.customer")}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("createInvoice.selectCustomerRequired")}</Label>
                <Select value={selectedOrganization} onValueChange={setSelectedOrganization}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingOrgs ? t("createInvoice.loading") : t("createInvoice.selectCustomer")} />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations?.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        <div className="flex items-center gap-2">
                          <span>{org.name}</span>
                          {org.customer_number && (
                            <span className="text-xs text-muted-foreground">({org.customer_number})</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedOrg && (
                <div className="text-sm space-y-1 bg-muted/30 p-3 rounded-md">
                  <p className="font-medium">{selectedOrg.name}</p>
                  {selectedOrg.customer_number && (
                    <p className="text-muted-foreground">{t("createInvoice.customerNumber")}: {selectedOrg.customer_number}</p>
                  )}
                  {selectedOrg.invoice_email && (
                    <p className="text-muted-foreground">{selectedOrg.invoice_email}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Invoice Details */}
          <div className="space-y-4">
            <h3 className="font-semibold">{t("createInvoice.invoiceDetails")}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>{t("createInvoice.invoiceNumberRequired")}</Label>
                <Input
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="F-2025-0001"
                />
              </div>
              <div className="space-y-2">
                <Label>{t("createInvoice.invoiceDate")}</Label>
                <Input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("createInvoice.dueDate")}</Label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("createInvoice.theirRef")}</Label>
                <Input
                  value={invoiceReference}
                  onChange={(e) => setInvoiceReference(e.target.value)}
                  placeholder={selectedOrg?.invoice_reference || ""}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("createInvoice.ourRef")}</Label>
                <Input
                  value={ourReference}
                  onChange={(e) => setOurReference(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Invoice Lines */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                {t("createInvoice.invoiceLines")}
              </h3>
              <Button variant="outline" size="sm" onClick={addLine}>
                <Plus className="h-4 w-4 mr-1" />
                {t("createInvoice.addLine")}
              </Button>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40%]">{t("createInvoice.description")}</TableHead>
                    <TableHead className="w-[80px]">{t("createInvoice.quantity")}</TableHead>
                    <TableHead className="w-[120px]">{t("createInvoice.unitPrice")}</TableHead>
                    <TableHead className="w-[80px]">{t("createInvoice.vatPercent")}</TableHead>
                    <TableHead className="w-[100px] text-right">{t("createInvoice.amount")}</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((line, index) => {
                    const { grossAmount } = calculateLineTotals(line);
                    return (
                      <TableRow key={line.id}>
                        <TableCell>
                          <Input
                            value={line.description}
                            onChange={(e) => updateLine(line.id, "description", e.target.value)}
                            placeholder={t("createInvoice.descriptionPlaceholder")}
                            className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(e) => updateLine(line.id, "quantity", parseFloat(e.target.value) || 1)}
                            className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 w-16"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.unitPrice}
                            onChange={(e) => updateLine(line.id, "unitPrice", parseFloat(e.target.value) || 0)}
                            className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 w-24"
                          />
                        </TableCell>
                        <TableCell>
                          <Select
                            value={String(line.vatRate)}
                            onValueChange={(v) => updateLine(line.id, "vatRate", parseFloat(v))}
                          >
                            <SelectTrigger className="border-0 bg-transparent p-0 h-auto w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">0%</SelectItem>
                              <SelectItem value="12">12%</SelectItem>
                              <SelectItem value="15">15%</SelectItem>
                              <SelectItem value="25">25%</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(grossAmount)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeLine(line.id)}
                            disabled={lines.length === 1}
                            className="h-8 w-8"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-sm bg-muted/30 p-4 rounded-md">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("createInvoice.net")}:</span>
                  <span>{formatCurrency(totals.net)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("createInvoice.vat")}:</span>
                  <span>{formatCurrency(totals.vat)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-base">
                  <span>{t("createInvoice.total")}:</span>
                  <span>{formatCurrency(totals.gross)}</span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Notes */}
          <div className="space-y-2">
            <Label>{t("createInvoice.notes")}</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("createInvoice.notesPlaceholder")}
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {t("createInvoice.cancel")}
            </Button>
            <Button
              onClick={() => createInvoiceMutation.mutate()}
              disabled={createInvoiceMutation.isPending || !selectedOrganization || !invoiceNumber}
            >
              {createInvoiceMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Receipt className="h-4 w-4 mr-2" />
              )}
              {t("createInvoice.create")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};