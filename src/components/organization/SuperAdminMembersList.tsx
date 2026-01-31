import { useState, useMemo } from "react";
import { 
  Loader2, 
  Users, 
  UserPlus, 
  CreditCard, 
  Package,
  Search,
  Mail,
  Link as LinkIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SuperAdminMemberCard } from "./SuperAdminMemberCard";
import { useUserAddonPackages } from "@/hooks/useUserAddonPackages";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import type { Database } from "@/integrations/supabase/types";
import type { PersonaType } from "@/contexts/PersonaContext";
import { formatCurrency } from "@/lib/formatUtils";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface UnassignedProfile {
  id: string;
  full_name: string | null;
  email: string | null;
}

interface SuperAdminMembersListProps {
  members: (Profile & { 
    pricing_plan?: { id: string; name: string; price: number; interval: string } | null 
  })[] | undefined;
  membersLoading: boolean;
  memberRoles: Record<string, string[]> | undefined;
  pricingPlans: { id: string; name: string; price: number; interval: string }[] | undefined;
  organizationId: string;
  primaryContactId: string | null;
  hasAdminAccess: boolean;
  isSuperAdmin: boolean;
  // Callbacks
  onAddEmployee: () => void;
  onInviteUser: () => void;
  onEditMember: (member: Profile) => void;
  onDeleteMember: (member: Profile) => void;
  onViewEmailLogs: (member: Profile) => void;
  onSetPrimaryContact: (memberId: string | null) => void;
  onVerifyMember: (memberId: string) => void;
  onUpdatePricingPlan: (params: { profileId: string; pricingPlanId: string | null; memberName: string; oldPlanName: string | null; newPlanName: string | null }) => void;
  onUpdateMemberPersona: (params: { profileId: string; persona: PersonaType }) => void;
  // Search for unassigned profiles
  employeeSearch: string;
  onEmployeeSearchChange: (value: string) => void;
  unassignedProfiles: UnassignedProfile[] | undefined;
  onLinkProfile: (profileId: string) => void;
  // Loading states
  isSettingPrimaryContact: boolean;
  isVerifying: boolean;
  isUpdatingPlan: boolean;
  isUpdatingPersona: boolean;
  isLinkingProfile: boolean;
}

