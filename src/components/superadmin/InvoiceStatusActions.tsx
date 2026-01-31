import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Save, FileJson, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface Invoice {
  id: string;
  invoice_number: string;
  gross_amount: number;
  fiken_id: string | null;
  document?: {
    id: string;
    file_name: string;
    file_path: string;
  } | null;
}

interface InvoiceStatusActionsProps {
  invoice: Invoice;
  onStatusUpdate: () => void;
  onFikenPreviewOpen: () => void;
}

export const InvoiceStatusActions = ({
  invoice,
  onStatusUpdate,
  onFikenPreviewOpen,
}: InvoiceStatusActionsProps) => {
  const { t } = useSuperadminT();
  const queryClient = useQueryClient();
  const [newStatus, setNewStatus] = useState<string>("");
  const [paidAmount, setPaidAmount] = useState<string>("");
  const [paidDate, setPaidDate] = useState<string>("");
  const [internalNotes, setInternalNotes] = useState<string>("");

  const updateStatusMutation = useMutation({
    mutationFn: async () => {
      if (!invoice || !newStatus) return;
      
      const updateData: Record<string, unknown> = {
        status: newStatus,
      };

      if (newStatus === "paid" || newStatus === "partially_paid") {
        if (paidAmount) {
          updateData.paid_amount = parseFloat(paidAmount);
        }
        if (paidDate) {
          updateData.paid_date = paidDate;
        } else if (newStatus === "paid") {
          updateData.paid_date = new Date().toISOString().split("T")[0];
        }
      }

      if (internalNotes) {
        updateData.notes = internalNotes;
      }

      const { error } = await supabase
        .from("invoices")
        .update(updateData)
        .eq("id", invoice.id);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("invoices.statusUpdated"));
      queryClient.invalidateQueries({ queryKey: ["superadmin-invoices"] });
      onStatusUpdate();
      setNewStatus("");
      setPaidAmount("");
      setPaidDate("");
    },
    onError: () => {
      toast.error(t("invoices.statusUpdateError"));
    },
  });

  const handleDownloadPdf = async () => {
    if (!invoice?.document?.file_path) {
      toast.error(t("invoices.noPdfAvailable"));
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
    } catch (error) {
      console.error("Download error:", error);
      toast.error(t("invoices.downloadError"));
    }
  };

  return (
    <>
      {/* Status Update Section */}
      <div className="space-y-4 bg-muted/30 rounded-lg p-4">
        <h3 className="font-semibold">{t("invoices.updateStatus")}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{t("invoices.newStatus")}</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue placeholder={t("invoices.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">{t("invoices.status.draft")}</SelectItem>
                <SelectItem value="sent">{t("invoices.status.sent")}</SelectItem>
                <SelectItem value="paid">{t("invoices.status.paid")}</SelectItem>
                <SelectItem value="partially_paid">{t("invoices.status.partiallyPaid")}</SelectItem>
                <SelectItem value="overdue">{t("invoices.status.overdue")}</SelectItem>
                <SelectItem value="cancelled">{t("invoices.status.cancelled")}</SelectItem>
                <SelectItem value="credited">{t("invoices.status.credited")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {(newStatus === "paid" || newStatus === "partially_paid") && (
            <>
              <div className="space-y-2">
                <Label>{t("invoices.amountPaid")}</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder={String(invoice.gross_amount)}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("invoices.paymentDate")}</Label>
                <Input
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        <div className="space-y-2">
          <Label>{t("invoices.internalNotes")}</Label>
          <Textarea
            placeholder={t("invoices.addNotePlaceholder")}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            rows={2}
          />
        </div>

        <Button
          onClick={() => updateStatusMutation.mutate()}
          disabled={!newStatus || updateStatusMutation.isPending}
          className="w-full"
        >
          {updateStatusMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {t("invoices.saveChanges")}
        </Button>
      </div>

      {/* Actions */}
      <div className="flex gap-2 justify-end flex-wrap">
        <Button variant="outline" onClick={onFikenPreviewOpen}>
          <FileJson className="h-4 w-4 mr-2" />
          {t("invoices.prepareForFiken")}
        </Button>
        {invoice.document && (
          <Button variant="outline" onClick={handleDownloadPdf}>
            <Download className="h-4 w-4 mr-2" />
            {t("invoices.downloadPdf")}
          </Button>
        )}
        {invoice.fiken_id && (
          <Button variant="outline" asChild>
            <a
              href={`https://fiken.no/foretak/.../${invoice.fiken_id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              {t("invoices.openInFiken")}
            </a>
          </Button>
        )}
      </div>
    </>
  );
};
