import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useAdminRole } from "./useAdminRole";

export function useVerification() {
  const { user } = useAuth();
  const { isAdmin, isSuperAdmin } = useAdminRole();
  const queryClient = useQueryClient();

  // Fetch verification status for current user
  const { data: profile, isLoading } = useQuery({
    queryKey: ["user-verification", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, is_verified")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) {
        console.error("Error fetching verification status:", error);
        return null;
      }
      return data;
    },
    enabled: !!user?.id,
    staleTime: 60 * 1000, // Cache for 1 minute
  });

  // Simulate verification (sets is_verified to true)
  const simulateVerificationMutation = useMutation({
    mutationFn: async (profileId?: string | undefined) => {
      const targetProfileId = profileId || profile?.id;
      if (!targetProfileId) throw new Error("No profile ID");
      
      const { error } = await supabase
        .from("profiles")
        .update({ is_verified: true })
        .eq("id", targetProfileId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-verification"] });
      queryClient.invalidateQueries({ queryKey: ["organization-members"] });
    },
  });

  // Is the user verified, or is the user an admin/super_admin (they have unrestricted access)
  const isVerified = profile?.is_verified === true;
  const hasAccess = isVerified || isAdmin || isSuperAdmin;

  return {
    isVerified,
    isAdmin,
    isSuperAdmin,
    hasAccess,
    isLoading,
    profileId: profile?.id,
    simulateVerification: simulateVerificationMutation.mutate,
    isSimulating: simulateVerificationMutation.isPending,
  };
}
