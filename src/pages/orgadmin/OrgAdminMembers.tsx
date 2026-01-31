import { useState } from "react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useOrganizationMembers } from "@/hooks/useOrganizationMembers";
import { useAdminRole } from "@/hooks/useAdminRole";
import { MembersList } from "@/components/organization/MembersList";
import { InviteMemberDialog } from "@/components/organization/InviteMemberDialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserPlus, Info } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslation } from "react-i18next";

interface InviteFormData {
  email: string;
  full_name: string;
  job_title: string;
}

const OrgAdminMembers = () => {
  const { t } = useTranslation();
  const { organization, profile, loading: profileLoading } = useUserProfile();
  const { isAdmin, isSuperAdmin } = useAdminRole();
  
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState<InviteFormData>({
    email: "",
    full_name: "",
    job_title: "",
  });

  const canManageOrg = isAdmin || isSuperAdmin;

  const {
    members,
    membersLoading,
    memberRoles,
    removeMemberMutation,
    inviteMemberMutation,
  } = useOrganizationMembers(organization?.id);

  const handleRemoveMember = (member: { id: string; full_name?: string | null; email?: string | null }) => {
    if (member.id === profile?.id) {
      toast.error(t('orgAdmin.members.cannotRemoveSelf'));
      return;
    }
    if (confirm(t('orgAdmin.members.confirmRemove', { name: member.full_name || member.email }))) {
      removeMemberMutation.mutate(member.id);
    }
  };

  const isLoading = profileLoading || membersLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            {t('orgAdmin.members.title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('orgAdmin.members.description')} {organization?.name}
          </p>
        </div>
        {canManageOrg && (
          <Button onClick={() => setIsInviteDialogOpen(true)} className="gap-2">
            <UserPlus className="h-4 w-4" />
            {t('orgAdmin.members.inviteMember')}
          </Button>
        )}
      </div>

      {/* Info alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          {t('orgAdmin.members.infoAlert')}
        </AlertDescription>
      </Alert>

      {/* Members list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('orgAdmin.members.teamMembers')}</CardTitle>
          <CardDescription>
            {members?.length || 0} {members?.length === 1 ? t('orgAdmin.members.memberCount') : t('orgAdmin.members.membersCount')} {t('orgAdmin.members.inOrganization')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MembersList
            members={members || []}
            membersLoading={membersLoading}
            memberRoles={memberRoles}
            currentProfileId={profile?.id}
            canManageOrg={canManageOrg}
            onInviteClick={() => setIsInviteDialogOpen(true)}
            onRemove={handleRemoveMember}
            isRemoving={removeMemberMutation.isPending}
          />
        </CardContent>
      </Card>

      {/* Invite dialog */}
      <InviteMemberDialog
        open={isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        form={inviteForm}
        onFormChange={setInviteForm}
        onSubmit={() => {
          if (!inviteForm.email || !inviteForm.full_name) {
            toast.error(t('orgAdmin.members.fillRequiredFields'));
            return;
          }
          inviteMemberMutation.mutate({
            email: inviteForm.email,
            full_name: inviteForm.full_name,
            job_title: inviteForm.job_title,
          }, {
            onSuccess: () => {
              setIsInviteDialogOpen(false);
              setInviteForm({ email: "", full_name: "", job_title: "" });
            }
          });
        }}
        isSubmitting={inviteMemberMutation.isPending}
      />
    </div>
  );
};

export default OrgAdminMembers;