export function SuperAdminMembersList({
  members,
  membersLoading,
  memberRoles,
  pricingPlans,
  organizationId,
  primaryContactId,
  hasAdminAccess,
  isSuperAdmin,
  onAddEmployee,
  onInviteUser,
  onEditMember,
  onDeleteMember,
  onViewEmailLogs,
  onSetPrimaryContact,
  onVerifyMember,
  onUpdatePricingPlan,
  onUpdateMemberPersona,
  employeeSearch,
  onEmployeeSearchChange,
  unassignedProfiles,
  onLinkProfile,
  isSettingPrimaryContact,
  isVerifying,
  isUpdatingPlan,
  isUpdatingPersona,
  isLinkingProfile,
}: SuperAdminMembersListProps) {
  const { t, i18n } = useSuperadminT();
  
  // Get all profile IDs for fetching addon packages
  const profileIds = useMemo(() => 
    members?.map(m => m.id) || [], 
    [members]
  );

  const {
    addonPackages,
    isLoading: addonsLoading,
    toggleAddonMutation,
    getActiveAddonsForProfile,
    getTotalAddonPriceForProfile,
  } = useUserAddonPackages(profileIds);

  // Calculate totals
  const { totalSubscriptionCost, totalAddonsCost, totalCost } = useMemo(() => {
    const subscriptionCost = members?.reduce((sum, member) => {
      if (member.pricing_plan?.price) {
        return sum + Math.round(member.pricing_plan.price / 1.25);
      }
      return sum;
    }, 0) || 0;

    const addonsCost = members?.reduce((sum, member) => {
      return sum + getTotalAddonPriceForProfile(member.id);
    }, 0) || 0;

    return {
      totalSubscriptionCost: subscriptionCost,
      totalAddonsCost: addonsCost,
      totalCost: subscriptionCost + addonsCost,
    };
  }, [members, getTotalAddonPriceForProfile]);

  const handleToggleAddon = (profileId: string, addonPackageId: string, isCurrentlyActive: boolean) => {
    toggleAddonMutation.mutate({
      profileId,
      addonPackageId,
      currentlyActive: isCurrentlyActive,
    });
  };

  return (
    <div className="space-y-6">
      {/* Add employee section for admins */}
      {hasAdminAccess && (
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={onAddEmployee}>
            <UserPlus className="h-4 w-4 mr-2" />
            {t("membersList.addEmployee")}
          </Button>
          <Button variant="outline" onClick={onInviteUser}>
            <Mail className="h-4 w-4 mr-2" />
            {t("membersList.inviteByEmail")}
          </Button>
          
          {/* Search for existing unassigned profiles */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("membersList.searchUnassigned")}
              value={employeeSearch}
              onChange={(e) => onEmployeeSearchChange(e.target.value)}
              className="pl-10"
            />
            {unassignedProfiles && unassignedProfiles.length > 0 && (
              <div className="absolute z-10 top-full mt-1 w-full bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
                {unassignedProfiles.map((profile) => (
                  <div
                    key={profile.id}
                    className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors border-b border-border last:border-b-0"
                  >
                    <div>
                      <p className="font-medium text-foreground">{profile.full_name || t("membersList.unknown")}</p>
                      <p className="text-sm text-muted-foreground">{profile.email}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onLinkProfile(profile.id)}
                      disabled={isLinkingProfile}
                    >
                      <LinkIcon className="h-4 w-4 mr-1" />
                      {t("membersList.link")}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cost summary */}
      {hasAdminAccess && members && members.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 text-sm p-4 rounded-xl bg-muted/30 border border-border/50">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{members.length} {t("membersList.employees")}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{t("membersList.licenses")}:</span>
            <span className="font-semibold text-foreground">
              {formatCurrency(totalSubscriptionCost, i18n.language, { showSuffix: false })} {t("membersList.perMonth")}
            </span>
          </div>
          {totalAddonsCost > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10">
              <Package className="h-4 w-4 text-emerald-600" />
              <span className="text-muted-foreground">{t("membersList.addonPackages")}:</span>
              <span className="font-semibold text-emerald-600">
                {formatCurrency(totalAddonsCost, i18n.language, { showSuffix: false })} {t("membersList.perMonth")}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10">
            <span className="text-muted-foreground">{t("membersList.total")}:</span>
            <span className="font-bold text-primary">
              {formatCurrency(totalCost, i18n.language, { showSuffix: false })} {t("membersList.perMonth")}
            </span>
            <span className="text-xs text-muted-foreground">{t("membersList.exclVat")}</span>
          </div>
        </div>
      )}

      {/* Members list */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft overflow-hidden p-4">
        {membersLoading || addonsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : members && members.length > 0 ? (
          <div className="space-y-3">
            {members.map((member) => {
              const activeAddons = getActiveAddonsForProfile(member.id);
              const activeAddonIds = activeAddons.map(a => a.addon_package_id);
              const totalAddonPrice = getTotalAddonPriceForProfile(member.id);
              const isPrimaryContact = primaryContactId === member.id;

              return (
                <SuperAdminMemberCard
                  key={member.id}
                  member={member}
                  isPrimaryContact={isPrimaryContact}
                  pricingPlans={pricingPlans}
                  hasAdminAccess={hasAdminAccess}
                  isSuperAdmin={isSuperAdmin}
                  // Addon packages
                  addonPackages={addonPackages}
                  activeAddonIds={activeAddonIds}
                  totalAddonPrice={totalAddonPrice}
                  onToggleAddon={(addonPackageId, isActive) => 
                    handleToggleAddon(member.id, addonPackageId, isActive)
                  }
                  isTogglingAddon={toggleAddonMutation.isPending}
                  // Actions
                  onEdit={() => onEditMember(member)}
                  onDelete={() => onDeleteMember(member)}
                  onViewEmailLogs={() => onViewEmailLogs(member)}
                  onSetPrimaryContact={() => onSetPrimaryContact(isPrimaryContact ? null : member.id)}
                  onVerify={() => onVerifyMember(member.id)}
                  onUpdatePricingPlan={(pricingPlanId, newPlanName) => onUpdatePricingPlan({
                    profileId: member.id,
                    pricingPlanId,
                    memberName: member.full_name || t("membersList.unknown"),
                    oldPlanName: member.pricing_plan?.name || null,
                    newPlanName,
                  })}
                  onUpdatePersona={(persona) => onUpdateMemberPersona({
                    profileId: member.id,
                    persona,
                  })}
                  // Loading states
                  isSettingPrimaryContact={isSettingPrimaryContact}
                  isVerifying={isVerifying}
                  isUpdatingPlan={isUpdatingPlan}
                  isUpdatingPersona={isUpdatingPersona}
                />
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground">{t("membersList.noMembers")}</p>
          </div>
        )}
      </div>
    </div>
  );
}