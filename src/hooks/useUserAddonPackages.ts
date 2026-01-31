import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface AddonPackage {
  id: string;
  name: string;
  description: string | null;
  base_price: number;
}

export interface UserAddonPackage {
  id: string;
  profile_id: string;
  addon_package_id: string;
  is_active: boolean;
  activated_at: string;
  deactivated_at: string | null;
  addon_package: AddonPackage;
}

export function useUserAddonPackages(profileIds: string[]) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all available addon packages
  const { data: addonPackages, isLoading: packagesLoading } = useQuery({
    queryKey: ["addon-packages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("id, name, description, base_price")
        .eq("is_active", true)
        .order("sort_order");

      if (error) throw error;
      return data as AddonPackage[];
    },
  });

  // Fetch user addon packages for all profile IDs
  const { data: userAddonPackages, isLoading: userPackagesLoading } = useQuery({
    queryKey: ["user-addon-packages", profileIds],
    queryFn: async () => {
      if (profileIds.length === 0) return [];

      const { data, error } = await supabase
        .from("user_addon_packages")
        .select(`
          id,
          profile_id,
          addon_package_id,
          is_active,
          activated_at,
          deactivated_at,
          addon_package:addon_packages(id, name, description, base_price)
        `)
        .in("profile_id", profileIds);

      if (error) throw error;
      return data as unknown as UserAddonPackage[];
    },
    enabled: profileIds.length > 0,
  });

  // Toggle addon package for a user
  const toggleAddonMutation = useMutation({
    mutationFn: async ({ profileId, addonPackageId, currentlyActive }: { 
      profileId: string; 
      addonPackageId: string; 
      currentlyActive: boolean 
    }) => {
      // Check if there's an existing record
      const { data: existing } = await supabase
        .from("user_addon_packages")
        .select("id")
        .eq("profile_id", profileId)
        .eq("addon_package_id", addonPackageId)
        .maybeSingle();

      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from("user_addon_packages")
          .update({
            is_active: !currentlyActive,
            deactivated_at: currentlyActive ? new Date().toISOString() : null,
            activated_at: !currentlyActive ? new Date().toISOString() : undefined,
          })
          .eq("id", existing.id);
        
        if (error) throw error;
      } else {
        // Insert new record
        const { data: profile } = await supabase.auth.getUser();
        const { data: currentProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("user_id", profile.user?.id)
          .maybeSingle();

        const { error } = await supabase
          .from("user_addon_packages")
          .insert({
            profile_id: profileId,
            addon_package_id: addonPackageId,
            is_active: true,
            activated_by: currentProfile?.id || null,
          });
        
        if (error) throw error;
      }
    },
    onSuccess: (_, { currentlyActive }) => {
      queryClient.invalidateQueries({ queryKey: ["user-addon-packages"] });
      toast({
        title: currentlyActive ? t('addon.deactivated') : t('addon.activated'),
        description: currentlyActive 
          ? t('addon.deactivatedDesc')
          : t('addon.activatedDesc'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('addon.toggleError'),
        variant: "destructive",
      });
    },
  });

  // Helper function to get active addons for a specific profile
  const getActiveAddonsForProfile = (profileId: string): UserAddonPackage[] => {
    return userAddonPackages?.filter(
      uap => uap.profile_id === profileId && uap.is_active
    ) || [];
  };

  // Helper function to check if an addon is active for a profile
  const isAddonActiveForProfile = (profileId: string, addonPackageId: string): boolean => {
    return userAddonPackages?.some(
      uap => uap.profile_id === profileId && uap.addon_package_id === addonPackageId && uap.is_active
    ) || false;
  };

  // Calculate total addon price for a profile
  const getTotalAddonPriceForProfile = (profileId: string): number => {
    const activeAddons = getActiveAddonsForProfile(profileId);
    return activeAddons.reduce((sum, addon) => sum + (addon.addon_package?.base_price || 0), 0);
  };

  return {
    addonPackages,
    userAddonPackages,
    isLoading: packagesLoading || userPackagesLoading,
    toggleAddonMutation,
    getActiveAddonsForProfile,
    isAddonActiveForProfile,
    getTotalAddonPriceForProfile,
  };
}