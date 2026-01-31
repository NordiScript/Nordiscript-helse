import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { 
  Trash2, 
  CreditCard, 
  ChevronDown, 
  Package, 
  Loader2,
  Star,
  StarOff,
  Mail,
  Pencil,
  ShieldCheck,
  Check,
  X,
  AlertTriangle,
  GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AddonPackage } from "@/hooks/useUserAddonPackages";
import type { Database } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";
import { PERSONA_THEMES, type PersonaType } from "@/contexts/PersonaContext";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface SuperAdminMemberCardProps {
  member: Profile & { 
    pricing_plan?: { id: string; name: string; price: number; interval: string } | null 
  };
  isPrimaryContact: boolean;
  pricingPlans: { id: string; name: string; price: number; interval: string }[] | undefined;
  hasAdminAccess: boolean;
  isSuperAdmin: boolean;
  // Addon packages
  addonPackages: AddonPackage[] | undefined;
  activeAddonIds: string[];
  totalAddonPrice: number;
  onToggleAddon: (addonPackageId: string, isCurrentlyActive: boolean) => void;
  isTogglingAddon: boolean;
  // Actions
  onEdit: () => void;
  onDelete: () => void;
  onViewEmailLogs: () => void;
  onSetPrimaryContact: () => void;
  onVerify: () => void;
  onUpdatePricingPlan: (pricingPlanId: string | null, newPlanName: string | null) => void;
  onUpdatePersona: (persona: PersonaType) => void;
  // Loading states
  isSettingPrimaryContact: boolean;
  isVerifying: boolean;
  isUpdatingPlan: boolean;
  isUpdatingPersona: boolean;
}

