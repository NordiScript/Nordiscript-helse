import { useQuery } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";

export interface PricingPlan {
  id: string;
  name: string;
  display_name: string | null;
  price: number;
  interval: string;
  persona: string | null;
}

export function usePricingPlansData() {
  const { t } = useSuperadminT();

  const { data: pricingPlans, isLoading: plansLoading } = useQuery({
    queryKey: ["pricing-plans-active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("id, name, display_name, price, interval, persona")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return data as PricingPlan[];
    },
  });

  // Group pricing plans by persona
  const groupedPlans = pricingPlans?.reduce((acc, plan) => {
    const persona = plan.persona || "none";
    if (!acc[persona]) acc[persona] = [];
    acc[persona].push(plan);
    return acc;
  }, {} as Record<string, PricingPlan[]>);

  const getPersonaLabel = (persona: string) => {
    switch (persona) {
      case "helse": return t("organization.persona_healthcare");
      case "student": return t("organization.persona_student");
      case "field": return t("organization.persona_field");
      case "business": return t("organization.persona_business");
      case "none": return t("organization.persona_general");
      default: return persona;
    }
  };

  const formatPlanName = (plan: PricingPlan) => {
    const displayName = plan.display_name || plan.name;
    const intervalLabel = plan.interval === "month" 
      ? t("organization.interval_month") 
      : plan.interval === "year" 
        ? t("organization.interval_year") 
        : "";
    return `${displayName} - ${plan.price} kr${intervalLabel ? `/${intervalLabel}` : ""}`;
  };

  return {
    pricingPlans,
    plansLoading,
    groupedPlans,
    getPersonaLabel,
    formatPlanName,
  };
}
