import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errorHandler";
import { Loader2, CreditCard, Languages, Check, X, Pencil, Building, Link2, Filter, Globe } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Language package addon ID (created in migration)
const LANGUAGE_PACKAGE_ADDON_ID = "language-package-addon";

interface OrganizationPricingCardProps {
  organizationId: string;
  parentId?: string | null;
  persona?: string | null;
  hasAdminAccess: boolean;
  onUpdate?: () => void;
}

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  interval: string;
  is_active: boolean;
  persona: string | null;
}

interface OrganizationPlanPricing {
  id: string;
  organization_id: string;
  pricing_plan_id: string;
  use_custom_price: boolean;
  custom_price: number;
}

interface AddonPackage {
  id: string;
  name: string;
  base_price: number;
  is_active: boolean;
}

interface CustomerSubscription {
  id: string;
  organization_id: string;
  addon_package_id: string | null;
  status: string;
  locked_price: number | null;
}

interface CustomerPriceOverride {
  id: string;
  organization_id: string;
  addon_package_id: string | null;
  custom_price: number;
}

export const OrganizationPricingCard = ({
  organizationId,
  parentId,
  persona,
  hasAdminAccess,
  onUpdate,
}: OrganizationPricingCardProps) => {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [filterByPersona, setFilterByPersona] = useState<boolean>(true);

  // Language package form state
  const [languagePackageForm, setLanguagePackageForm] = useState({
    is_active: false,
    use_custom_price: false,
    custom_price: 0,
  });

  // Plan pricing form state: { [planId]: { use_custom_price, custom_price } }
  const [planPricingForm, setPlanPricingForm] = useState<Record<string, { use_custom_price: boolean; custom_price: number }>>({});

  // Fetch language package addon
  const { data: languagePackageAddon, isLoading: addonLoading } = useQuery({
    queryKey: ["language-package-addon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .eq("id", LANGUAGE_PACKAGE_ADDON_ID)
        .single();

      if (error) {
        // If not found, return null instead of throwing
        if (error.code === "PGRST116") return null;
        throw error;
      }
      return data as AddonPackage;
    },
  });

  // Fetch organization's language package subscription
  const { data: languagePackageSubscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["org-language-subscription", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("addon_package_id", LANGUAGE_PACKAGE_ADDON_ID)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      return data as CustomerSubscription | null;
    },
    enabled: !!organizationId,
  });

  // Fetch organization's price override for language package
  const { data: languagePackagePriceOverride, isLoading: priceOverrideLoading } = useQuery({
    queryKey: ["org-language-price-override", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_price_overrides")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("addon_package_id", LANGUAGE_PACKAGE_ADDON_ID)
        .maybeSingle();

      if (error) throw error;
      return data as CustomerPriceOverride | null;
    },
    enabled: !!organizationId,
  });

  // Fetch all active pricing plans
  const { data: pricingPlans, isLoading: plansLoading } = useQuery({
    queryKey: ["pricing-plans-active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("id, name, price, interval, is_active, persona")
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      return data as PricingPlan[];
    },
  });

  // Filter pricing plans by persona
  const filteredPricingPlans = pricingPlans?.filter((plan) => {
    if (!filterByPersona || !persona) return true;
    const isUniversal = !plan.persona || plan.persona === "none";
    return isUniversal || plan.persona === persona;
  });

  // Fetch organization-specific plan pricing
  const { data: orgPlanPricing, isLoading: orgPricingLoading } = useQuery({
    queryKey: ["organization-plan-pricing", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organization_plan_pricing")
        .select("*")
        .eq("organization_id", organizationId);

      if (error) throw error;
      return data as OrganizationPlanPricing[];
    },
    enabled: !!organizationId,
  });

  // Fetch parent organization data if this is a child org
  const { data: parentOrg, isLoading: parentLoading } = useQuery({
    queryKey: ["parent-organization", parentId],
    queryFn: async () => {
      if (!parentId) return null;
      const { data, error } = await supabase
        .from("organizations")
        .select("id, name")
        .eq("id", parentId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!parentId,
  });

  // Fetch parent's language package subscription
  const { data: parentLanguageSubscription, isLoading: parentSubLoading } = useQuery({
    queryKey: ["parent-language-subscription", parentId],
    queryFn: async () => {
      if (!parentId) return null;
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("*")
        .eq("organization_id", parentId)
        .eq("addon_package_id", LANGUAGE_PACKAGE_ADDON_ID)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      return data as CustomerSubscription | null;
    },
    enabled: !!parentId,
  });

  // Fetch parent's price override for language package
  const { data: parentLanguagePriceOverride, isLoading: parentPriceLoading } = useQuery({
    queryKey: ["parent-language-price-override", parentId],
    queryFn: async () => {
      if (!parentId) return null;
      const { data, error } = await supabase
        .from("customer_price_overrides")
        .select("*")
        .eq("organization_id", parentId)
        .eq("addon_package_id", LANGUAGE_PACKAGE_ADDON_ID)
        .maybeSingle();

      if (error) throw error;
      return data as CustomerPriceOverride | null;
    },
    enabled: !!parentId,
  });

  // Fetch parent's plan pricing
  const { data: parentPlanPricing, isLoading: parentPlanPricingLoading } = useQuery({
    queryKey: ["parent-plan-pricing", parentId],
    queryFn: async () => {
      if (!parentId) return [];
      const { data, error } = await supabase
        .from("organization_plan_pricing")
        .select("*")
        .eq("organization_id", parentId);

      if (error) throw error;
      return data as OrganizationPlanPricing[];
    },
    enabled: !!parentId,
  });

  // Helper to get inherited language package price from parent
  const getInheritedLanguagePrice = (): number | null => {
    if (!parentId || !parentLanguageSubscription) return null;
    if (parentLanguagePriceOverride) {
      return parentLanguagePriceOverride.custom_price;
    }
    return languagePackageAddon?.base_price ?? null;
  };

  // Helper to get inherited plan price from parent
  const getInheritedPlanPrice = (planId: string, defaultPrice: number): { price: number; isCustom: boolean } => {
    if (!parentPlanPricing) return { price: defaultPrice, isCustom: false };
    const parentPricing = parentPlanPricing.find(p => p.pricing_plan_id === planId);
    if (parentPricing?.use_custom_price) {
      return { price: parentPricing.custom_price, isCustom: true };
    }
    return { price: defaultPrice, isCustom: false };
  };

  // Check if org has its own pricing set
  const hasOwnPricing = (planId: string): boolean => {
    return orgPlanPricing?.some(p => p.pricing_plan_id === planId && p.use_custom_price) ?? false;
  };

  const hasOwnLanguagePricing = (): boolean => {
    return !!languagePackagePriceOverride;
  };

  // Reset form when data changes
  useEffect(() => {
    const hasSubscription = !!languagePackageSubscription;
    const hasCustomPrice = !!languagePackagePriceOverride;
    
    setLanguagePackageForm({
      is_active: hasSubscription,
      use_custom_price: hasCustomPrice,
      custom_price: languagePackagePriceOverride?.custom_price ?? languagePackageAddon?.base_price ?? 0,
    });
  }, [languagePackageSubscription, languagePackagePriceOverride, languagePackageAddon]);

  useEffect(() => {
    if (pricingPlans) {
      const formState: Record<string, { use_custom_price: boolean; custom_price: number }> = {};
      for (const plan of pricingPlans) {
        const existingPricing = orgPlanPricing?.find(p => p.pricing_plan_id === plan.id);
        if (existingPricing?.use_custom_price) {
          formState[plan.id] = {
            use_custom_price: true,
            custom_price: existingPricing.custom_price,
          };
        } else if (parentId && parentPlanPricing) {
          const inherited = getInheritedPlanPrice(plan.id, plan.price);
          formState[plan.id] = {
            use_custom_price: false,
            custom_price: inherited.price,
          };
        } else {
          formState[plan.id] = {
            use_custom_price: false,
            custom_price: plan.price,
          };
        }
      }
      setPlanPricingForm(formState);
    }
  }, [pricingPlans, orgPlanPricing, parentPlanPricing, parentId]);

  // Update language package mutation
  const updateLanguagePackageMutation = useMutation({
    mutationFn: async (data: typeof languagePackageForm) => {
      const wasActive = !!languagePackageSubscription;
      const isNowActive = data.is_active;

      // Handle subscription status changes
      if (!wasActive && isNowActive) {
        // Create new subscription
        const { data: { user } } = await supabase.auth.getUser();
        let profileId = null;
        
        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("id")
            .eq("user_id", user.id)
            .single();
          profileId = profile?.id;
        }

        const { error: subError } = await supabase
          .from("customer_subscriptions")
          .insert({
            organization_id: organizationId,
            addon_package_id: LANGUAGE_PACKAGE_ADDON_ID,
            status: "active",
            activated_at: new Date().toISOString(),
            locked_price: data.use_custom_price ? data.custom_price : (languagePackageAddon?.base_price ?? 0),
            created_by: profileId,
          });
        
        if (subError) throw subError;

        // Send confirmation email
        if (profileId) {
          try {
            await supabase.functions.invoke("send-language-package-confirmation", {
              body: {
                organizationId,
                profileId,
                price: data.use_custom_price ? data.custom_price : (languagePackageAddon?.base_price ?? 0),
              },
            });
          } catch (emailErr) {
            console.error("Error sending confirmation email:", emailErr);
          }
        }
      } else if (wasActive && !isNowActive) {
        // Deactivate subscription
        const { error: deactivateError } = await supabase
          .from("customer_subscriptions")
          .update({
            status: "cancelled",
            deactivated_at: new Date().toISOString(),
          })
          .eq("id", languagePackageSubscription!.id);
        
        if (deactivateError) throw deactivateError;
      }

      // Handle price override changes
      if (data.is_active) {
        if (data.use_custom_price) {
          // Upsert price override
          const { error: priceError } = await supabase
            .from("customer_price_overrides")
            .upsert({
              organization_id: organizationId,
              addon_package_id: LANGUAGE_PACKAGE_ADDON_ID,
              custom_price: data.custom_price,
            }, {
              onConflict: "organization_id,addon_package_id",
            });
          
          if (priceError) throw priceError;
        } else if (languagePackagePriceOverride) {
          // Remove price override
          const { error: deleteError } = await supabase
            .from("customer_price_overrides")
            .delete()
            .eq("id", languagePackagePriceOverride.id);
          
          if (deleteError) throw deleteError;
        }
      }
    },
  });

  // Update plan pricing mutation
  const updatePlanPricingMutation = useMutation({
    mutationFn: async (planUpdates: Record<string, { use_custom_price: boolean; custom_price: number }>) => {
      for (const [planId, pricing] of Object.entries(planUpdates)) {
        if (pricing.use_custom_price) {
          const { error } = await supabase
            .from("organization_plan_pricing")
            .upsert({
              organization_id: organizationId,
              pricing_plan_id: planId,
              use_custom_price: pricing.use_custom_price,
              custom_price: pricing.custom_price,
            }, {
              onConflict: "organization_id,pricing_plan_id",
            });
          if (error) throw error;
        } else {
          await supabase
            .from("organization_plan_pricing")
            .delete()
            .eq("organization_id", organizationId)
            .eq("pricing_plan_id", planId);
        }
      }
    },
  });

  const handleSave = async () => {
    try {
      await Promise.all([
        updateLanguagePackageMutation.mutateAsync(languagePackageForm),
        updatePlanPricingMutation.mutateAsync(planPricingForm),
      ]);
      
      queryClient.invalidateQueries({ queryKey: ["organization", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["organization-plan-pricing", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["org-language-subscription", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["org-language-price-override", organizationId] });
      setIsEditing(false);
      onUpdate?.();
      toast.success(t('pricing.priceUpdated'));
    } catch (error: unknown) {
      console.error("Error updating pricing:", error);
      toast.error(t(getErrorMessage(error, "pricing")));
    }
  };

  const handleCancel = () => {
    // Reset forms
    const hasSubscription = !!languagePackageSubscription;
    const hasCustomPrice = !!languagePackagePriceOverride;
    
    setLanguagePackageForm({
      is_active: hasSubscription,
      use_custom_price: hasCustomPrice,
      custom_price: languagePackagePriceOverride?.custom_price ?? languagePackageAddon?.base_price ?? 0,
    });
    
    if (pricingPlans) {
      const formState: Record<string, { use_custom_price: boolean; custom_price: number }> = {};
      for (const plan of pricingPlans) {
        const existingPricing = orgPlanPricing?.find(p => p.pricing_plan_id === plan.id);
        if (existingPricing?.use_custom_price) {
          formState[plan.id] = {
            use_custom_price: true,
            custom_price: existingPricing.custom_price,
          };
        } else if (parentId && parentPlanPricing) {
          const inherited = getInheritedPlanPrice(plan.id, plan.price);
          formState[plan.id] = {
            use_custom_price: false,
            custom_price: inherited.price,
          };
        } else {
          formState[plan.id] = {
            use_custom_price: false,
            custom_price: plan.price,
          };
        }
      }
      setPlanPricingForm(formState);
    }
    
    setIsEditing(false);
  };

  // Calculate effective prices
  const getEffectiveLanguagePrice = (): number => {
    if (languagePackageForm.use_custom_price) {
      return languagePackageForm.custom_price;
    }
    const inherited = getInheritedLanguagePrice();
    if (inherited !== null) {
      return inherited;
    }
    return languagePackageAddon?.base_price ?? 0;
  };

  const getEffectivePlanPrice = (planId: string, defaultPrice: number): { price: number; source: "own" | "parent" | "default" } => {
    const formPricing = planPricingForm[planId];
    if (formPricing?.use_custom_price) {
      return { price: formPricing.custom_price, source: "own" };
    }
    if (parentId && parentPlanPricing) {
      const inherited = getInheritedPlanPrice(planId, defaultPrice);
      if (inherited.isCustom) {
        return { price: inherited.price, source: "parent" };
      }
    }
    return { price: defaultPrice, source: "default" };
  };

  const effectiveLanguagePrice = getEffectiveLanguagePrice();

  const isLoading = addonLoading || subscriptionLoading || priceOverrideLoading || plansLoading || orgPricingLoading || parentLoading || parentSubLoading || parentPriceLoading || parentPlanPricingLoading;
  const isSaving = updateLanguagePackageMutation.isPending || updatePlanPricingMutation.isPending;

  // Count custom prices
  const customPriceCount = Object.entries(planPricingForm).filter(([_, p]) => p.use_custom_price).length +
    (languagePackageForm.use_custom_price ? 1 : 0);

  // Count inherited prices from parent
  const inheritedPriceCount = parentId ? (
    (parentPlanPricing?.filter(p => p.use_custom_price).length ?? 0) +
    (parentLanguagePriceOverride ? 1 : 0)
  ) : 0;

  const formatPrice = (price: number, interval: string) => {
    const suffix = interval === "year" ? t('pricing.perYear') : t('pricing.perMonth');
    return `${price.toLocaleString(i18n.language === 'en' ? 'en-US' : 'nb-NO')} ${suffix}`;
  };

  if (isLoading) {
    return (
      <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{t('pricing.customerSpecificPrices')}</CardTitle>
              <CardDescription className="text-xs">
                {parentId ? t('pricing.inheritsFromParent') : t('pricing.manageCustomPrices')}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {persona && (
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
                        ? t('pricing.showingPlansFor', { persona }) 
                        : t('pricing.showingAllPlans')}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {parentId && inheritedPriceCount > 0 && !customPriceCount && (
              <Badge variant="outline" className="text-xs gap-1">
                <Link2 className="h-3 w-3" />
                {t('pricing.inherited')}
              </Badge>
            )}
            {customPriceCount > 0 && (
              <Badge className="bg-primary/10 text-primary border-primary/20">
                {customPriceCount} {customPriceCount > 1 ? t('pricing.ownPlural') : t('pricing.ownCustom')}
              </Badge>
            )}
            {hasAdminAccess && !isEditing && (
              <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4 mr-1" />
                {t('common.edit')}
              </Button>
            )}
          </div>
        </div>
        {parentId && parentOrg && (
          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
            <Building className="h-3.5 w-3.5" />
            <span>{t('pricing.parentOrg')}: {parentOrg.name}</span>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isEditing ? (
          // Edit mode
          <div className="space-y-6">
            {/* Language Package Section */}
            {languagePackageAddon && (
              <div className="space-y-4 pb-4 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{t('pricing.languagePackage')}</span>
                  {parentId && parentLanguageSubscription && !languagePackageForm.use_custom_price && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Link2 className="h-3 w-3" />
                      {t('pricing.inherited')}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="is_language_package_active" className="cursor-pointer text-sm">
                    {t('pricing.activateLanguagePackage')}
                  </Label>
                  <Switch
                    id="is_language_package_active"
                    checked={languagePackageForm.is_active}
                    onCheckedChange={(checked) =>
                      setLanguagePackageForm((prev) => ({ ...prev, is_active: checked }))
                    }
                  />
                </div>

                {languagePackageForm.is_active && (
                  <>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="lang_use_custom_price" className="cursor-pointer text-sm">
                        {t('pricing.useCustomPrice', { source: parentId ? t('pricing.inherited').toLowerCase() : t('pricing.standard').toLowerCase() })}
                      </Label>
                      <Switch
                        id="lang_use_custom_price"
                        checked={languagePackageForm.use_custom_price}
                        onCheckedChange={(checked) =>
                          setLanguagePackageForm((prev) => ({ ...prev, use_custom_price: checked }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {languagePackageForm.use_custom_price 
                          ? t('pricing.ownPrice') 
                          : parentId && getInheritedLanguagePrice() !== null 
                            ? t('pricing.inheritedFromParent') 
                            : t('pricing.standardPrice')}
                      </span>
                      {languagePackageForm.use_custom_price ? (
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          value={languagePackageForm.custom_price}
                          onChange={(e) =>
                            setLanguagePackageForm((prev) => ({
                              ...prev,
                              custom_price: parseFloat(e.target.value) || 0,
                            }))
                          }
                          className="w-32 h-8 text-right bg-background"
                        />
                      ) : (
                        <span className="font-medium">
                          {getEffectiveLanguagePrice().toLocaleString(i18n.language === 'en' ? 'en-US' : 'nb-NO')} {t('pricing.perMonth')}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Pricing Plans Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                <span className="font-medium text-sm">{t('pricing.subscriptionPlans')}</span>
              </div>

              {filteredPricingPlans?.map((plan) => {
                const planPricing = planPricingForm[plan.id];
                if (!planPricing) return null;

                const inherited = getInheritedPlanPrice(plan.id, plan.price);
                const effectiveDefault = parentId ? inherited.price : plan.price;
                const isInheritedFromParent = parentId && inherited.isCustom && !planPricing.use_custom_price;

                return (
                  <div key={plan.id} className="space-y-3 p-3 rounded-lg bg-muted/30 border border-border/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{plan.name}</span>
                        {(!plan.persona || plan.persona === "none") && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-purple-500/10 text-purple-600 border-purple-500/20 gap-0.5">
                            <Globe className="h-2.5 w-2.5" />
                            {t('pricing.universal')}
                          </Badge>
                        )}
                        {isInheritedFromParent && (
                          <Badge variant="outline" className="text-xs gap-1">
                            <Link2 className="h-3 w-3" />
                            {t('pricing.inherited')}
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          ({t('pricing.standard')}: {formatPrice(plan.price, plan.interval)})
                        </span>
                      </div>
                      <Switch
                        checked={planPricing.use_custom_price}
                        onCheckedChange={(checked) =>
                          setPlanPricingForm((prev) => ({
                            ...prev,
                            [plan.id]: {
                              ...prev[plan.id],
                              use_custom_price: checked,
                              custom_price: checked ? (prev[plan.id]?.custom_price ?? effectiveDefault) : effectiveDefault,
                            },
                          }))
                        }
                      />
                    </div>

                    {planPricing.use_custom_price ? (
                      <div className="flex items-center justify-between">
                        <Label className="text-sm text-muted-foreground">{t('pricing.ownPrice')}</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            value={planPricing.custom_price}
                            onChange={(e) =>
                              setPlanPricingForm((prev) => ({
                                ...prev,
                                [plan.id]: {
                                  ...prev[plan.id],
                                  custom_price: parseFloat(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-32 h-8 text-right bg-background"
                          />
                          <span className="text-sm text-muted-foreground">
                            {plan.interval === "year" ? t('pricing.perYear') : t('pricing.perMonth')}
                          </span>
                        </div>
                      </div>
                    ) : isInheritedFromParent ? (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{t('pricing.inheritedPriceFromParent')}</span>
                        <span className="font-medium">{formatPrice(inherited.price, plan.interval)}</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {t('common.save')}
              </Button>
              <Button size="sm" variant="outline" onClick={handleCancel}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          // View mode
          <div className="space-y-2">
            {/* Language Package Row */}
            {languagePackageAddon && (
              <div className="flex items-center justify-between text-sm py-2.5 px-3 rounded-lg bg-muted/30 border border-border/30">
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-primary" />
                  <span className="font-medium">{t('pricing.languagePackage')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {languagePackageForm.is_active ? (
                    <>
                      <span className="font-medium">{effectiveLanguagePrice.toLocaleString(i18n.language === 'en' ? 'en-US' : 'nb-NO')} {t('pricing.perMonth')}</span>
                      {languagePackageForm.use_custom_price ? (
                        <Badge variant="outline" className="text-xs">{t('pricing.own')}</Badge>
                      ) : parentId && getInheritedLanguagePrice() !== null ? (
                        <Badge variant="outline" className="text-xs gap-1">
                          <Link2 className="h-3 w-3" />
                          {t('pricing.inherited')}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">{t('pricing.standard')}</Badge>
                      )}
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        <Check className="h-3 w-3 mr-1" />
                        {t('common.active')}
                      </Badge>
                    </>
                  ) : (
                    <Badge variant="secondary">
                      <X className="h-3 w-3 mr-1" />
                      {t('pricing.notActive')}
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Pricing Plan Rows */}
            {filteredPricingPlans?.map((plan) => {
              const effective = getEffectivePlanPrice(plan.id, plan.price);
              const discount = effective.source !== "default" && plan.price > 0
                ? Math.round(((plan.price - effective.price) / plan.price) * 100)
                : 0;

              return (
                <div
                  key={plan.id}
                  className={`flex items-center justify-between text-sm py-2.5 px-3 rounded-lg border ${
                    effective.source === "own"
                      ? "bg-primary/5 border-primary/20" 
                      : effective.source === "parent"
                        ? "bg-amber-500/5 border-amber-500/20"
                        : "bg-muted/30 border-border/30"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                    <span className="font-medium">{plan.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {formatPrice(effective.price, plan.interval)}
                    </span>
                    {discount !== 0 && (
                      <Badge
                        variant="outline"
                        className={`text-xs ${discount > 0 ? "text-emerald-600 border-emerald-500/20" : "text-destructive border-destructive/20"}`}
                      >
                        {discount > 0 ? `-${discount}%` : `+${Math.abs(discount)}%`}
                      </Badge>
                    )}
                    {effective.source === "own" ? (
                      <Badge variant="outline" className="text-xs">{t('pricing.own')}</Badge>
                    ) : effective.source === "parent" ? (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Link2 className="h-3 w-3" />
                        {t('pricing.inherited')}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">{t('pricing.standard')}</Badge>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
