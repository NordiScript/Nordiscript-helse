import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Save, XCircle, Pencil, Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatPrice, PRICE_SOURCE_KEYS } from "@/hooks/usePriceResolver";
import { formatCurrency } from "@/lib/formatUtils";

// Helper to translate price source labels
const translateSourceLabel = (sourceLabelKey: string, t: (key: string) => string): string => {
  if (sourceLabelKey.startsWith("persona:")) {
    const personaName = sourceLabelKey.replace("persona:", "");
    return `${personaName}${t(PRICE_SOURCE_KEYS.personaSuffix)}`;
  }
  return t(sourceLabelKey);
};

interface PriceEditCellProps {
  itemId: string;
  itemType: "plan" | "addon";
  resolvedPrice: number;
  resolvedSource: string;
  resolvedSourceLabelKey: string;
  interval?: string;
  standardPrice: number;
  customPrice: number | null;
  hasAdminAccess: boolean;
  isEditing: boolean;
  editValue: number;
  onEditValueChange: (value: number) => void;
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
}

export const PriceEditCell = ({
  resolvedPrice,
  resolvedSource,
  resolvedSourceLabelKey,
  interval = "month",
  standardPrice,
  customPrice,
  hasAdminAccess,
  isEditing,
  editValue,
  onEditValueChange,
  onStartEdit,
  onSave,
  onCancel,
  isSaving,
}: PriceEditCellProps) => {
  const { t, i18n } = useTranslation();

  if (isEditing) {
    return (
      <div className="flex items-center gap-1">
        <Input
          type="number"
          min="0"
          step="0.01"
          value={editValue}
          onChange={(e) => onEditValueChange(parseFloat(e.target.value) || 0)}
          className="w-24 h-7 text-xs"
        />
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={onSave}
          disabled={isSaving}
        >
          <Save className="h-3 w-3 text-emerald-600" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={onCancel}
        >
          <XCircle className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-sm font-medium">{formatPrice(resolvedPrice, interval)}</span>
      {resolvedSource !== "default" && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-3 w-3 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">{translateSourceLabel(resolvedSourceLabelKey, t)}</p>
              {customPrice !== null && (
                <p className="text-[10px] mt-1">{t("customerSubscriptions.standardPrice")}: {formatCurrency(standardPrice, i18n.language)}</p>
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      {hasAdminAccess && (
        <Button
          size="sm"
          variant="ghost"
          className="h-5 w-5 p-0 opacity-50 hover:opacity-100"
          onClick={onStartEdit}
        >
          <Pencil className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
};
