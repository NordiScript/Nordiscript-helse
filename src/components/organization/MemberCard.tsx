import { useTranslation } from "react-i18next";
import { Trash2, FileText, CreditCard, Languages, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Member, MemberRole } from "@/hooks/useOrganizationMembers";

interface MemberCardProps {
  member: Member;
  currentProfileId: string | undefined;
  memberRoles: MemberRole[] | undefined;
  canManageOrg: boolean;
  hasLanguagePackage: boolean;
  onRemove: (member: Member) => void;
  onToggleLanguagePackage?: () => void;
  isRemoving: boolean;
  isTogglingLanguagePackage?: boolean;
  languagePackagePrice?: number | null;
}

export function MemberCard({
  member,
  currentProfileId,
  memberRoles,
  canManageOrg,
  hasLanguagePackage,
  onRemove,
  onToggleLanguagePackage,
  isRemoving,
  isTogglingLanguagePackage = false,
  languagePackagePrice,
}: MemberCardProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-GB' : i18n.language === 'sv' ? 'sv-SE' : 'nb-NO';
  const formatCurrency = (amount: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 }).format(amount);
  
  const memberIsAdmin = memberRoles?.some(
    r => r.user_id === member.user_id && r.role === "admin"
  );
  const isCurrentUser = member.id === currentProfileId;

  // Calculate monthly price (eks. mva - divide by 1.25 for Norwegian VAT)
  const monthlyPriceExVat = member.pricing_plan?.price 
    ? Math.round(member.pricing_plan.price / 1.25) 
    : null;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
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
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-medium text-foreground truncate">
            {member.full_name || t("memberCard.unknown")}
          </p>
          {isCurrentUser && (
            <Badge variant="secondary" className="text-xs">{t("memberCard.you")}</Badge>
          )}
          {memberIsAdmin && (
            <Badge variant="outline" className="text-xs gap-1 bg-blue-500/10 text-blue-600 border-blue-500/20">
              Admin
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground truncate mb-2">
          {member.job_title || member.email}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5" />
                <span>
                  {member.pricing_plan?.name || t("memberCard.noPlan")}
                  {monthlyPriceExVat !== null && (
                    <span className="text-foreground font-medium ml-1">
                      ({formatCurrency(monthlyPriceExVat)}{t("memberCard.perMonth")})
                    </span>
                  )}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t("memberCard.monthlyPriceExVat")}</p>
            </TooltipContent>
          </Tooltip>
          <div className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>{member.consultation_count ?? 0} {t("memberCard.consultationsThisMonth")}</span>
          </div>
          {/* Language package status */}
          <div className="flex items-center gap-1.5">
            <Languages className="h-3.5 w-3.5" />
            {canManageOrg && onToggleLanguagePackage ? (
              <div className="flex items-center gap-2">
                <Button
                  variant={hasLanguagePackage ? "default" : "outline"}
                  size="sm"
                  className={`h-5 px-2 text-xs gap-1 ${hasLanguagePackage ? "bg-emerald-600 hover:bg-emerald-700" : ""}`}
                  onClick={onToggleLanguagePackage}
                  disabled={isTogglingLanguagePackage}
                >
                  {isTogglingLanguagePackage ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : hasLanguagePackage ? (
                    <>{t("memberCard.deactivateLanguagePackage")}</>
                  ) : (
                    <>{t("memberCard.activateLanguagePackage")}</>
                  )}
                </Button>
                {languagePackagePrice !== null && languagePackagePrice !== undefined && (
                  <span className="text-xs text-muted-foreground">
                    ({languagePackagePrice.toLocaleString("nb-NO")} {t("memberCard.krPerMonth")})
                  </span>
                )}
              </div>
            ) : hasLanguagePackage ? (
              <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                {t("memberCard.languagePackageActive")}
                {languagePackagePrice !== null && languagePackagePrice !== undefined && (
                  <span className="ml-1">({languagePackagePrice.toLocaleString("nb-NO")} kr)</span>
                )}
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">
                {t("memberCard.noLanguagePackage")}
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {canManageOrg && !isCurrentUser && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemove(member)}
            disabled={isRemoving}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
