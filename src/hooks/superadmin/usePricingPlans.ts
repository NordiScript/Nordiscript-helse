import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { handleError } from "@/lib/errorHandler";
import { toast } from "sonner";

export interface PricingPlan {
  id: string;
  name: string;
  display_name: string | null;
  description: string | null;
  price: number;
  interval: string;
  features: string[];
  cta_text: string | null;
  cta_link: string | null;
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
  stripe_price_id: string | null;
  persona: string | null;
  price_includes_vat: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanFormData {
  name: string;
  display_name: string;
  description: string;
  price: number;
  interval: string;
  features: string[];
  cta_text: string;
  cta_link: string;
  is_popular: boolean;
  is_active: boolean;
  sort_order: number;
  stripe_price_id: string;
  persona: string;
  price_includes_vat: boolean;
}

export const makeDefaultFormData = (t: (key: string) => string): PlanFormData => ({
  name: "",
  display_name: "",
  description: "",
  price: 0,
  interval: "month",
  features: [],
  cta_text: t("pricingPlans.defaults.ctaText"),
  cta_link: t("pricingPlans.defaults.ctaLink"),
  is_popular: false,
  is_active: true,
  sort_order: 0,
  stripe_price_id: "",
  persona: "",
  price_includes_vat: false,
});

export const getPersonas = (t: (key: string) => string) =>
  [
    { value: "", label: t("pricingPlans.personas.all") },
    { value: "helse", label: t("pricingPlans.personas.helse") },
    { value: "student", label: t("pricingPlans.personas.student") },
    { value: "field", label: t("pricingPlans.personas.field") },
    { value: "business", label: t("pricingPlans.personas.business") },
  ] as const;

interface UsePricingPlansOptions {
  t: (key: string, options?: Record<string, unknown>) => string;
  onSuccess?: () => void;
}

export function usePricingPlans({ t, onSuccess }: UsePricingPlansOptions) {
  const queryClient = useQueryClient();

  // Fetch all pricing plans (including inactive for admin view)
  const { data: plans, isLoading } = useQuery({
    queryKey: ["admin-pricing-plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return (data as unknown as PricingPlan[]) || [];
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: PlanFormData) => {
      const { error } = await supabase.from("pricing_plans").insert({
        name: data.name,
        display_name: data.display_name || data.name,
        description: data.description || null,
        price: data.price,
        interval: data.interval,
        features: data.features,
        cta_text: data.cta_text || t("pricingPlans.defaults.ctaText"),
        cta_link: data.cta_link || t("pricingPlans.defaults.ctaLink"),
        is_popular: data.is_popular,
        is_active: data.is_active,
        sort_order: data.sort_order,
        stripe_price_id: data.stripe_price_id || null,
        persona: data.persona || null,
        price_includes_vat: data.price_includes_vat,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pricing-plans"] });
      toast.success(t("pricingPlans.planCreated"));
      onSuccess?.();
    },
    onError: (error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PlanFormData }) => {
      const { error } = await supabase
        .from("pricing_plans")
        .update({
          name: data.name,
          display_name: data.display_name || data.name,
          description: data.description || null,
          price: data.price,
          interval: data.interval,
          features: data.features,
          cta_text: data.cta_text || t("pricingPlans.defaults.ctaText"),
          cta_link: data.cta_link || t("pricingPlans.defaults.ctaLink"),
          is_popular: data.is_popular,
          is_active: data.is_active,
          sort_order: data.sort_order,
          stripe_price_id: data.stripe_price_id || null,
          persona: data.persona || null,
          price_includes_vat: data.price_includes_vat,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pricing-plans"] });
      toast.success(t("pricingPlans.planUpdated"));
      onSuccess?.();
    },
    onError: (error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data: existingPlan } = await supabase
        .from("pricing_plans")
        .select("id")
        .eq("id", id)
        .single();

      if (!existingPlan) {
        throw new Error(t("pricingPlans.planNotFound"));
      }

      // Delete related customer_subscriptions first
      const { error: subsError } = await supabase
        .from("customer_subscriptions")
        .delete()
        .eq("pricing_plan_id", id);

      if (subsError) {
        throw new Error(t("pricingPlans.couldNotRemoveSubscriptions") + ": " + subsError.message);
      }

      // Delete related customer_price_overrides
      const { error: overrideError } = await supabase
        .from("customer_price_overrides")
        .delete()
        .eq("pricing_plan_id", id);

      if (overrideError) {
        throw new Error(t("pricingPlans.couldNotRemoveOverrides") + ": " + overrideError.message);
      }

      // Delete related organization_plan_pricing
      const { error: orgPricingError } = await supabase
        .from("organization_plan_pricing")
        .delete()
        .eq("pricing_plan_id", id);

      if (orgPricingError) {
        throw new Error(t("pricingPlans.couldNotRemoveOrgPricing") + ": " + orgPricingError.message);
      }

      // Clear pricing_plan_id from profiles
      const { error: profilesError } = await supabase
        .from("profiles")
        .update({ pricing_plan_id: null })
        .eq("pricing_plan_id", id);

      if (profilesError) {
        throw new Error(t("pricingPlans.couldNotRemoveFromProfiles") + ": " + profilesError.message);
      }

      // Clear pricing_plan_id from organizations
      const { error: orgsError } = await supabase
        .from("organizations")
        .update({ pricing_plan_id: null })
        .eq("pricing_plan_id", id);

      if (orgsError) {
        throw new Error(t("pricingPlans.couldNotRemoveFromOrgs") + ": " + orgsError.message);
      }

      const { error: orgsDefaultError } = await supabase
        .from("organizations")
        .update({ default_professional_plan_id: null })
        .eq("default_professional_plan_id", id);

      if (orgsDefaultError) {
        throw new Error(t("pricingPlans.couldNotRemoveFromOrgs") + ": " + orgsDefaultError.message);
      }

      // Now delete the pricing plan
      const { error } = await supabase.from("pricing_plans").delete().eq("id", id);
      if (error) throw error;

      // Verify deletion was successful
      const { data: stillExists } = await supabase
        .from("pricing_plans")
        .select("id")
        .eq("id", id)
        .maybeSingle();

      if (stillExists) {
        throw new Error(t("pricingPlans.deletionBlocked"));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pricing-plans"] });
      toast.success(t("pricingPlans.planDeleted"));
    },
    onError: (error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  // Deactivate mutation
  const deactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("pricing_plans")
        .update({ is_active: false })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pricing-plans"] });
      toast.success(t("pricingPlans.planDeactivated"));
    },
    onError: (error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  // Reactivate mutation
  const reactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("pricing_plans")
        .update({ is_active: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-pricing-plans"] });
      toast.success(t("pricingPlans.planReactivated"));
    },
    onError: (error) => {
      handleError(error, "pricing", (key) => toast.error(t(key)));
    },
  });

  return {
    plans,
    isLoading,
    createMutation,
    updateMutation,
    deleteMutation,
    deactivateMutation,
    reactivateMutation,
  };
}
