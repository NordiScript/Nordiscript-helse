import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AddStaffDialog } from "@/components/superadmin/AddStaffDialog";
import { StaffTable } from "@/components/superadmin/StaffTable";
import { StaffRoleCards } from "@/components/superadmin/StaffRoleCards";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface StaffMember {
  id: string;
  user_id: string | null;
  full_name: string | null;
  email: string | null;
  created_at: string;
  roles: AppRole[];
}

const SuperAdminStaff = () => {
  const { t } = useSuperadminT();

  const { data: staffMembers, isLoading } = useQuery({
    queryKey: ["superadmin-staff"],
    queryFn: async () => {
      const { data: userRoles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .in("role", ["super_admin", "admin"]);

      if (rolesError) throw rolesError;
      if (!userRoles || userRoles.length === 0) return [];

      const userIds = [...new Set(userRoles.map(r => r.user_id))];

      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, user_id, full_name, email, created_at")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      const staffMap = new Map<string, StaffMember>();
      
      profiles?.forEach(profile => {
        if (profile.user_id) {
          const userRolesForProfile = userRoles
            .filter(r => r.user_id === profile.user_id)
            .map(r => r.role);
          
          staffMap.set(profile.user_id, {
            id: profile.id,
            user_id: profile.user_id,
            full_name: profile.full_name,
            email: profile.email,
            created_at: profile.created_at,
            roles: userRolesForProfile,
          });
        }
      });

      return Array.from(staffMap.values());
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('staff.title')}</h1>
          <p className="text-slate-500">{t('staff.subtitle')}</p>
        </div>
        
        <AddStaffDialog />
      </div>

      <StaffRoleCards staffMembers={staffMembers} />

      <Card>
        <CardHeader>
          <CardTitle>{t('staff.allStaff')}</CardTitle>
          <CardDescription>
            {t('staff.allStaffDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StaffTable staffMembers={staffMembers} isLoading={isLoading} />
        </CardContent>
      </Card>
    </div>
  );
};

export default SuperAdminStaff;
