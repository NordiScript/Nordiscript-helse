import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Building2, CreditCard, Tag, AlertTriangle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PlanConnectionsDialogProps {
  planId: string;
  planName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmDelete?: () => void;
}

interface ConnectionData {
  subscriptions: Array<{
    id: string;
    status: string;
    billing_status: string | null;
    organization: { name: string } | null;
  }>;
  profiles: Array<{
    id: string;
    full_name: string | null;
    email: string | null;
    organization: { name: string } | null;
  }>;
  organizations: Array<{
    id: string;
    name: string;
    type: 'primary' | 'default_professional';
  }>;
  priceOverrides: Array<{
    id: string;
    custom_price: number;
    organization: { name: string } | null;
  }>;
  orgPlanPricing: Array<{
    id: string;
    custom_price: number;
    use_custom_price: boolean;
    organization: { name: string } | null;
  }>;
}

export const PlanConnectionsDialog = ({
  planId,
  planName,
  open,
  onOpenChange,
  onConfirmDelete,
}: PlanConnectionsDialogProps) => {
  const { t } = useSuperadminT();
  const [confirmStep, setConfirmStep] = useState(false);

  const { data: connections, isLoading } = useQuery({
    queryKey: ["plan-connections", planId],
    queryFn: async (): Promise<ConnectionData> => {
      // Fetch all connections in parallel
      const [
        subscriptionsRes,
        profilesRes,
        orgsRes,
        orgDefaultRes,
        overridesRes,
        orgPricingRes,
      ] = await Promise.all([
        supabase
          .from("customer_subscriptions")
          .select("id, status, billing_status, organization:organizations(name)")
          .eq("pricing_plan_id", planId),
        supabase
          .from("profiles")
          .select("id, full_name, email, organization:organizations(name)")
          .eq("pricing_plan_id", planId),
        supabase
          .from("organizations")
          .select("id, name")
          .eq("pricing_plan_id", planId),
        supabase
          .from("organizations")
          .select("id, name")
          .eq("default_professional_plan_id", planId),
        supabase
          .from("customer_price_overrides")
          .select("id, custom_price, organization:organizations(name)")
          .eq("pricing_plan_id", planId),
        supabase
          .from("organization_plan_pricing")
          .select("id, custom_price, use_custom_price, organization:organizations(name)")
          .eq("pricing_plan_id", planId),
      ]);

      const orgsWithType = [
        ...(orgsRes.data || []).map(o => ({ ...o, type: 'primary' as const })),
        ...(orgDefaultRes.data || []).map(o => ({ ...o, type: 'default_professional' as const })),
      ];

      return {
        subscriptions: subscriptionsRes.data || [],
        profiles: profilesRes.data || [],
        organizations: orgsWithType,
        priceOverrides: overridesRes.data || [],
        orgPlanPricing: orgPricingRes.data || [],
      };
    },
    enabled: open,
  });

  const totalConnections = connections
    ? connections.subscriptions.length +
      connections.profiles.length +
      connections.organizations.length +
      connections.priceOverrides.length +
      connections.orgPlanPricing.length
    : 0;

  const handleClose = () => {
    setConfirmStep(false);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (confirmStep && onConfirmDelete) {
      onConfirmDelete();
      handleClose();
    } else {
      setConfirmStep(true);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            {t("plan_connections.title", { name: planName })}
          </DialogTitle>
          <DialogDescription>
            {t("plan_connections.description")}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-4">
              {/* Summary */}
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                {totalConnections === 0 ? (
                  <span className="text-green-600 text-sm">
                    ✓ {t("plan_connections.no_connections")}
                  </span>
                ) : (
                  <span className="text-amber-600 text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    {t("plan_connections.connections_found", { count: totalConnections })}
                  </span>
                )}
              </div>

              {/* Subscriptions */}
              {connections && connections.subscriptions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-blue-500" />
                    {t("plan_connections.subscriptions")} ({connections.subscriptions.length})
                  </h4>
                  <div className="space-y-1 pl-6">
                    {connections.subscriptions.map((sub) => (
                      <div key={sub.id} className="text-sm flex items-center gap-2">
                        <span className="text-muted-foreground">
                          {sub.organization?.name || t("plan_connections.unknown_org")}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {sub.status}
                        </Badge>
                        {sub.billing_status && (
                          <Badge variant="secondary" className="text-xs">
                            {sub.billing_status}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Profiles */}
              {connections && connections.profiles.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Users className="h-4 w-4 text-green-500" />
                    {t("plan_connections.users")} ({connections.profiles.length})
                  </h4>
                  <div className="space-y-1 pl-6">
                    {connections.profiles.map((profile) => (
                      <div key={profile.id} className="text-sm text-muted-foreground">
                        {profile.full_name || profile.email || t("plan_connections.unknown_user")}
                        {profile.organization?.name && (
                          <span className="text-xs ml-2">
                            ({profile.organization.name})
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Organizations */}
              {connections && connections.organizations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-purple-500" />
                    {t("plan_connections.organizations")} ({connections.organizations.length})
                  </h4>
                  <div className="space-y-1 pl-6">
                    {connections.organizations.map((org) => (
                      <div key={`${org.id}-${org.type}`} className="text-sm flex items-center gap-2">
                        <span className="text-muted-foreground">{org.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {org.type === 'primary' ? t("plan_connections.primary_plan") : t("plan_connections.default_prof_plan")}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Overrides */}
              {connections && connections.priceOverrides.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Tag className="h-4 w-4 text-orange-500" />
                    {t("plan_connections.price_overrides")} ({connections.priceOverrides.length})
                  </h4>
                  <div className="space-y-1 pl-6">
                    {connections.priceOverrides.map((override) => (
                      <div key={override.id} className="text-sm text-muted-foreground">
                        {override.organization?.name || t("plan_connections.unknown_org")} - {override.custom_price} {t('common.currencySuffix')}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Org Plan Pricing */}
              {connections && connections.orgPlanPricing.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Tag className="h-4 w-4 text-teal-500" />
                    {t("plan_connections.org_pricing_settings")} ({connections.orgPlanPricing.length})
                  </h4>
                  <div className="space-y-1 pl-6">
                    {connections.orgPlanPricing.map((pricing) => (
                      <div key={pricing.id} className="text-sm flex items-center gap-2">
                        <span className="text-muted-foreground">
                          {pricing.organization?.name || t("plan_connections.unknown_org")}
                        </span>
                        {pricing.use_custom_price && (
                          <Badge variant="outline" className="text-xs">
                            {pricing.custom_price} {t('common.currencySuffix')}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            {t("common.close")}
          </Button>
          {onConfirmDelete && (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {confirmStep ? (
                <>
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  {t("plan_connections.confirm_delete", { count: totalConnections })}
                </>
              ) : (
                t("plan_connections.delete_plan")
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
