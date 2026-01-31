import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { handleError } from "@/lib/errorHandler";
import type { CustomerSubscription, PricingPlan, AddonPackage, AddonPackagePersonaPricing } from "./types";

interface UseCustomerSubscriptionsOptions {
  organizationId: string;
  persona?: string | null;
  onUpdate?: () => void;
}

export const useCustomerSubscriptions = ({ organizationId, persona, onUpdate }: UseCustomerSubscriptionsOptions) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch pricing plans (filtered by persona)
  const { data: pricingPlans, isLoading: plansLoading } = useQuery({
    queryKey: ["pricing-plans-for-customer", persona],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      
      return (data as PricingPlan[]).filter(
        (plan) => !plan.persona || plan.persona === "none" || plan.persona === persona
      );
    },
  });

  // Fetch addon packages
  const { data: addonPackages, isLoading: addonsLoading } = useQuery({
    queryKey: ["addon-packages-active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      return data as AddonPackage[];
    },
  });

  // Fetch addon package persona pricing
  const { data: addonPersonaPricing } = useQuery({
    queryKey: ["addon-package-persona-pricing"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_package_persona_pricing")
        .select("addon_package_id, persona")
        .eq("is_active", true);

      if (error) throw error;
      return data as AddonPackagePersonaPricing[];
    },
  });

  // Fetch customer subscriptions
  const { data: subscriptions, isLoading: subscriptionsLoading } = useQuery({
    queryKey: ["customer-subscriptions", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("*")
        .eq("organization_id", organizationId);

      if (error) throw error;
      return data as CustomerSubscription[];
    },
    enabled: !!organizationId,
  });

  // Fetch customer price overrides
  const { data: priceOverrides } = useQuery({
    queryKey: ["customer-price-overrides", organizationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_price_overrides")
        .select("*")
        .eq("organization_id", organizationId);

      if (error) throw error;
      return data;
    },
    enabled: !!organizationId,
  });

  // Toggle subscription mutation
  const toggleSubscriptionMutation = useMutation({
    mutationFn: async ({
      planId,
      addonId,
      isActive,
      price,
    }: {
      planId?: string;
      addonId?: string;
      isActive: boolean;
      price: number;
    }) => {
      const existingSub = subscriptions?.find(
        (s) =>
          (planId && s.pricing_plan_id === planId) ||
          (addonId && s.addon_package_id === addonId)
      );

      if (isActive) {
        const now = new Date().toISOString();
        if (existingSub) {
          const { error } = await supabase
            .from("customer_subscriptions")
            .update({
              status: "active",
              activated_at: now,
              deactivated_at: null,
              billing_status: "pending",
              locked_price: price,
              billing_ready_at: now,
              synced_at: null,
              fiken_invoice_id: null,
            })
            .eq("id", existingSub.id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("customer_subscriptions")
            .insert({
              organization_id: organizationId,
              pricing_plan_id: planId || null,
              addon_package_id: addonId || null,
              status: "active",
              activated_at: now,
              billing_status: "pending",
              locked_price: price,
              billing_ready_at: now,
            });
          if (error) throw error;
        }
      } else {
        if (existingSub) {
          const { error } = await supabase
            .from("customer_subscriptions")
            .update({
              status: "inactive",
              deactivated_at: new Date().toISOString(),
              billing_status: existingSub.billing_status === "pending" ? "cancelled" : existingSub.billing_status,
            })
            .eq("id", existingSub.id);
          if (error) throw error;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-subscriptions", organizationId] });
      toast.success(t("customerSubscriptions.subscriptionUpdated"));
      onUpdate?.();
    },
    onError: (error: Error) => {
      handleError(error, "subscription", (key) => toast.error(t(key)));
    },
  });

  // Save custom price mutation
  const saveCustomPriceMutation = useMutation({
    mutationFn: async ({
      planId,
      addonId,
      customPrice,
    }: {
      planId?: string;
      addonId?: string;
      customPrice: number;
    }) => {
      const existingOverride = priceOverrides?.find(
        (o) =>
          (planId && o.pricing_plan_id === planId) ||
          (addonId && o.addon_package_id === addonId)
      );

      if (existingOverride) {
        const { error } = await supabase
          .from("customer_price_overrides")
          .update({ custom_price: customPrice })
          .eq("id", existingOverride.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("customer_price_overrides")
          .insert({
            organization_id: organizationId,
            pricing_plan_id: planId || null,
            addon_package_id: addonId || null,
            custom_price: customPrice,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-price-overrides", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["customer-subscriptions", organizationId] });
      toast.success(t("customerSubscriptions.customPriceSaved"));
      onUpdate?.();
    },
    onError: (error: Error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  // Remove custom price mutation
  const removeCustomPriceMutation = useMutation({
    mutationFn: async ({ planId, addonId }: { planId?: string; addonId?: string }) => {
      const existingOverride = priceOverrides?.find(
        (o) =>
          (planId && o.pricing_plan_id === planId) ||
          (addonId && o.addon_package_id === addonId)
      );

      if (existingOverride) {
        const { error } = await supabase
          .from("customer_price_overrides")
          .delete()
          .eq("id", existingOverride.id);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-price-overrides", organizationId] });
      toast.success(t("customerSubscriptions.customPriceRemoved"));
      onUpdate?.();
    },
  });

  // Helper functions
  const isSubscriptionActive = (planId?: string, addonId?: string): boolean => {
    const sub = subscriptions?.find(
      (s) =>
        (planId && s.pricing_plan_id === planId) ||
        (addonId && s.addon_package_id === addonId)
    );
    return sub?.status === "active";
  };

  const getSubscription = (planId?: string, addonId?: string): CustomerSubscription | undefined => {
    return subscriptions?.find(
      (s) =>
        (planId && s.pricing_plan_id === planId) ||
        (addonId && s.addon_package_id === addonId)
    );
  };

  const hasCustomPrice = (planId?: string, addonId?: string): boolean => {
    return !!priceOverrides?.find(
      (o) =>
        (planId && o.pricing_plan_id === planId) ||
        (addonId && o.addon_package_id === addonId)
    );
  };

  const getCustomPrice = (planId?: string, addonId?: string): number | null => {
    const override = priceOverrides?.find(
      (o) =>
        (planId && o.pricing_plan_id === planId) ||
        (addonId && o.addon_package_id === addonId)
    );
    return override?.custom_price ?? null;
  };

  // Filter addon packages by persona
  const filteredAddonPackages = (filterByPersona: boolean) => addonPackages?.filter((addon) => {
    if (!filterByPersona || !persona) return true;
    
    const hasPersonaPricing = addonPersonaPricing?.some(
      (p) => p.addon_package_id === addon.id && p.persona === persona
    );
    const hasAnyPersonaPricing = addonPersonaPricing?.some(
      (p) => p.addon_package_id === addon.id
    );
    
    return hasPersonaPricing || !hasAnyPersonaPricing;
  });

  // Filter pricing plans by persona
  const filteredPricingPlans = (filterByPersona: boolean) => pricingPlans?.filter((plan) => {
    if (!filterByPersona || !persona) return true;
    const isUniversal = !plan.persona || plan.persona === "none";
    return isUniversal || plan.persona === persona;
  });

  return {
    pricingPlans,
    addonPackages,
    subscriptions,
    priceOverrides,
    isLoading: plansLoading || addonsLoading || subscriptionsLoading,
    toggleSubscriptionMutation,
    saveCustomPriceMutation,
    removeCustomPriceMutation,
    isSubscriptionActive,
    getSubscription,
    hasCustomPrice,
    getCustomPrice,
    filteredAddonPackages,
    filteredPricingPlans,
  };
};
