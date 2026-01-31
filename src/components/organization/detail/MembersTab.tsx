import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Trash2, ChevronDown, RotateCcw, Loader2 } from "lucide-react";
import { format } from "date-fns";
import i18n from "@/lib/i18n";
import { getDateLocale } from "@/lib/formatUtils";
import { SuperAdminMembersList } from "@/components/organization/SuperAdminMembersList";
import type { Profile, MemberWithPlan } from "@/hooks/useOrganizationDetail";
import type { PersonaType } from "@/contexts/PersonaContext";

interface MembersTabProps {
  members: MemberWithPlan[] | undefined;
  membersLoading: boolean;
  memberRoles: Record<string, string[]> | undefined;
  pricingPlans: { id: string; name: string; price: number; interval: string; persona: string | null }[] | undefined;
  organizationId: string;
  primaryContactId: string | null;
  hasAdminAccess: boolean;
  isSuperAdmin: boolean;
  removedMembers: (Profile & { removed_at?: string | null })[] | undefined;
  
  // Actions
  onAddEmployee: () => void;
  onInviteUser: () => void;
  onEditMember: (member: Profile) => void;
  onDeleteMember: (member: Profile) => void;
  onViewEmailLogs: (member: Profile) => void;
  onSetPrimaryContact: (memberId: string) => void;
  onVerifyMember: (memberId: string) => void;
  onUpdatePricingPlan: (params: {
    profileId: string;
    pricingPlanId: string | null;
    memberName: string;
    oldPlanName: string | null;
    newPlanName: string | null;
  }) => void;
  onUpdateMemberPersona: (params: { profileId: string; persona: PersonaType }) => void;
  onRestoreMember: (profile: Profile & { removed_at?: string | null }) => void;
  
  // Search
  employeeSearch: string;
  onEmployeeSearchChange: (value: string) => void;
  unassignedProfiles: Profile[] | undefined;
  onLinkProfile: (profileId: string) => void;
  
  // Loading states
  isSettingPrimaryContact: boolean;
  isVerifying: boolean;
  isUpdatingPlan: boolean;
  isUpdatingPersona: boolean;
  isLinkingProfile: boolean;
  isRestoringMember: boolean;
}

export function MembersTab({
  members,
  membersLoading,
  memberRoles,
  pricingPlans,
  organizationId,
  primaryContactId,
  hasAdminAccess,
  isSuperAdmin,
  removedMembers,
  onAddEmployee,
  onInviteUser,
  onEditMember,
  onDeleteMember,
  onViewEmailLogs,
  onSetPrimaryContact,
  onVerifyMember,
  onUpdatePricingPlan,
  onUpdateMemberPersona,
  onRestoreMember,
  employeeSearch,
  onEmployeeSearchChange,
  unassignedProfiles,
  onLinkProfile,
  isSettingPrimaryContact,
  isVerifying,
  isUpdatingPlan,
  isUpdatingPersona,
  isLinkingProfile,
  isRestoringMember,
}: MembersTabProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <SuperAdminMembersList
        members={members}
        membersLoading={membersLoading}
        memberRoles={memberRoles}
        pricingPlans={pricingPlans}
        organizationId={organizationId}
        primaryContactId={primaryContactId}
        hasAdminAccess={hasAdminAccess}
        isSuperAdmin={isSuperAdmin}
        onAddEmployee={onAddEmployee}
        onInviteUser={onInviteUser}
        onEditMember={onEditMember}
        onDeleteMember={onDeleteMember}
        onViewEmailLogs={onViewEmailLogs}
        onSetPrimaryContact={onSetPrimaryContact}
        onVerifyMember={onVerifyMember}
        onUpdatePricingPlan={onUpdatePricingPlan}
        onUpdateMemberPersona={onUpdateMemberPersona}
        employeeSearch={employeeSearch}
        onEmployeeSearchChange={onEmployeeSearchChange}
        unassignedProfiles={unassignedProfiles}
        onLinkProfile={onLinkProfile}
        isSettingPrimaryContact={isSettingPrimaryContact}
        isVerifying={isVerifying}
        isUpdatingPlan={isUpdatingPlan}
        isUpdatingPersona={isUpdatingPersona}
        isLinkingProfile={isLinkingProfile}
      />

      {/* Removed Members Section - SuperAdmin Only */}
      {isSuperAdmin && removedMembers && removedMembers.length > 0 && (
        <Collapsible className="mt-6">
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between text-muted-foreground hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                {t("orgDetail.removedEmployees")} ({removedMembers.length})
              </span>
              <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            <div className="rounded-xl bg-muted/30 border border-border/50 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/30 bg-muted/20">
                    <th className="text-left p-4 text-muted-foreground font-medium text-sm">
                      {t("orgDetail.table.name")}
                    </th>
                    <th className="text-left p-4 text-muted-foreground font-medium text-sm hidden sm:table-cell">
                      {t("orgDetail.table.email")}
                    </th>
                    <th className="text-left p-4 text-muted-foreground font-medium text-sm hidden md:table-cell">
                      {t("orgDetail.table.removed")}
                    </th>
                    <th className="text-right p-4 text-muted-foreground font-medium text-sm">
                      {t("orgDetail.table.action")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {removedMembers.map((profile) => (
                    <tr
                      key={profile.id}
                      className="border-b border-border/20 last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-sm font-medium">
                            {profile.full_name?.charAt(0)?.toUpperCase() ||
                              profile.email?.charAt(0)?.toUpperCase() ||
                              "?"}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {profile.full_name || t("common.unknown")}
                            </p>
                            <p className="text-sm text-muted-foreground sm:hidden">
                              {profile.email || "–"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground hidden sm:table-cell">
                        {profile.email || "–"}
                      </td>
                      <td className="p-4 text-muted-foreground hidden md:table-cell">
                        {profile.removed_at
                          ? format(new Date(profile.removed_at), "d. MMM yyyy", {
                              locale: getDateLocale(i18n.language),
                            })
                          : "–"}
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onRestoreMember(profile)}
                          disabled={isRestoringMember}
                          className="gap-1.5"
                        >
                          {isRestoringMember ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <RotateCcw className="h-4 w-4" />
                          )}
                          {t("orgDetail.restore")}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
