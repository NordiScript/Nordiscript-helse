import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck } from "lucide-react";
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

interface StaffRoleCardsProps {
  staffMembers: StaffMember[] | undefined;
}

export const StaffRoleCards = ({ staffMembers }: StaffRoleCardsProps) => {
  const { t } = useSuperadminT();

  const superAdminCount = staffMembers?.filter(s => s.roles.includes("super_admin")).length || 0;
  const adminOnlyCount = staffMembers?.filter(s => s.roles.includes("admin") && !s.roles.includes("super_admin")).length || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-200">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-base">{t('staff.superAdminCard.title')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-2">
            {t('staff.superAdminCard.description')}
          </p>
          <Badge className="bg-amber-500">
            {superAdminCount} {t('staff.users')}
          </Badge>
        </CardContent>
      </Card>
      
      <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-base">{t('staff.adminCard.title')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-2">
            {t('staff.adminCard.description')}
          </p>
          <Badge className="bg-blue-500">
            {adminOnlyCount} {t('staff.users')}
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
};
