import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Building2,
  Loader2,
  ExternalLink,
  Check,
  X,
  Calendar,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/lib/formatUtils";
import type { ChildOrganizationWithPlan } from "@/types/addon";

const OrganizationChildren = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation(['common', 'superadmin']);

  // Fetch parent organization
  const { data: parentOrg, isLoading: parentLoading } = useQuery({
    queryKey: ["organization", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("organizations")
        .select("id, name")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch child organizations
  const { data: childOrgs, isLoading: childrenLoading } = useQuery({
    queryKey: ["child-organizations", id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from("organizations")
        .select(`
          id,
          name,
          customer_number,
          status,
          mrr_value,
          pricing_plans:pricing_plans!pricing_plan_id(id, name)
        `)
        .eq("parent_id", id)
        .order("name");
      if (error) throw error;
      return data as unknown as ChildOrganizationWithPlan[];
    },
    enabled: !!id,
  });

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "Aktiv":
        return (
          <Badge className="bg-success/10 text-success border-success/20">
            <Check className="h-3 w-3 mr-1" />
            {t('superadmin:customerSearch.status.active')}
          </Badge>
        );
      case "Pauset":
        return (
          <Badge className="bg-warning/10 text-warning border-warning/20">
            <Calendar className="h-3 w-3 mr-1" />
            {t('superadmin:customerSearch.status.paused')}
          </Badge>
        );
      case "Oppsagt":
        return (
          <Badge className="bg-muted text-muted-foreground">
            <X className="h-3 w-3 mr-1" />
            {t('superadmin:customerSearch.status.cancelled')}
          </Badge>
        );
      case "Churned":
        return (
          <Badge className="bg-destructive/10 text-destructive border-destructive/20">
            <X className="h-3 w-3 mr-1" />
            {t('superadmin:customerSearch.status.churned')}
          </Badge>
        );
      default:
        return <Badge variant="outline">{t('common:common.unknown')}</Badge>;
    }
  };

  if (parentLoading || childrenLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!parentOrg) {
    return (
      <div className="space-y-4">
        <Link
          to="/superadmin/organizations"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('superadmin:organizations.backToOrganizations')}
        </Link>
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('superadmin:organizations.notFound')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to={`/superadmin/organizations/${id}`}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('common:common.back')} {parentOrg.name}
      </Link>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Building2 className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('superadmin:organizations.childOrganizations')}</h1>
          <p className="text-muted-foreground">
            {childOrgs?.length || 0} {t('superadmin:organizations.childOrganization', { count: childOrgs?.length || 0 })} {parentOrg.name}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead>{t('superadmin:organizations.childOrganization_one')}</TableHead>
              <TableHead>{t('superadmin:organizations.customerNumber')}</TableHead>
              <TableHead>{t('superadmin:customerSearch.status.title')}</TableHead>
              <TableHead>{t('superadmin:organizations.plan')}</TableHead>
              <TableHead>{t('superadmin:reports.kpi.mrr')}</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!childOrgs || childOrgs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>{t('superadmin:organizations.noChildOrganizations')}</p>
                </TableCell>
              </TableRow>
            ) : (
              childOrgs.map((org) => (
                <TableRow
                  key={org.id}
                  className="hover:bg-muted/30 cursor-pointer"
                  onClick={() => navigate(`/superadmin/organizations/${org.id}`)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <p className="font-medium text-foreground">{org.name}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-muted-foreground">
                      {org.customer_number || "-"}
                    </span>
                  </TableCell>
                  <TableCell>{getStatusBadge(org.status)}</TableCell>
                  <TableCell>
                    {org.pricing_plans?.name ? (
                      <Badge variant="outline">{org.pricing_plans.name}</Badge>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">
                      {org.mrr_value ? formatCurrency(org.mrr_value, i18n.language) : "-"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default OrganizationChildren;
