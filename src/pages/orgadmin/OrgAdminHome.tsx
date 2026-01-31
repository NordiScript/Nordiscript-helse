import { useUserProfile } from "@/hooks/useUserProfile";
import { useOrganizationMembers } from "@/hooks/useOrganizationMembers";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Package, CreditCard, TrendingUp, Building2 } from "lucide-react";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/useLanguage";
import type { CustomerSubscriptionWithAddon } from "@/types/addon";

const dateLocales: Record<string, typeof nb> = { no: nb, en: enUS, sv: sv };

const OrgAdminHome = () => {
  const { t, i18n } = useTranslation();
  const { currentLanguage } = useLanguage();
  const dateLocale = dateLocales[i18n.language] || dateLocales[currentLanguage.code] || nb;
  const { organization, profile, loading: profileLoading } = useUserProfile();
  const navigate = useNavigate();

  const { members, membersLoading } = useOrganizationMembers(organization?.id);

  // Fetch full organization data
  const { data: fullOrganization, isLoading: orgLoading } = useQuery({
    queryKey: ["org-admin-full-org", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data, error } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", organization.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organization?.id,
  });

  // Fetch active subscriptions for the organization
  const { data: subscriptions, isLoading: subscriptionsLoading } = useQuery({
    queryKey: ["org-admin-subscriptions", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return [];
      
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select(`
          id,
          status,
          locked_price,
          addon_package:addon_packages(id, name, slug),
          pricing_plan:pricing_plans(id, name, price, interval)
        `)
        .eq("organization_id", organization.id)
        .eq("status", "active");

      if (error) throw error;
      return (data || []) as CustomerSubscriptionWithAddon[];
    },
    enabled: !!organization?.id,
  });

  // Fetch organization's pricing plan
  const { data: pricingPlan } = useQuery({
    queryKey: ["org-pricing-plan", fullOrganization?.pricing_plan_id],
    queryFn: async () => {
      if (!fullOrganization?.pricing_plan_id) return null;
      
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("name, price, interval")
        .eq("id", fullOrganization.pricing_plan_id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!fullOrganization?.pricing_plan_id,
  });

  const isLoading = profileLoading || membersLoading || subscriptionsLoading || orgLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const activeMembers = members || [];
  const activeAddons = subscriptions?.filter(s => s.addon_package) || [];
  const totalMonthlyPrice = subscriptions?.reduce((sum, s) => sum + (s.locked_price || 0), 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary" />
          {organization?.name}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t('orgAdmin.home.title')}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/20 dark:to-background border-blue-100 dark:border-blue-900/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              {t('orgAdmin.home.members')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700 dark:text-blue-400">{activeMembers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{t('orgAdmin.home.activeUsers')}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white dark:from-green-950/20 dark:to-background border-green-100 dark:border-green-900/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Package className="h-4 w-4 text-green-600" />
              {t('orgAdmin.home.addonPackages')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700 dark:text-green-400">{activeAddons.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{t('orgAdmin.home.activePackages')}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white dark:from-purple-950/20 dark:to-background border-purple-100 dark:border-purple-900/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-purple-600" />
              {t('orgAdmin.home.subscription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-purple-700 dark:text-purple-400">
              {pricingPlan?.name || t('orgAdmin.home.none')}
            </div>
            {pricingPlan && (
              <p className="text-xs text-muted-foreground mt-1">
                {new Intl.NumberFormat(i18n.language === 'en' ? 'en-GB' : i18n.language === 'sv' ? 'sv-SE' : 'nb-NO', { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 }).format(pricingPlan.price)}/{pricingPlan.interval === "month" ? t('orgAdmin.home.perMonth') : t('orgAdmin.home.perYear')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/20 dark:to-background border-amber-100 dark:border-amber-900/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-600" />
              {t('orgAdmin.home.monthlyCost')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-700 dark:text-amber-400">
              {new Intl.NumberFormat(i18n.language === 'en' ? 'en-GB' : i18n.language === 'sv' ? 'sv-SE' : 'nb-NO', { style: 'currency', currency: 'NOK', maximumFractionDigits: 0 }).format(totalMonthlyPrice)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{t('orgAdmin.home.totalForAddons')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {t('orgAdmin.home.members')}
            </CardTitle>
            <CardDescription>
              {t('orgAdmin.home.manageAccess')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeMembers.slice(0, 3).map((member) => (
                <div key={member.id} className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                    {(member.full_name || member.email)?.[0]?.toUpperCase() || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{member.full_name || member.email}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.job_title || t('orgAdmin.home.user')}</p>
                  </div>
                </div>
              ))}
              {activeMembers.length > 3 && (
                <p className="text-xs text-muted-foreground">
                  +{activeMembers.length - 3} {t('orgAdmin.home.moreMembers')}
                </p>
              )}
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => navigate("/org-admin/members")}
              >
                {t('orgAdmin.home.manageMembers')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              {t('orgAdmin.home.activeAddons')}
            </CardTitle>
            <CardDescription>
              {t('orgAdmin.home.packagesForOrg')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeAddons.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t('orgAdmin.home.noActiveAddons')}
                </p>
              ) : (
                activeAddons.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">
                        {sub.addon_package?.name || t('orgAdmin.home.addonPackage')}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 dark:bg-green-950/30">
                      {t('orgAdmin.home.active')}
                    </Badge>
                  </div>
                ))
              )}
              <Button 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => navigate("/org-admin/subscriptions")}
              >
                {t('orgAdmin.home.manageSubscriptions')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Organization info */}
      {fullOrganization && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('orgAdmin.home.organizationInfo')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              {fullOrganization.customer_number && (
                <div>
                  <p className="text-muted-foreground">{t('orgAdmin.home.customerNumber')}</p>
                  <p className="font-medium">{fullOrganization.customer_number}</p>
                </div>
              )}
              {fullOrganization.organization_number && (
                <div>
                  <p className="text-muted-foreground">{t('orgAdmin.home.orgNumber')}</p>
                  <p className="font-medium">{fullOrganization.organization_number}</p>
                </div>
              )}
              {fullOrganization.contract_start_date && (
                <div>
                  <p className="text-muted-foreground">{t('orgAdmin.home.contractStart')}</p>
                  <p className="font-medium">
                    {format(new Date(fullOrganization.contract_start_date), "d. MMMM yyyy", { locale: dateLocale })}
                  </p>
                </div>
              )}
              {fullOrganization.invoice_email && (
                <div>
                  <p className="text-muted-foreground">{t('orgAdmin.home.invoiceEmail')}</p>
                  <p className="font-medium">{fullOrganization.invoice_email}</p>
                </div>
              )}
              {fullOrganization.status && (
                <div>
                  <p className="text-muted-foreground">{t('orgAdmin.home.status')}</p>
                  <Badge variant={fullOrganization.status === "Aktiv" ? "default" : "secondary"}>
                    {fullOrganization.status}
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default OrgAdminHome;