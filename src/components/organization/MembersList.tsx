import { Loader2, Users, UserPlus, CreditCard, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExpandableMemberCard } from "./ExpandableMemberCard";
import type { Member, MemberRole } from "@/hooks/useOrganizationMembers";
import { useUserAddonPackages } from "@/hooks/useUserAddonPackages";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

const currencyLocales: Record<string, string> = { no: 'nb-NO', en: 'en-GB', sv: 'sv-SE' };
interface MembersListProps {
  members: Member[] | undefined;
  membersLoading: boolean;
  memberRoles: MemberRole[] | undefined;
  currentProfileId: string | undefined;
  canManageOrg: boolean;
  onInviteClick: () => void;
  onRemove: (member: Member) => void;
  isRemoving: boolean;
}

export function MembersList({
  members,
  membersLoading,
  memberRoles,
  currentProfileId,
  canManageOrg,
  onInviteClick,
  onRemove,
  isRemoving,
}: MembersListProps) {
  const { t, i18n } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const locale = currencyLocales[i18n.language] || 'nb-NO';
  const formatCurrency = (amount: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 }).format(amount);
  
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

  // Calculate total monthly cost
  const { totalMembersCost, totalAddonsCost, totalCost } = useMemo(() => {
    const membersCost = members?.reduce((sum, member) => {
      if (member.pricing_plan?.price) {
        // Price is stored with VAT, divide by 1.25 to get ex. VAT
        return sum + Math.round(member.pricing_plan.price / 1.25);
      }
      return sum;
    }, 0) || 0;

    const addonsCost = members?.reduce((sum, member) => {
      return sum + getTotalAddonPriceForProfile(member.id);
    }, 0) || 0;

    return {
      totalMembersCost: membersCost,
      totalAddonsCost: addonsCost,
      totalCost: membersCost + addonsCost,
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
    <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
      <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{t('profile.teamMembers')}</h2>
            <p className="text-sm text-muted-foreground">
              {canManageOrg ? t('profile.manageEmployees') : t('profile.employeesInOrg')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {members?.length || 0} {t('profile.members')}
            </div>
            {canManageOrg && (
              <Button 
                onClick={onInviteClick} 
                size="sm" 
                className="gap-2"
              >
                <UserPlus className="h-4 w-4" />
                {t('profile.addMember')}
              </Button>
            )}
          </div>
        </div>

        {/* Total cost summary */}
        {canManageOrg && members && members.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border/30">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{t('profile.licenses')}:</span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(totalMembersCost)}{t('profile.perMonth')}
                </span>
              </div>
              {totalAddonsCost > 0 && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-500/10">
                  <Package className="h-4 w-4 text-emerald-600" />
                  <span className="text-muted-foreground">{t('profile.addonPackages', 'Tilleggspakker')}:</span>
                  <span className="font-semibold text-emerald-600">
                    {formatCurrency(totalAddonsCost)}{t('profile.perMonth')}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary/10">
                <span className="text-muted-foreground">{t('profile.total')}:</span>
                <span className="font-bold text-primary">
                  {formatCurrency(totalCost)}{t('profile.perMonth')}
                </span>
                <span className="text-xs text-muted-foreground">{t('profile.exVat')}</span>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="p-6">
        {membersLoading || addonsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : members && members.length > 0 ? (
          <div className="space-y-3">
            {members.map((member) => {
              const activeAddons = getActiveAddonsForProfile(member.id);
              const activeAddonIds = activeAddons.map(a => a.addon_package_id);
              const totalAddonPrice = getTotalAddonPriceForProfile(member.id);

              return (
                <ExpandableMemberCard
                  key={member.id}
                  member={member}
                  currentProfileId={currentProfileId}
                  memberRoles={memberRoles}
                  canManageOrg={canManageOrg}
                  onRemove={onRemove}
                  isRemoving={isRemoving}
                  addonPackages={addonPackages}
                  activeAddonIds={activeAddonIds}
                  totalAddonPrice={totalAddonPrice}
                  onToggleAddon={(addonPackageId, isActive) => 
                    handleToggleAddon(member.id, addonPackageId, isActive)
                  }
                  isTogglingAddon={toggleAddonMutation.isPending}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">
            {t('profile.noOtherMembers')}
          </p>
        )}
      </div>
    </div>
  );
}
