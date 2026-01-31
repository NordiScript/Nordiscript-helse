import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check } from "lucide-react";
import { PriceEditCell } from "./PriceEditCell";
import type { AddonPackage, CustomerSubscription } from "./types";

interface AddonPackagesTableProps {
  addons: AddonPackage[];
  hasAdminAccess: boolean;
  editingPriceFor: string | null;
  customPriceInput: number;
  onStartEdit: (key: string, price: number) => void;
  onCancelEdit: () => void;
  onPriceInputChange: (value: number) => void;
  onSavePrice: (addonId: string) => void;
  onToggleSubscription: (addonId: string, isActive: boolean, price: number) => void;
  resolveAddonPrice: (addonId: string) => { price: number; source: string; sourceLabelKey: string };
  isSubscriptionActive: (planId?: string, addonId?: string) => boolean;
  getSubscription: (planId?: string, addonId?: string) => CustomerSubscription | undefined;
  getCustomPrice: (planId?: string, addonId?: string) => number | null;
  isSaving: boolean;
  isToggling: boolean;
}

export const AddonPackagesTable = ({
  addons,
  hasAdminAccess,
  editingPriceFor,
  customPriceInput,
  onStartEdit,
  onCancelEdit,
  onPriceInputChange,
  onSavePrice,
  onToggleSubscription,
  resolveAddonPrice,
  isSubscriptionActive,
  getSubscription,
  getCustomPrice,
  isSaving,
  isToggling,
}: AddonPackagesTableProps) => {
  const { t } = useTranslation();

  if (!addons || addons.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2 text-center">
        {t("customerSubscriptions.noAddons")}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-8 text-xs">{t("customerSubscriptions.package")}</TableHead>
          <TableHead className="h-8 text-xs w-[180px]">{t("customerSubscriptions.price")}</TableHead>
          <TableHead className="h-8 text-xs w-[90px]">{t("customerSubscriptions.status")}</TableHead>
          <TableHead className="h-8 text-xs w-[50px] text-right">{t("customerSubscriptions.active")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {addons.map((addon) => {
          const resolved = resolveAddonPrice(addon.id);
          const isActive = isSubscriptionActive(undefined, addon.id);
          const subscription = getSubscription(undefined, addon.id);
          const customPrice = getCustomPrice(undefined, addon.id);
          const isEditingThis = editingPriceFor === `addon-${addon.id}`;

          return (
            <TableRow key={addon.id} className={isActive ? "bg-primary/5" : ""}>
              <TableCell className="py-1.5">
                <span className="font-medium text-sm">{addon.name}</span>
                {addon.description && (
                  <p className="text-xs text-muted-foreground truncate max-w-[280px]">{addon.description}</p>
                )}
              </TableCell>
              <TableCell className="py-1.5">
                <PriceEditCell
                  itemId={addon.id}
                  itemType="addon"
                  resolvedPrice={resolved.price}
                  resolvedSource={resolved.source}
                  resolvedSourceLabelKey={resolved.sourceLabelKey}
                  interval="month"
                  standardPrice={addon.base_price}
                  customPrice={customPrice}
                  hasAdminAccess={hasAdminAccess}
                  isEditing={isEditingThis}
                  editValue={customPriceInput}
                  onEditValueChange={onPriceInputChange}
                  onStartEdit={() => onStartEdit(`addon-${addon.id}`, resolved.price)}
                  onSave={() => onSavePrice(addon.id)}
                  onCancel={onCancelEdit}
                  isSaving={isSaving}
                />
              </TableCell>
              <TableCell className="py-1.5">
                {isActive ? (
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] px-1.5 py-0">
                    <Check className="h-3 w-3 mr-0.5" />
                    {t("customerSubscriptions.active")}
                  </Badge>
                ) : subscription?.deactivated_at ? (
                  <span className="text-xs text-muted-foreground">{t("customerSubscriptions.deactivated")}</span>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="py-1.5 text-right">
                {hasAdminAccess && (
                  <Switch
                    checked={isActive}
                    onCheckedChange={(checked) =>
                      onToggleSubscription(addon.id, checked, resolved.price)
                    }
                    disabled={isToggling}
                    className="scale-90"
                  />
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
