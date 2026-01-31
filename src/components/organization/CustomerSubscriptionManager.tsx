import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, CreditCard, Filter } from "lucide-react";
import { usePriceResolver } from "@/hooks/usePriceResolver";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCustomerSubscriptions } from "./subscriptions/useCustomerSubscriptions";
import { SubscriptionPlansTable } from "./subscriptions/SubscriptionPlansTable";
import { AddonPackagesTable } from "./subscriptions/AddonPackagesTable";
import type { CustomerSubscriptionManagerProps } from "./subscriptions/types";

export const CustomerSubscriptionManager = ({
  organizationId,
  organizationName,
  persona,
  hasAdminAccess,
  onUpdate,
}: CustomerSubscriptionManagerProps) => {
  const { t } = useTranslation();
  const [editingPriceFor, setEditingPriceFor] = useState<string | null>(null);
  const [customPriceInput, setCustomPriceInput] = useState<number>(0);
  const [filterByPersona, setFilterByPersona] = useState<boolean>(true);

  // Use price resolver
  const {
    resolvePlanPrice,
    resolveAddonPrice,
    isLoading: priceResolverLoading,
  } = usePriceResolver({
    organizationId,
    persona,
  });

  // Use customer subscriptions hook
  const {
    isLoading: subscriptionsLoading,
    toggleSubscriptionMutation,
    saveCustomPriceMutation,
    isSubscriptionActive,
    getSubscription,
    getCustomPrice,
    filteredAddonPackages,
    filteredPricingPlans,
  } = useCustomerSubscriptions({
    organizationId,
    persona,
    onUpdate,
  });

  const startEditingPrice = (key: string, currentPrice: number) => {
    setEditingPriceFor(key);
    setCustomPriceInput(currentPrice);
  };

  const handleSavePlanPrice = (planId: string) => {
    saveCustomPriceMutation.mutate(
      { planId, customPrice: customPriceInput },
      { onSuccess: () => setEditingPriceFor(null) }
    );
  };

  const handleSaveAddonPrice = (addonId: string) => {
    saveCustomPriceMutation.mutate(
      { addonId, customPrice: customPriceInput },
      { onSuccess: () => setEditingPriceFor(null) }
    );
  };

  const isLoading = subscriptionsLoading || priceResolverLoading;

  if (isLoading) {
    return (
      <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  const plans = filteredPricingPlans(filterByPersona) || [];
  const addons = filteredAddonPackages(filterByPersona) || [];

  return (
    <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{t("customerSubscriptions.title")}</CardTitle>
              <CardDescription>
                {t("customerSubscriptions.description")} {organizationName}
                {persona && (
                  <Badge variant="outline" className="ml-2 text-xs capitalize">
                    {persona}
                  </Badge>
                )}
              </CardDescription>
            </div>
          </div>
          {persona && (
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={filterByPersona ? "default" : "outline"}
                      size="sm"
                      className="h-8 gap-1.5"
                      onClick={() => setFilterByPersona(!filterByPersona)}
                    >
                      <Filter className="h-3.5 w-3.5" />
                      <span className="text-xs capitalize">{persona}</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">
                      {filterByPersona 
                        ? `${t("customerSubscriptions.showingOnlyPersona")} ${persona}` 
                        : t("customerSubscriptions.showingAll")}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Pricing Plans Table */}
        <div>
          <h4 className="text-sm font-medium text-foreground flex items-center gap-2 mb-2">
            <CreditCard className="h-4 w-4" />
            {t("customerSubscriptions.subscriptionPlans")}
          </h4>
          <SubscriptionPlansTable
            plans={plans}
            hasAdminAccess={hasAdminAccess}
            editingPriceFor={editingPriceFor}
            customPriceInput={customPriceInput}
            onStartEdit={startEditingPrice}
            onCancelEdit={() => setEditingPriceFor(null)}
            onPriceInputChange={setCustomPriceInput}
            onSavePrice={handleSavePlanPrice}
            onToggleSubscription={(planId, isActive, price) =>
              toggleSubscriptionMutation.mutate({ planId, isActive, price })
            }
            resolvePlanPrice={resolvePlanPrice}
            isSubscriptionActive={(planId) => isSubscriptionActive(planId)}
            getSubscription={(planId) => getSubscription(planId)}
            getCustomPrice={(planId) => getCustomPrice(planId)}
            isSaving={saveCustomPriceMutation.isPending}
            isToggling={toggleSubscriptionMutation.isPending}
          />
        </div>

        {/* Addon Packages Table */}
        <div>
          <h4 className="text-sm font-medium text-foreground flex items-center gap-2 mb-2">
            <Package className="h-4 w-4" />
            {t("customerSubscriptions.addonPackages")}
          </h4>
          <AddonPackagesTable
            addons={addons}
            hasAdminAccess={hasAdminAccess}
            editingPriceFor={editingPriceFor}
            customPriceInput={customPriceInput}
            onStartEdit={startEditingPrice}
            onCancelEdit={() => setEditingPriceFor(null)}
            onPriceInputChange={setCustomPriceInput}
            onSavePrice={handleSaveAddonPrice}
            onToggleSubscription={(addonId, isActive, price) =>
              toggleSubscriptionMutation.mutate({ addonId, isActive, price })
            }
            resolveAddonPrice={resolveAddonPrice}
            isSubscriptionActive={(_, addonId) => isSubscriptionActive(undefined, addonId)}
            getSubscription={(_, addonId) => getSubscription(undefined, addonId)}
            getCustomPrice={(_, addonId) => getCustomPrice(undefined, addonId)}
            isSaving={saveCustomPriceMutation.isPending}
            isToggling={toggleSubscriptionMutation.isPending}
          />
        </div>
      </CardContent>
    </Card>
  );
};