export function SuperAdminMemberCard({
  member,
  isPrimaryContact,
  pricingPlans,
  hasAdminAccess,
  isSuperAdmin,
  addonPackages,
  activeAddonIds,
  totalAddonPrice,
  onToggleAddon,
  isTogglingAddon,
  onEdit,
  onDelete,
  onViewEmailLogs,
  onSetPrimaryContact,
  onVerify,
  onUpdatePricingPlan,
  onUpdatePersona,
  isSettingPrimaryContact,
  isVerifying,
  isUpdatingPlan,
  isUpdatingPersona,
}: SuperAdminMemberCardProps) {
  const { t } = useSuperadminT();
  const [isExpanded, setIsExpanded] = useState(false);

  // Helper to get persona icon - only student is supported now
  const getPersonaIcon = (persona: PersonaType) => {
    switch (persona) {
      case "student": return <GraduationCap className="h-4 w-4" />;
      default: return null;
    }
  };

  // Calculate monthly price (eks. mva - divide by 1.25 for Norwegian VAT)
  const subscriptionPriceExVat = member.pricing_plan?.price 
    ? Math.round(member.pricing_plan.price / 1.25) 
    : 0;

  // Total price = subscription + addon packages
  const totalPriceExVat = subscriptionPriceExVat + totalAddonPrice;

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <div className="rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors overflow-hidden">
        <CollapsibleTrigger asChild>
          <div 
            className="flex items-center gap-4 p-4 cursor-pointer select-none"
            role="button"
            tabIndex={0}
          >
            {/* Avatar */}
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
              isPrimaryContact ? "bg-warning/20" : "bg-gradient-to-br from-primary/20 to-primary/10"
            )}>
              {isPrimaryContact ? (
                <Star className="h-5 w-5 text-warning" />
              ) : member.avatar_url ? (
                <img
                  src={member.avatar_url}
                  alt={member.full_name || ""}
                  className="w-full h-full rounded-xl object-cover"
                />
              ) : (
                <span className="text-lg font-medium text-primary">
                  {member.full_name?.charAt(0) || "?"}
                </span>
              )}
            </div>

            {/* Main info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <p className="font-medium text-foreground truncate">
                  {member.full_name || t('memberCard.unknown')}
                </p>
                {!member.user_id && (
                  <Badge variant="destructive" className="text-xs gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {t('memberCard.notRegistered')}
                  </Badge>
                )}
                {isPrimaryContact && (
                  <Badge variant="outline" className="text-xs bg-warning/10 text-warning border-warning/20">
                    {t('memberCard.primaryContact')}
                  </Badge>
                )}
                {member.is_verified ? (
                  <Badge variant="outline" className="text-xs gap-1 bg-success/10 text-success border-success/20">
                    <Check className="h-3 w-3" />
                    {t('memberCard.verified')}
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs gap-1">
                    <X className="h-3 w-3" />
                    {t('memberCard.notVerified')}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate mb-2">
                {member.job_title ? `${member.job_title} • ` : ""}{member.email}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                {/* Total price */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5" />
                      <span className="text-foreground font-semibold">
                        {totalPriceExVat.toLocaleString("nb-NO")} kr/mnd
                      </span>
                      {activeAddonIds.length > 0 && (
                        <Badge variant="outline" className="text-xs ml-1 gap-1">
                          <Package className="h-3 w-3" />
                          +{activeAddonIds.length}
                        </Badge>
                      )}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="text-sm">
                      <p>{t('memberCard.planLabel')}: {member.pricing_plan?.name || t('memberCard.none')} ({subscriptionPriceExVat.toLocaleString("nb-NO")} kr)</p>
                      {totalAddonPrice > 0 && (
                        <p>{t('memberCard.addonPackagesLabel')}: {totalAddonPrice.toLocaleString("nb-NO")} kr</p>
                      )}
                      <p className="font-semibold border-t mt-1 pt-1">{t('memberCard.totalExVat')}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* Quick actions and expand indicator */}
            <div className="flex items-center gap-2 shrink-0">
              <ChevronDown 
                className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform",
                  isExpanded && "rotate-180"
                )} 
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 pt-0 border-t border-border/30 space-y-4">
            {/* Pricing Plan Selection (SuperAdmin only) */}
            {isSuperAdmin && (
              <div className="pt-4">
                <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  {t('memberCard.pricingPlan')}
                </h4>
                <Select
                  value={member.pricing_plan_id || "none"}
                  onValueChange={(value) => {
                    const newPlan = pricingPlans?.find(p => p.id === value);
                    onUpdatePricingPlan(
                      value === "none" ? null : value,
                      value === "none" ? null : (newPlan?.name || null)
                    );
                  }}
                  disabled={isUpdatingPlan}
                >
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder={t('memberCard.selectPricingPlan')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('memberCard.noPricingPlan')}</SelectItem>
                    {pricingPlans?.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - {Math.round(plan.price / 1.25).toLocaleString("nb-NO")} kr/mnd
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Persona Selection (SuperAdmin only) */}
            {isSuperAdmin && (
              <div className="pt-4">
                <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                  {getPersonaIcon(member.persona as PersonaType)}
                  {t('memberCard.persona')}
                </h4>
                <Select
                  value={member.persona || "none"}
                  onValueChange={(value) => {
                    onUpdatePersona(value === "none" ? null : value as PersonaType);
                  }}
                  disabled={isUpdatingPersona}
                >
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue placeholder={t('memberCard.selectPersona')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('memberCard.noPersona')}</SelectItem>
                    {Object.entries(PERSONA_THEMES).map(([key, theme]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center gap-2">
                          {getPersonaIcon(key as PersonaType)}
                          {theme.displayName}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-2">
                  {t('memberCard.personaNote')}
                </p>
              </div>
            )}
            <div className="pt-4">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Package className="h-4 w-4" />
                {t('memberCard.addonPackages')}
              </h4>
              
              {addonPackages && addonPackages.length > 0 ? (
                <div className="grid gap-2">
                  {addonPackages.map((addon) => {
                    const isActive = activeAddonIds.includes(addon.id);
                    return (
                      <div 
                        key={addon.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border transition-colors",
                          isActive 
                            ? "bg-primary/5 border-primary/20" 
                            : "bg-muted/30 border-border/30"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{addon.name}</p>
                            <span className="text-xs text-muted-foreground">
                              {addon.base_price.toLocaleString("nb-NO")} kr/mnd
                            </span>
                          </div>
                          {addon.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {addon.description}
                            </p>
                          )}
                        </div>
                        
                        {hasAdminAccess ? (
                          <div className="flex items-center gap-2">
                            {isTogglingAddon && (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            )}
                            <Switch
                              checked={isActive}
                              onCheckedChange={() => onToggleAddon(addon.id, isActive)}
                              disabled={isTogglingAddon}
                            />
                          </div>
                        ) : (
                          <Badge variant={isActive ? "default" : "secondary"} className="text-xs">
                            {isActive ? t('common.active') : t('common.inactive')}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t('memberCard.noAddonPackages')}
                </p>
              )}
            </div>

            {/* Admin Actions */}
            {hasAdminAccess && (
              <div className="pt-4 border-t border-border/30">
                <h4 className="text-sm font-medium text-foreground mb-3">{t('memberCard.actions')}</h4>
                <div className="flex flex-wrap gap-2">
                  {isSuperAdmin && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); onViewEmailLogs(); }}
                        className="gap-1.5"
                      >
                        <Mail className="h-4 w-4" />
                        {t('memberCard.emailLog')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                        className="gap-1.5"
                      >
                        <Pencil className="h-4 w-4" />
                        {t('memberCard.edit')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        className="gap-1.5 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        {t('memberCard.remove')}
                      </Button>
                    </>
                  )}
                  <Button
                    variant={isPrimaryContact ? "default" : "outline"}
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); onSetPrimaryContact(); }}
                    disabled={isSettingPrimaryContact}
                    className="gap-1.5"
                  >
                    {isPrimaryContact ? (
                      <>
                        <Star className="h-4 w-4" />
                        {t('memberCard.primaryContact')}
                      </>
                    ) : (
                      <>
                        <StarOff className="h-4 w-4" />
                        {t('memberCard.setPrimaryContact')}
                      </>
                    )}
                  </Button>
                  {!member.is_verified && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); onVerify(); }}
                      disabled={isVerifying}
                      className="gap-1.5"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {t('memberCard.verify')}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
