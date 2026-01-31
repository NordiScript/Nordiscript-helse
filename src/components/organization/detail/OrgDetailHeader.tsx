import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Building2, ArrowLeft, Building, Check, Calendar, X } from "lucide-react";
import type { OrganizationWithRelations } from "@/hooks/useOrganizationDetail";

interface OrgDetailHeaderProps {
  organization: OrganizationWithRelations;
  childOrgs: { id: string; name: string; status: string | null }[] | undefined;
  parentOrg: { id: string; name: string } | null | undefined;
}

export function OrgDetailHeader({ organization, childOrgs, parentOrg }: OrgDetailHeaderProps) {
  const { t } = useTranslation();

  const getStatusBadge = (status: string | null) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: typeof Check }> = {
      Aktiv: { bg: "bg-success/10", text: "text-success", icon: Check },
      Pauset: { bg: "bg-warning/10", text: "text-warning", icon: Calendar },
      Oppsagt: { bg: "bg-muted", text: "text-muted-foreground", icon: X },
      Churned: { bg: "bg-destructive/10", text: "text-destructive", icon: X },
    };
    const config = statusConfig[status || "Aktiv"] || statusConfig.Aktiv;
    const Icon = config.icon;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}
      >
        <Icon className="h-3.5 w-3.5" />
        {status || "Aktiv"}
      </span>
    );
  };

  return (
    <>
      {/* Back link */}
      <Link
        to="/superadmin/organizations"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("orgDetail.backToOrganizations")}
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Building2 className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{organization.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              {organization.organization_number && (
                <span className="text-muted-foreground text-sm">
                  {t("orgDetail.orgNumber")}: {organization.organization_number}
                </span>
              )}
              {getStatusBadge(organization.status)}
              {childOrgs && childOrgs.length > 0 ? (
                <Link to={`/superadmin/organizations/${organization.id}/children`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-success/10 border-success/30 text-success hover:bg-success/20 hover:text-success"
                  >
                    <Building className="h-3.5 w-3.5 mr-1.5" />
                    {childOrgs.length} {t("orgDetail.subDepartment", { count: childOrgs.length })}
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled className="opacity-50">
                  <Building className="h-3.5 w-3.5 mr-1.5" />
                  {t("orgDetail.noSubDepartments")}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Parent organization link */}
      {parentOrg && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("orgDetail.parentOrganization")}:</span>
          <Link
            to={`/superadmin/organizations/${parentOrg.id}`}
            className="text-primary hover:underline inline-flex items-center gap-1"
          >
            <Building className="h-4 w-4" />
            {parentOrg.name}
          </Link>
        </div>
      )}
    </>
  );
}
