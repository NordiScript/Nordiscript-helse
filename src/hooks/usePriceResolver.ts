import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getIntlLocale } from "@/lib/formatUtils";

interface PricingPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  interval: string;
  features: string[];
  persona: string | null;
}

interface AddonPackage {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
  is_active: boolean;
}

interface AddonPersonaPricing {
  id: string;
  addon_package_id: string;
  persona: string;
  price: number;
  is_active: boolean;
}

interface CustomerPriceOverride {
  id: string;
  organization_id: string;
  pricing_plan_id: string | null;
  addon_package_id: string | null;
  custom_price: number;
  notes: string | null;
}

interface ResolvedPrice {
  price: number;
  source: "customer" | "persona" | "default";
  sourceLabelKey: string;
}

interface UsePriceResolverOptions {
  organizationId?: string | null;
  persona?: string | null;
}

// Translation keys for source labels
export const PRICE_SOURCE_KEYS = {
  customer: "pricing.customerPrice",
  standard: "pricing.standardPrice",
  personaSuffix: "pricing.personaPriceSuffix",
  unknownPlan: "pricing.unknownPlan",
  unknownAddon: "pricing.unknownAddon",
  unknown: "pricing.unknown",
} as const;

/**
 * Price Resolver Hook
 * 
 * Resolves prices with the following priority:
 * 1. Customer-specific price (customer_price_overrides)
 * 2. Persona-specific price (addon_package_persona_pricing)
 * 3. Default price (pricing_plans.price or addon_packages.base_price)
 */
