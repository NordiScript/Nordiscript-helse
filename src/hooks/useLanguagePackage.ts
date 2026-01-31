import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Slug-based identifier for language package addon (stable across environments)
const LANGUAGE_PACKAGE_SLUG = "language_pack";

/**
 * Hook to check if an organization has an active language package subscription
 * Uses slug-based lookup for Stripe compatibility
 */
export function useLanguagePackage(organizationId: string | null | undefined) {
  // First, get the addon package ID by slug
  const { data: addonPackage } = useQuery({
    queryKey: ["addon-package-by-slug", LANGUAGE_PACKAGE_SLUG],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("id, name, base_price, slug")
        .eq("slug", LANGUAGE_PACKAGE_SLUG)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour - addon packages rarely change
  });

  // Then check for active subscription
  const { data: subscription, isLoading } = useQuery({
    queryKey: ["language-package-subscription", organizationId, addonPackage?.id],
    queryFn: async () => {
      if (!organizationId || !addonPackage?.id) return null;
      
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("id, status, locked_price")
        .eq("organization_id", organizationId)
        .eq("addon_package_id", addonPackage.id)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organizationId && !!addonPackage?.id,
  });

  return {
    hasLanguagePackage: !!subscription,
    subscription,
    addonPackage,
    isLoading,
  };
}

/**
 * Get the language package addon details
 */
export function useLanguagePackageAddon() {
  const { data: addon, isLoading } = useQuery({
    queryKey: ["addon-package-by-slug", LANGUAGE_PACKAGE_SLUG],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .eq("slug", LANGUAGE_PACKAGE_SLUG)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });

  return {
    addon,
    isLoading,
  };
}

export { LANGUAGE_PACKAGE_SLUG };
