import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useDevMode } from "@/contexts/DevModeContext";

export const useAdminRole = () => {
  const { user } = useAuth();
  const { isDevMode, devRole } = useDevMode();

  // Check for admin role
  const { data: hasAdminRole, isLoading: adminLoading } = useQuery({
    queryKey: ["user-admin-role", user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });

      if (error) {
        console.error("Error checking admin role:", error);
        return false;
      }

      return data ?? false;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Check for super_admin role
  const { data: hasSuperAdminRole, isLoading: superAdminLoading } = useQuery({
    queryKey: ["user-super-admin-role", user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "super_admin",
      });

      if (error) {
        console.error("Error checking super_admin role:", error);
        return false;
      }

      return data ?? false;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  // In dev mode, respect role override
  if (isDevMode && devRole !== null) {
    return {
      isAdmin: devRole === 'admin' || devRole === 'super_admin',
      isSuperAdmin: devRole === 'super_admin',
      isLoading: false,
    };
  }

  // Admin access includes both admin and super_admin roles
  const isAdmin = (hasAdminRole ?? false) || (hasSuperAdminRole ?? false);
  const isSuperAdmin = hasSuperAdminRole ?? false;
  const isLoading = adminLoading || superAdminLoading;

  return { isAdmin, isSuperAdmin, isLoading };
};
