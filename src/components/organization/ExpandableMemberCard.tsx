import { useState } from "react";
import { Trash2, FileText, CreditCard, ChevronDown, Package, Loader2 } from "lucide-react";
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
import type { Member, MemberRole } from "@/hooks/useOrganizationMembers";
import type { AddonPackage } from "@/hooks/useUserAddonPackages";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/lib/formatUtils";

interface ExpandableMemberCardProps {
  member: Member;
  currentProfileId: string | undefined;
  memberRoles: MemberRole[] | undefined;
  canManageOrg: boolean;
  onRemove: (member: Member) => void;
  isRemoving: boolean;
  // Addon packages
  addonPackages: AddonPackage[] | undefined;
  activeAddonIds: string[];
  totalAddonPrice: number;
  onToggleAddon: (addonPackageId: string, isCurrentlyActive: boolean) => void;
  isTogglingAddon: boolean;
}

export function ExpandableMemberCard({
  member,
  currentProfileId,
  canManageOrg,
  onRemove,
  isRemoving,
  addonPackages,
  activeAddonIds,
  totalAddonPrice,
  onToggleAddon,
  isTogglingAddon,
}: ExpandableMemberCardProps) {
  const { t, i18n } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const isCurrentUser = member.id === currentProfileId;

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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shrink-0">
              {member.avatar_url ? (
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
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-foreground truncate">
                  {member.full_name || t("common.unknown")}
                </p>
                {isCurrentUser && (
                  <Badge variant="secondary" className="text-xs">{t("profile.you")}</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate mb-2">
                {member.job_title || member.email}
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                {/* Total price */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5" />
                      <span className="text-foreground font-semibold">
                        {formatCurrency(totalPriceExVat, i18n.language)}{t("pricing.perMonth")}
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
                      <p>{t("profile.subscription")}: {formatCurrency(subscriptionPriceExVat, i18n.language)}</p>
                      {totalAddonPrice > 0 && (
                        <p>{t("profile.addonPackages")}: {formatCurrency(totalAddonPrice, i18n.language)}</p>
                      )}
                      <p className="font-semibold border-t mt-1 pt-1">{t("profile.totalExVat")}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>

                {/* Consultation count */}
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{member.consultation_count ?? 0} {t("profile.consultationsThisMonth")}</span>
                </div>
              </div>
            </div>

            {/* Expand indicator and actions */}
            <div className="flex items-center gap-2 shrink-0">
              {canManageOrg && !isCurrentUser && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(member);
                  }}
                  disabled={isRemoving}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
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
          <div className="px-4 pb-4 pt-0 border-t border-border/30">
            <div className="pt-4">
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Package className="h-4 w-4" />
              {t("profile.addonPackages")}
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
                            {formatCurrency(addon.base_price, i18n.language)}{t("pricing.perMonth")}
                          </span>
                          </div>
                          {addon.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {addon.description}
                            </p>
                          )}
                        </div>
                        
                        {canManageOrg ? (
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
                            {isActive ? t("common.active") : t("common.inactive")}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("profile.noAddonPackages")}
                </p>
              )}
            </div>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
