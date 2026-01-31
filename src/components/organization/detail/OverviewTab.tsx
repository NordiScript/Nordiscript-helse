import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Edit,
  Mail,
  Globe,
  Star,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { PERSONA_THEMES, type PersonaType } from "@/contexts/PersonaContext";
import { OrganizationPricingCard } from "@/components/organization/OrganizationPricingCard";
import { CustomerSubscriptionManager } from "@/components/organization/CustomerSubscriptionManager";
import { EnterprisePricingTab } from "@/components/organization/EnterprisePricingTab";
import type { OrganizationWithRelations, MemberWithPlan } from "@/hooks/useOrganizationDetail";

interface OverviewTabProps {
  organization: OrganizationWithRelations;
  members: MemberWithPlan[] | undefined;
  invoiceStats: {
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    outstandingAmount: number;
    unpaidCount: number;
  } | null | undefined;
  hasAdminAccess: boolean;
  isSuperAdmin: boolean;
  onEditClick: () => void;
  onPersonaChange: (persona: PersonaType) => void;
  isUpdatingPersona: boolean;
  personaConfirmDialog: { open: boolean; persona: PersonaType | null };
  setPersonaConfirmDialog: (value: { open: boolean; persona: PersonaType | null }) => void;
}

export function OverviewTab({
  organization,
  members,
  invoiceStats,
  hasAdminAccess,
  isSuperAdmin,
  onEditClick,
  onPersonaChange,
  isUpdatingPersona,
  personaConfirmDialog,
  setPersonaConfirmDialog,
}: OverviewTabProps) {
  const { t } = useTranslation();

  const currentPersonas = [...new Set(members?.map((m) => m.persona).filter(Boolean))];
  const noPersona = members?.some((m) => !m.persona);

  return (
    <div className="space-y-6">
      {/* Contact & Company Info */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">{t("orgDetail.contactInfo")}</h2>
          {hasAdminAccess && (
            <Button variant="outline" size="sm" onClick={onEditClick}>
              <Edit className="h-4 w-4 mr-2" />
              {t("common.edit")}
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.fields.primaryContact")}</p>
            {organization.primary_contact ? (
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-warning" />
                <div>
                  <p className="text-foreground font-medium">
                    {organization.primary_contact.full_name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {organization.primary_contact.email}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">{t("orgDetail.notSet")}</p>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.fields.website")}</p>
            {organization.website ? (
              <a
                href={
                  organization.website.startsWith("http")
                    ? organization.website
                    : `https://${organization.website}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                <Globe className="h-4 w-4" />
                {organization.website}
              </a>
            ) : (
              <p className="text-foreground font-medium">–</p>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.fields.invoiceEmail")}</p>
            {organization.invoice_email ? (
              <a
                href={`mailto:${organization.invoice_email}`}
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                <Mail className="h-4 w-4" />
                {organization.invoice_email}
              </a>
            ) : (
              <p className="text-foreground font-medium">–</p>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.fields.invoiceReference")}</p>
            <p className="text-foreground font-medium">
              {organization.invoice_reference || "–"}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.fields.billingAddress")}</p>
            <p className="text-foreground font-medium">{organization.billing_address || "–"}</p>
          </div>
        </div>
      </div>

      {/* Persona Selection - SuperAdmin only */}
      {isSuperAdmin && (
        <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              {(() => {
                if (currentPersonas.length === 1) {
                  const p = currentPersonas[0];
                  return (
                    <>
                      {p === "student" && <GraduationCap className="h-5 w-5" />}
                    </>
                  );
                }
                return null;
              })()}
              {t("orgDetail.persona")}
            </h2>
          </div>

          {/* Default persona for new members */}
          <div className="mb-6 p-4 rounded-lg bg-muted/50 border border-border/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground mb-1">
                  {t("orgDetail.defaultPersona")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("orgDetail.defaultPersonaDescription")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {organization.default_persona ? (
                  <span className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center gap-2">
                    {organization.default_persona === "student" && <GraduationCap className="h-4 w-4" />}
                    {t(PERSONA_THEMES[organization.default_persona as Exclude<PersonaType, null>]?.displayNameKey) || organization.default_persona}
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm">
                    {t("orgDetail.noDefaultPersona")}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Current persona status */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">{t("orgDetail.currentStatus")}:</p>
            <div className="flex flex-wrap gap-2">
              {currentPersonas.length === 0 && (
                <span className="px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-sm">
                  {t("orgDetail.noPersonaSet")}
                </span>
              )}
              {currentPersonas.map((p) => {
                const theme = PERSONA_THEMES[p as Exclude<PersonaType, null>];
                return (
                  <span
                    key={p}
                    className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium flex items-center gap-2"
                  >
                    {p === "student" && <GraduationCap className="h-4 w-4" />}
                    {t(theme?.displayNameKey) || p}
                  </span>
                );
              })}
              {noPersona && currentPersonas.length > 0 && (
                <span className="px-3 py-1.5 rounded-full bg-warning/10 text-warning text-sm">
                  + {t("orgDetail.someWithoutPersona")}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-sm text-muted-foreground mb-2 block">
                {t("orgDetail.changePersonaForOrg")}
              </Label>
              <p className="text-xs text-muted-foreground mb-3">
                {t("orgDetail.personaUpdateWarning", { count: members?.length || 0 })}
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(PERSONA_THEMES).map(([key, theme]) => (
                  <Button
                    key={key}
                    variant="outline"
                    size="sm"
                    onClick={() => setPersonaConfirmDialog({ open: true, persona: key as PersonaType })}
                    disabled={isUpdatingPersona}
                    className="gap-2"
                  >
                    {isUpdatingPersona && personaConfirmDialog.persona === key ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        {key === "student" && <GraduationCap className="h-4 w-4" />}
                      </>
                    )}
                    {t(theme.displayNameKey)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Card */}
      <OrganizationPricingCard organizationId={organization.id} hasAdminAccess={hasAdminAccess} />

      {/* Customer Subscriptions */}
      <CustomerSubscriptionManager 
        organizationId={organization.id} 
        organizationName={organization.name}
        hasAdminAccess={hasAdminAccess} 
      />

      {/* Enterprise Pricing */}
      <EnterprisePricingTab organizationId={organization.id} hasAdminAccess={hasAdminAccess} />

      {/* Invoice Stats */}
      <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">{t("orgDetail.invoiceStats")}</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.numberOfInvoices")}</p>
            <p className="text-2xl font-bold text-foreground">{invoiceStats?.totalInvoices || 0}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.totalInvoiced")}</p>
            <p className="text-2xl font-bold text-foreground">
              {invoiceStats?.totalAmount
                ? `${invoiceStats.totalAmount.toLocaleString("nb-NO", { minimumFractionDigits: 2 })} kr`
                : "0 kr"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.paid")}</p>
            <p className="text-2xl font-bold text-success">
              {invoiceStats?.paidAmount
                ? `${invoiceStats.paidAmount.toLocaleString("nb-NO", { minimumFractionDigits: 2 })} kr`
                : "0 kr"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t("orgDetail.outstanding")}</p>
            <p
              className={`text-2xl font-bold ${
                (invoiceStats?.outstandingAmount ?? 0) > 0 ? "text-warning" : "text-foreground"
              }`}
            >
              {invoiceStats?.outstandingAmount
                ? `${invoiceStats.outstandingAmount.toLocaleString("nb-NO", {
                    minimumFractionDigits: 2,
                  })} kr`
                : "0 kr"}
            </p>
            {(invoiceStats?.unpaidCount ?? 0) > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                {t("orgDetail.unpaidInvoices", { count: invoiceStats?.unpaidCount })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
