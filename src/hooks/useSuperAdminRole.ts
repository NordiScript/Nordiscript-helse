import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useDevMode } from "@/contexts/DevModeContext";

export const useSuperAdminRole = () => {
  const { user } = useAuth();
  const { isDevMode, devRole } = useDevMode();

  const { data: isSuperAdmin, isLoading } = useQuery({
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
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // In dev mode, respect role override
  if (isDevMode && devRole !== null) {
    return { isSuperAdmin: devRole === 'super_admin', isLoading: false };
  }

  return { isSuperAdmin: isSuperAdmin ?? false, isLoading };
};
