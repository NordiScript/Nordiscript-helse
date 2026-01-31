import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, Check, Globe } from "lucide-react";
import { PriceEditCell } from "./PriceEditCell";
import type { PricingPlan, CustomerSubscription } from "./types";

interface SubscriptionPlansTableProps {
  plans: PricingPlan[];
  hasAdminAccess: boolean;
  editingPriceFor: string | null;
  customPriceInput: number;
  onStartEdit: (key: string, price: number) => void;
  onCancelEdit: () => void;
  onPriceInputChange: (value: number) => void;
  onSavePrice: (planId: string) => void;
  onToggleSubscription: (planId: string, isActive: boolean, price: number) => void;
  resolvePlanPrice: (planId: string) => { price: number; source: string; sourceLabelKey: string };
  isSubscriptionActive: (planId?: string) => boolean;
  getSubscription: (planId?: string) => CustomerSubscription | undefined;
  getCustomPrice: (planId?: string) => number | null;
  isSaving: boolean;
  isToggling: boolean;
}

export const SubscriptionPlansTable = ({
  plans,
  hasAdminAccess,
  editingPriceFor,
  customPriceInput,
  onStartEdit,
  onCancelEdit,
  onPriceInputChange,
  onSavePrice,
  onToggleSubscription,
  resolvePlanPrice,
  isSubscriptionActive,
  getSubscription,
  getCustomPrice,
  isSaving,
  isToggling,
}: SubscriptionPlansTableProps) => {
  const { t } = useTranslation();

  if (!plans || plans.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2 text-center">
        {t("customerSubscriptions.noPlans")}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-8 text-xs">{t("customerSubscriptions.plan")}</TableHead>
          <TableHead className="h-8 text-xs w-[180px]">{t("customerSubscriptions.price")}</TableHead>
          <TableHead className="h-8 text-xs w-[90px]">{t("customerSubscriptions.status")}</TableHead>
          <TableHead className="h-8 text-xs w-[50px] text-right">{t("customerSubscriptions.active")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {plans.map((plan) => {
          const resolved = resolvePlanPrice(plan.id);
          const isActive = isSubscriptionActive(plan.id);
          const subscription = getSubscription(plan.id);
          const customPrice = getCustomPrice(plan.id);
          const isEditingThis = editingPriceFor === `plan-${plan.id}`;

          return (
            <TableRow key={plan.id} className={isActive ? "bg-primary/5" : ""}>
              <TableCell className="py-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{plan.name}</span>
                  {plan.persona && plan.persona !== "none" ? (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">
                      {plan.persona}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-purple-500/10 text-purple-600 border-purple-500/20 gap-0.5">
                      <Globe className="h-2.5 w-2.5" />
                      {t("customerSubscriptions.universal")}
                    </Badge>
                  )}
                </div>
                {plan.description && (
                  <p className="text-xs text-muted-foreground truncate max-w-[280px]">{plan.description}</p>
                )}
              </TableCell>
              <TableCell className="py-1.5">
                <PriceEditCell
                  itemId={plan.id}
                  itemType="plan"
                  resolvedPrice={resolved.price}
                  resolvedSource={resolved.source}
                  resolvedSourceLabelKey={resolved.sourceLabelKey}
                  interval={plan.interval}
                  standardPrice={plan.price}
                  customPrice={customPrice}
                  hasAdminAccess={hasAdminAccess}
                  isEditing={isEditingThis}
                  editValue={customPriceInput}
                  onEditValueChange={onPriceInputChange}
                  onStartEdit={() => onStartEdit(`plan-${plan.id}`, resolved.price)}
                  onSave={() => onSavePrice(plan.id)}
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
                      onToggleSubscription(plan.id, checked, resolved.price)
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
