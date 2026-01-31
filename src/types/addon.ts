import type { Database } from "@/integrations/supabase/types";

// Base addon package type from database
export type AddonPackageRow = Database["public"]["Tables"]["addon_packages"]["Row"];

// Extended addon package with slug (always present in our data)
export type AddonPackage = AddonPackageRow & {
  slug: string | null;
};

// Addon package with resolved pricing
export type AddonPackageWithPricing = AddonPackage & {
  resolved_price?: number;
  price_source?: "override" | "persona" | "base";
};

// Pricing plan with all fields used in UI
export type PricingPlanFull = {
  id: string;
  name: string;
  price: number;
  interval: string;
  description?: string | null;
  features?: unknown;
};

// Customer subscription with addon package relation
export type CustomerSubscriptionWithAddon = Database["public"]["Tables"]["customer_subscriptions"]["Row"] & {
  addon_package?: { id: string; name: string; slug: string | null } | null;
  pricing_plan?: { id: string; name: string; price: number; interval: string } | null;
};

// Child organization with pricing plan (partial select)
export type ChildOrganizationWithPlan = {
  id: string;
  name: string;
  customer_number: string | null;
  status: Database["public"]["Enums"]["customer_status"] | null;
  mrr_value: number | null;
  pricing_plans: { id: string; name: string } | null;
};

// Organization with pricing plan relation (deprecated, use specific types)
export type OrganizationWithPricingPlan = Database["public"]["Tables"]["organizations"]["Row"] & {
  pricing_plans?: {
    id: string;
    name: string;
    price: number;
    interval: string;
  } | null;
};