export const usePriceResolver = (options: UsePriceResolverOptions) => {
  const { organizationId, persona } = options;

  // Fetch customer price overrides
  const { data: customerOverrides, isLoading: overridesLoading } = useQuery({
    queryKey: ["customer-price-overrides", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const { data, error } = await supabase
        .from("customer_price_overrides")
        .select("*")
        .eq("organization_id", organizationId);

      if (error) throw error;
      return data as CustomerPriceOverride[];
    },
    enabled: !!organizationId,
  });

  // Fetch addon packages
  const { data: addonPackages, isLoading: addonsLoading } = useQuery({
    queryKey: ["addon-packages"],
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

  // Fetch persona-specific addon pricing
  const { data: personaAddonPricing, isLoading: personaPricingLoading } = useQuery({
    queryKey: ["addon-persona-pricing", persona],
    queryFn: async () => {
      if (!persona) return [];
      const { data, error } = await supabase
        .from("addon_package_persona_pricing")
        .select("*")
        .eq("persona", persona)
        .eq("is_active", true);

      if (error) throw error;
      return data as AddonPersonaPricing[];
    },
    enabled: !!persona,
  });

  // Fetch pricing plans
  const { data: pricingPlans, isLoading: plansLoading } = useQuery({
    queryKey: ["pricing-plans-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .order("sort_order");

      if (error) throw error;
      return data as PricingPlan[];
    },
  });

  /**
   * Resolve price for a pricing plan
   */
  const resolvePlanPrice = (planId: string): ResolvedPrice => {
    const plan = pricingPlans?.find((p) => p.id === planId);
    if (!plan) {
      return { price: 0, source: "default", sourceLabelKey: PRICE_SOURCE_KEYS.unknownPlan };
    }

    // Priority 1: Customer-specific price
    if (customerOverrides) {
      const customerOverride = customerOverrides.find(
        (o) => o.pricing_plan_id === planId
      );
      if (customerOverride) {
        return {
          price: customerOverride.custom_price,
          source: "customer",
          sourceLabelKey: PRICE_SOURCE_KEYS.customer,
        };
      }
    }

    // Priority 2: No persona-specific pricing for plans (they filter by persona instead)
    // Plans are filtered by persona, not priced differently

    // Priority 3: Default price
    return {
      price: plan.price,
      source: "default",
      sourceLabelKey: PRICE_SOURCE_KEYS.standard,
    };
  };

  /**
   * Resolve price for an addon package
   */
  const resolveAddonPrice = (addonPackageId: string): ResolvedPrice => {
    const addon = addonPackages?.find((a) => a.id === addonPackageId);
    if (!addon) {
      return { price: 0, source: "default", sourceLabelKey: PRICE_SOURCE_KEYS.unknownAddon };
    }

    // Priority 1: Customer-specific price
    if (customerOverrides) {
      const customerOverride = customerOverrides.find(
        (o) => o.addon_package_id === addonPackageId
      );
      if (customerOverride) {
        return {
          price: customerOverride.custom_price,
          source: "customer",
          sourceLabelKey: PRICE_SOURCE_KEYS.customer,
        };
      }
    }

    // Priority 2: Persona-specific price
    if (personaAddonPricing && persona) {
      const personaPricing = personaAddonPricing.find(
        (p) => p.addon_package_id === addonPackageId
      );
      if (personaPricing) {
        return {
          price: personaPricing.price,
          source: "persona",
          sourceLabelKey: `persona:${persona}`, // Special format for persona-specific labels
        };
      }
    }

    // Priority 3: Default base price
    return {
      price: addon.base_price,
      source: "default",
      sourceLabelKey: PRICE_SOURCE_KEYS.standard,
    };
  };

  /**
   * Get all pricing plans filtered by persona (if provided)
   * Plans without a persona ("ingen persona" / null / "none") are always included as they are universal
   */
  const getPlansForPersona = (): PricingPlan[] => {
    if (!pricingPlans) return [];
    
    const isUniversalPlan = (p: PricingPlan) => !p.persona || p.persona === "none";
    
    // Always include plans without persona (universal plans) + persona-specific plans if persona is set
    if (!persona) {
      // No persona filter - return all plans
      return pricingPlans;
    }
    
    // Return plans that match the persona OR are universal (no persona / "none")
    return pricingPlans.filter(
      (p) => p.persona === persona || isUniversalPlan(p)
    );
  };

  /**
   * Get resolved prices for all addon packages
   */
  const getAllAddonPrices = (): Array<AddonPackage & { resolved: ResolvedPrice }> => {
    if (!addonPackages) return [];
    return addonPackages.map((addon) => ({
      ...addon,
      resolved: resolveAddonPrice(addon.id),
    }));
  };

  /**
   * Get resolved prices for all pricing plans (filtered by persona)
   */
  const getAllPlanPrices = (): Array<PricingPlan & { resolved: ResolvedPrice }> => {
    const plans = getPlansForPersona();
    return plans.map((plan) => ({
      ...plan,
      resolved: resolvePlanPrice(plan.id),
    }));
  };

  const isLoading = overridesLoading || addonsLoading || personaPricingLoading || plansLoading;

  return {
    // Core resolution functions
    resolvePlanPrice,
    resolveAddonPrice,
    
    // Bulk getters
    getPlansForPersona,
    getAllAddonPrices,
    getAllPlanPrices,
    
    // Raw data
    pricingPlans,
    addonPackages,
    customerOverrides,
    personaAddonPricing,
    
    // Loading state
    isLoading,
  };
};

/**
 * Helper function to format price for display
 * @param price - The price amount
 * @param interval - 'month' or 'year'
 * @param language - Language code ('no', 'en', 'sv')
 * @param translations - Optional translation object with keys: free, perMonth, perYear
 */
export const formatPrice = (
  price: number,
  interval: string = "month",
  language: string = "no",
  translations?: { free?: string; perMonth?: string; perYear?: string }
): string => {
  // Use formatUtils for consistent locale handling (imported at top)
  const locale = getIntlLocale(language);
  
  const freeText = translations?.free || (language === 'en' ? 'Free' : language === 'sv' ? 'Gratis' : 'Gratis');
  const perMonthText = translations?.perMonth || (language === 'en' ? '/mo' : language === 'sv' ? '/mån' : '/mnd');
  const perYearText = translations?.perYear || (language === 'en' ? '/yr' : language === 'sv' ? '/år' : '/år');
  
  if (price === 0) return freeText;
  
  const formattedPrice = new Intl.NumberFormat(locale, { 
    style: 'currency', 
    currency: 'NOK', 
    maximumFractionDigits: 0 
  }).format(price);
  
  const intervalText = interval === "month" ? perMonthText : interval === "year" ? perYearText : "";
  return `${formattedPrice}${intervalText}`;
};

/**
 * Standalone price resolver for use outside React components (e.g., in billing)
 */
export const resolvePrice = async (options: {
  organizationId: string;
  persona?: string | null;
  planId?: string | null;
  addonPackageId?: string | null;
}): Promise<ResolvedPrice> => {
  const { organizationId, persona, planId, addonPackageId } = options;

  // Validate input
  if (!planId && !addonPackageId) {
    throw new Error("Either planId or addonPackageId must be provided");
  }

  // Fetch customer override
  const { data: overrides } = await supabase
    .from("customer_price_overrides")
    .select("*")
    .eq("organization_id", organizationId);

  // For pricing plans
  if (planId) {
    // Check customer override
    const customerOverride = overrides?.find((o) => o.pricing_plan_id === planId);
    if (customerOverride) {
      return {
        price: customerOverride.custom_price,
        source: "customer",
        sourceLabelKey: PRICE_SOURCE_KEYS.customer,
      };
    }

    // Get default price from plan
    const { data: plan } = await supabase
      .from("pricing_plans")
      .select("price")
      .eq("id", planId)
      .single();

    return {
      price: plan?.price ?? 0,
      source: "default",
      sourceLabelKey: PRICE_SOURCE_KEYS.standard,
    };
  }

  // For addon packages
  if (addonPackageId) {
    // Check customer override
    const customerOverride = overrides?.find((o) => o.addon_package_id === addonPackageId);
    if (customerOverride) {
      return {
        price: customerOverride.custom_price,
        source: "customer",
        sourceLabelKey: PRICE_SOURCE_KEYS.customer,
      };
    }

    // Check persona-specific pricing
    if (persona) {
      const { data: personaPricing } = await supabase
        .from("addon_package_persona_pricing")
        .select("price")
        .eq("addon_package_id", addonPackageId)
        .eq("persona", persona)
        .eq("is_active", true)
        .single();

      if (personaPricing) {
        return {
          price: personaPricing.price,
          source: "persona",
          sourceLabelKey: `persona:${persona}`,
        };
      }
    }

    // Get default base price
    const { data: addon } = await supabase
      .from("addon_packages")
      .select("base_price")
      .eq("id", addonPackageId)
      .single();

    return {
      price: addon?.base_price ?? 0,
      source: "default",
      sourceLabelKey: PRICE_SOURCE_KEYS.standard,
    };
  }

  return { price: 0, source: "default", sourceLabelKey: PRICE_SOURCE_KEYS.unknown };
};
