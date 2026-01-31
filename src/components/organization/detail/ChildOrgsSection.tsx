import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Building, ChevronRight, Check, Calendar, X } from "lucide-react";

interface ChildOrgsSectionProps {
  childOrgs: { id: string; name: string; status: string | null }[] | undefined;
}

export function ChildOrgsSection({ childOrgs }: ChildOrgsSectionProps) {
  const { t } = useTranslation();

  if (!childOrgs || childOrgs.length === 0) return null;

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
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
      >
        <Icon className="h-3 w-3" />
        {status || "Aktiv"}
      </span>
    );
  };

  return (
    <div className="rounded-xl bg-card border border-border/50 shadow-soft p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">{t("orgDetail.subDepartments")}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {childOrgs.map((child) => (
          <Link
            key={child.id}
            to={`/superadmin/organizations/${child.id}`}
            className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  {child.name}
                </p>
                {getStatusBadge(child.status)}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
}
