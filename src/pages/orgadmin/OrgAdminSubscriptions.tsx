import { useUserProfile } from "@/hooks/useUserProfile";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CustomerSubscriptionManager } from "@/components/organization/CustomerSubscriptionManager";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, CreditCard, Info, AlertCircle } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/lib/formatUtils";
import type { PricingPlanFull } from "@/types/addon";

const OrgAdminSubscriptions = () => {
  const { t, i18n } = useTranslation();
  const { organization, profile, loading: profileLoading } = useUserProfile();
  const { isAdmin, isSuperAdmin } = useAdminRole();
  
  const canManageOrg = isAdmin || isSuperAdmin;

  // Fetch full organization with persona
  const { data: fullOrganization, isLoading: orgLoading } = useQuery({
    queryKey: ["org-admin-full-org-subscriptions", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data, error } = await supabase
        .from("organizations")
        .select(`
          *,
          pricing_plan:pricing_plans!pricing_plan_id(id, name, price, interval, description, features)
        `)
        .eq("id", organization.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organization?.id,
  });

  // Get persona from organization members (use first member's persona or default)
  const { data: orgPersona } = useQuery({
    queryKey: ["org-persona", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data, error } = await supabase
        .from("profiles")
        .select("persona")
        .eq("organization_id", organization.id)
        .not("persona", "is", null)
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data?.persona || null;
    },
    enabled: !!organization?.id,
  });

  const isLoading = profileLoading || orgLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pricingPlan = fullOrganization?.pricing_plan as PricingPlanFull | null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Package className="h-6 w-6 text-primary" />
          {t('orgAdmin.subscriptions.title')}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t('orgAdmin.subscriptions.description')} {organization?.name}
        </p>
      </div>

      {/* Current plan */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            {t('orgAdmin.subscriptions.currentPlan')}
          </CardTitle>
          <CardDescription>
            {t('orgAdmin.subscriptions.mainPlan')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pricingPlan ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{pricingPlan.name}</h3>
                  {pricingPlan.description && (
                    <p className="text-sm text-muted-foreground">{pricingPlan.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(pricingPlan.price || 0, i18n.language, { showSuffix: false })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('common.per', { context: 'time' })} {pricingPlan.interval === "month" ? t('orgAdmin.subscriptions.perMonth') : t('orgAdmin.subscriptions.perYear')}
                  </p>
                </div>
              </div>
              
              {pricingPlan.features && Array.isArray(pricingPlan.features) && (
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">{t('orgAdmin.subscriptions.includedInPlan')}</p>
                  <div className="flex flex-wrap gap-2">
                    {(pricingPlan.features as string[]).map((feature, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{t('orgAdmin.subscriptions.noPlan')}</AlertTitle>
              <AlertDescription>
                {t('orgAdmin.subscriptions.noPlanDesc')}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Info alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          {t('orgAdmin.subscriptions.addonInfo')}
        </AlertDescription>
      </Alert>

      {/* Addon packages manager */}
      {organization && (
        <CustomerSubscriptionManager
          organizationId={organization.id}
          organizationName={organization.name}
          persona={orgPersona}
          hasAdminAccess={canManageOrg}
        />
      )}
    </div>
  );
};

export default OrgAdminSubscriptions;