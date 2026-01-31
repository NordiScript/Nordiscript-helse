import { useSuperadminT } from "@/hooks/useSuperadminT";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";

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

interface InvoiceItemsTableProps {
  invoiceLines: InvoiceLine[] | undefined;
  isLoading: boolean;
  formatCurrency: (amount: number) => string;
}

export const InvoiceItemsTable = ({
  invoiceLines,
  isLoading,
  formatCurrency,
}: InvoiceItemsTableProps) => {
  const { t } = useSuperadminT();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!invoiceLines || invoiceLines.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("invoices.noLinesRegistered")}
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("invoices.description")}</TableHead>
            <TableHead className="text-right">{t("invoices.quantity")}</TableHead>
            <TableHead className="text-right">{t("invoices.price")}</TableHead>
            <TableHead className="text-right">{t("invoices.vat")}</TableHead>
            <TableHead className="text-right">{t("invoices.amount")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoiceLines.map((line) => (
            <TableRow key={line.id}>
              <TableCell>
                <div>
                  <div>{line.description}</div>
                  {line.product_code && (
                    <div className="text-xs text-muted-foreground">{line.product_code}</div>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">{line.quantity}</TableCell>
              <TableCell className="text-right">{formatCurrency(line.unit_price)}</TableCell>
              <TableCell className="text-right">{line.vat_rate}%</TableCell>
              <TableCell className="text-right font-medium">{formatCurrency(line.gross_amount)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
