import { useState, useEffect } from "react";
import { Building, Loader2, Lock, Crown } from "lucide-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useToast } from "@/hooks/use-toast";
import { useOrganizationMembers, type Member, type InviteFormData } from "@/hooks/useOrganizationMembers";
import { MembersList } from "@/components/organization/MembersList";
import { InviteMemberDialog } from "@/components/organization/InviteMemberDialog";
import { DefaultPersonaSettings } from "@/components/organization/DefaultPersonaSettings";
import { useTranslation } from "react-i18next";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";

const OrganizationSettings = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-sidebar-foreground" : "text-lg font-semibold text-foreground"}>
          {t('organizationSettings.title')}
        </h1>
        <p className={isStudent ? "text-sm text-sidebar-foreground/70" : "text-sm text-muted-foreground"}>
          {t('organizationSettings.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);
  const { profile, organization, loading: profileLoading } = useUserProfile();
  const { isAdmin, isSuperAdmin, isLoading: adminLoading } = useAdminRole();
  const { toast } = useToast();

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

  const handleRemoveMember = (member: Member) => {
    if (member.id === profile?.id) {
      toast({ title: t('organizationSettings.notAllowed'), description: t('organizationSettings.cannotRemoveSelf'), variant: "destructive" });
      return;
    }
    if (confirm(t('organizationSettings.confirmRemove', { name: member.full_name || member.email }))) {
      removeMemberMutation.mutate(member.id);
    }
  };

  const handleInvite = () => {
    if (!inviteForm.email.trim() || !inviteForm.full_name.trim()) {
      toast({ title: t('inviteUser.missingInfo'), description: t('inviteUser.fillNameEmail'), variant: "destructive" });
      return;
    }
    inviteMemberMutation.mutate(inviteForm, {
      onSuccess: () => {
        setIsInviteDialogOpen(false);
        setInviteForm({ email: "", full_name: "", job_title: "" });
      },
    });
  };

  if (profileLoading || adminLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // User is not part of an organization
  if (!organization) {
    return (
      <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('organizationSettings.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('organizationSettings.description')}</p>
        </div>
        <div className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-md bg-muted/50 flex items-center justify-center mb-4">
            <Building className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">{t('organizationSettings.noOrganization')}</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            {t('organizationSettings.noOrganizationDesc')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Organization info */}
      <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('organizationSettings.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('organizationSettings.orgInfo')}</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/20 flex items-center justify-center">
              <Building className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">{organization.name}</h3>
              <p className="text-sm text-muted-foreground">{t('organizationSettings.yourWorkplace')}</p>
            </div>
            {canManageOrg && (
              <span className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-md flex items-center gap-1.5">
                <Crown className="h-3 w-3" />
                {t('organizationSettings.administrator')}
              </span>
            )}
          </div>
          
          {!canManageOrg && (
            <div className="pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Lock className="h-4 w-4" />
                {t('organizationSettings.contactAdmin')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Default Persona Settings - Admin only */}
      {canManageOrg && (
        <DefaultPersonaSettings
          organizationId={organization.id}
          currentDefaultPersona={organization.default_persona}
        />
      )}

      {/* Team members */}
      <MembersList
        members={members}
        membersLoading={membersLoading}
        memberRoles={memberRoles}
        currentProfileId={profile?.id}
        canManageOrg={canManageOrg}
        onInviteClick={() => setIsInviteDialogOpen(true)}
        onRemove={handleRemoveMember}
        isRemoving={removeMemberMutation.isPending}
      />

      {/* Invite Dialog */}
      <InviteMemberDialog
        open={isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        form={inviteForm}
        onFormChange={setInviteForm}
        onSubmit={handleInvite}
        isSubmitting={inviteMemberMutation.isPending}
        defaultPersona={organization.default_persona}
      />
    </div>
  );
};

export default OrganizationSettings;