import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { 
  FeatureKey, 
  ADDON_TO_FEATURE_MAP, 
  BASE_FEATURES,
  FEATURE_METADATA 
} from "@/lib/featureRegistry";

interface ActiveAddon {
  addon_package_id: string;
  addon_name: string;
  source: 'user' | 'organization';
}

interface FeatureAccessResult {
  // Core access check
  hasFeature: (feature: FeatureKey) => boolean;
  
  // Detailed information
  activeFeatures: FeatureKey[];
  activeAddons: ActiveAddon[];
  
  // Subscription mode
  isManagedByOrganization: boolean;
  
  // Loading state
  isLoading: boolean;
  
  // Helper for UI
  getFeatureMetadata: (feature: FeatureKey, language: 'no' | 'en') => {
    name: string;
    description: string;
  };
}

/**
 * Hook to check if the current user has access to specific features.
 * 
 * Checks in order:
 * 1. Base features (included in all subscriptions)
 * 2. User's personal addon packages (user_addon_packages)
 * 3. Organization's addon packages (customer_subscriptions) if user belongs to an org
 * 
 * If user belongs to an organization, they are in "managed mode" and their
 * personal addons may be overridden by organization settings.
 */
export function useFeatureAccess(): FeatureAccessResult {
  const { profile, loading: profileLoading } = useUserProfile();

  // Fetch user's personal addon packages
  const { data: userAddons, isLoading: userAddonsLoading } = useQuery({
    queryKey: ["user-feature-addons", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from("user_addon_packages")
        .select(`
          addon_package_id,
          is_active,
          addon_package:addon_packages(id, name)
        `)
        .eq("profile_id", profile.id)
        .eq("is_active", true);

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Fetch organization's addon packages (if user belongs to an org)
  const { data: orgAddons, isLoading: orgAddonsLoading } = useQuery({
    queryKey: ["org-feature-addons", profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return [];

      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select(`
          addon_package_id,
          status,
          addon_package:addon_packages(id, name)
        `)
        .eq("organization_id", profile.organization_id)
        .eq("status", "active")
        .not("addon_package_id", "is", null);

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.organization_id,
  });

  const isLoading = profileLoading || userAddonsLoading || orgAddonsLoading;
  const isManagedByOrganization = !!profile?.organization_id;

  // Compile list of active addons
  const activeAddons: ActiveAddon[] = [];

  // Add user addons (only if not managed by org, or as supplementary)
  if (userAddons) {
    for (const ua of userAddons) {
      const addon = ua.addon_package as unknown as { id: string; name: string } | null;
      if (addon) {
        activeAddons.push({
          addon_package_id: ua.addon_package_id,
          addon_name: addon.name,
          source: 'user',
        });
      }
    }
  }

  // Add organization addons
  if (orgAddons) {
    for (const oa of orgAddons) {
      const addon = oa.addon_package as unknown as { id: string; name: string } | null;
      if (addon && oa.addon_package_id) {
        // Avoid duplicates
        if (!activeAddons.some(a => a.addon_package_id === oa.addon_package_id)) {
          activeAddons.push({
            addon_package_id: oa.addon_package_id,
            addon_name: addon.name,
            source: 'organization',
          });
        }
      }
    }
  }

  // Determine active features from addons
  const activeFeatures: FeatureKey[] = [...BASE_FEATURES];

  for (const addon of activeAddons) {
    const addonNameLower = addon.addon_name.toLowerCase();
    const features = ADDON_TO_FEATURE_MAP[addonNameLower];
    if (features) {
      for (const feature of features) {
        if (!activeFeatures.includes(feature)) {
          activeFeatures.push(feature);
        }
      }
    }
  }

  // Core check function
  const hasFeature = (feature: FeatureKey): boolean => {
    return activeFeatures.includes(feature);
  };

  // Helper for UI display
  const getFeatureMetadata = (feature: FeatureKey, language: 'no' | 'en') => {
    const meta = FEATURE_METADATA[feature];
    return {
      name: language === 'no' ? meta.nameNo : meta.nameEn,
      description: language === 'no' ? meta.descriptionNo : meta.descriptionEn,
    };
  };

  return {
    hasFeature,
    activeFeatures,
    activeAddons,
    isManagedByOrganization,
    isLoading,
    getFeatureMetadata,
  };
}

/**
 * Simple standalone function to check feature access without React hooks.
 * Useful for edge functions or server-side logic.
 */
export async function checkFeatureAccess(
  userId: string,
  feature: FeatureKey
): Promise<boolean> {
  // Check base features
  if (BASE_FEATURES.includes(feature)) {
    return true;
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, organization_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!profile) return false;

  // Check user addons
  const { data: userAddons } = await supabase
    .from("user_addon_packages")
    .select("addon_package:addon_packages(name)")
    .eq("profile_id", profile.id)
    .eq("is_active", true);

  if (userAddons) {
    for (const ua of userAddons) {
      const addon = ua.addon_package as unknown as { name: string } | null;
      if (addon) {
        const features = ADDON_TO_FEATURE_MAP[addon.name.toLowerCase()];
        if (features?.includes(feature)) {
          return true;
        }
      }
    }
  }

  // Check organization addons
  if (profile.organization_id) {
    const { data: orgAddons } = await supabase
      .from("customer_subscriptions")
      .select("addon_package:addon_packages(name)")
      .eq("organization_id", profile.organization_id)
      .eq("status", "active")
      .not("addon_package_id", "is", null);

    if (orgAddons) {
      for (const oa of orgAddons) {
        const addon = oa.addon_package as unknown as { name: string } | null;
        if (addon) {
          const features = ADDON_TO_FEATURE_MAP[addon.name.toLowerCase()];
          if (features?.includes(feature)) {
            return true;
          }
        }
      }
    }
  }

  return false;
}
