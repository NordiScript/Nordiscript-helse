import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Check, Loader2, ExternalLink, Languages, Info, Globe, Package, AlertCircle, FileText, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useUserAddonPackages } from "@/hooks/useUserAddonPackages";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { usePriceResolver, PRICE_SOURCE_KEYS } from "@/hooks/usePriceResolver";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/formatUtils";
import { useHeader } from "@/contexts/HeaderContext";
import type { AddonPackage } from "@/types/addon";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

// Helper to translate price source labels
const translateSourceLabel = (sourceLabelKey: string, t: (key: string) => string, persona?: string | null): string => {
  if (sourceLabelKey.startsWith("persona:")) {
    const personaName = sourceLabelKey.replace("persona:", "");
    return `${personaName}${t(PRICE_SOURCE_KEYS.personaSuffix)}`;
  }
  return t(sourceLabelKey);
};

interface PricingPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  interval: string;
  features: string[];
  persona: string | null;
}

const SubscriptionSettings = () => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const { setLeftContent } = useHeader();
  const queryClient = useQueryClient();
  const { organization, profile, loading: profileLoading } = useUserProfile();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
          {t('settings.subscription.title')}
        </h1>
        <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
          {t('settings.subscription.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  // Check if user is managed by organization (has organization_id)
  const isManagedByOrganization = !!organization?.id;

  // Use the price resolver hook
  const {
    resolvePlanPrice,
    resolveAddonPrice,
    getAllPlanPrices,
    addonPackages,
    isLoading: priceResolverLoading,
  } = usePriceResolver({
    organizationId: organization?.id,
    persona: profile?.persona,
  });

  // Fetch user's addon packages (for individual users)
  const {
    userAddonPackages,
    isLoading: addonPackagesLoading,
    getActiveAddonsForProfile,
    isAddonActiveForProfile,
  } = useUserAddonPackages(profile?.id ? [profile.id] : []);

  // Toggle addon package mutation for individual users
  const toggleAddonMutation = useMutation({
    mutationFn: async ({ addonPackageId, isActive }: { addonPackageId: string; isActive: boolean }) => {
      if (!profile?.id) throw new Error("No profile");

      // Check if there's an existing record
      const { data: existing } = await supabase
        .from("user_addon_packages")
        .select("id")
        .eq("profile_id", profile.id)
        .eq("addon_package_id", addonPackageId)
        .maybeSingle();

      if (existing) {
        // Update existing record
        const { error } = await supabase
          .from("user_addon_packages")
          .update({
            is_active: !isActive,
            deactivated_at: isActive ? new Date().toISOString() : null,
            activated_at: !isActive ? new Date().toISOString() : undefined,
          })
          .eq("id", existing.id);
        
        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from("user_addon_packages")
          .insert({
            profile_id: profile.id,
            addon_package_id: addonPackageId,
            is_active: true,
            activated_by: profile.id,
          });
        
        if (error) throw error;
      }
    },
    onSuccess: (_, { isActive }) => {
      queryClient.invalidateQueries({ queryKey: ["user-addon-packages"] });
      toast({
        title: isActive ? t('settings.subscription.addonDeactivated') : t('settings.subscription.addonActivated'),
        description: isActive 
          ? t('settings.subscription.addonDeactivatedDesc')
          : t('settings.subscription.addonActivatedDesc'),
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('settings.subscription.addonToggleError'),
        variant: "destructive",
      });
    },
  });

  // Fetch organization's current plan
  const { data: currentPlan, isLoading: planLoading } = useQuery({
    queryKey: ["organization-plan", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data: org, error } = await supabase
        .from("organizations")
        .select("pricing_plan_id")
        .eq("id", organization.id)
        .single();

      if (error) throw error;
      if (!org?.pricing_plan_id) return { plan: null };

      // Fetch the pricing plan separately
      const { data: plan, error: planError } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("id", org.pricing_plan_id)
        .single();

      if (planError) throw planError;
      return { 
        plan: plan as PricingPlan | null,
      };
    },
    enabled: !!organization?.id,
  });

  // Check if org has active language package subscription
  const { data: languagePackageSubscription } = useQuery({
    queryKey: ["language-package-subscription", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      const languageAddon = addonPackages?.find(
        (a) => a.name.toLowerCase().includes("språkpakke") || a.name.toLowerCase().includes("language")
      );
      if (!languageAddon) return null;

      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("*")
        .eq("organization_id", organization.id)
        .eq("addon_package_id", languageAddon.id)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organization?.id && !!addonPackages,
  });

  // Get the language package addon by slug (stable identifier across environments)
  const languagePackageAddon = (addonPackages as AddonPackage[] | undefined)?.find(
    (a) => a.slug === "language_pack"
  ) || addonPackages?.[0];

  // Resolve the language package price using the new priority system
  const languagePackageResolved = languagePackageAddon 
    ? resolveAddonPrice(languagePackageAddon.id)
    : null;

  const hasLanguagePackage = !!languagePackageSubscription;

  // Format price helper using the hook's formatter
  const formatPriceDisplay = (price: number, interval: string) => {
    if (price === 0) return t('settings.subscription.free');
    const intervalText = interval === "month" ? t('settings.subscription.perMonth') : interval === "year" ? t('settings.subscription.perYear') : "";
    return `${price.toLocaleString(i18n.language === 'no' ? "nb-NO" : "en-US")} kr${intervalText}`;
  };

  // Get resolved price for current plan
  const currentPlanResolved = currentPlan?.plan 
    ? resolvePlanPrice(currentPlan.plan.id)
    : null;

  // Get available plans using the price resolver (filtered by persona)
  const availablePlansWithPrices = getAllPlanPrices();

  if (profileLoading || planLoading || priceResolverLoading || addonPackagesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Helper to render price source indicator
  const renderPriceSource = (source: "customer" | "persona" | "default", sourceLabelKey: string) => {
    if (source === "default") return null;
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>
            <Badge variant="outline" className="text-xs gap-1 ml-2">
              <Info className="h-3 w-3" />
              {source === "customer" ? t('pricing.customPrice') : t('pricing.personaPrice')}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>{translateSourceLabel(sourceLabelKey, t, profile?.persona)}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  return (
    <div className="space-y-6">
      {/* Organization managed notice */}
      {isManagedByOrganization && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {t('settings.subscription.managedByOrg', { orgName: organization?.name })}
          </AlertDescription>
        </Alert>
      )}

      {/* Current subscription */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.subscription.yourSubscription')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.subscription.manageCurrentPlan')}</p>
        </div>
        <div className="p-6">
          {currentPlan?.plan ? (
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/20 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{currentPlan.plan.name}</h3>
                  <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-[5px]">
                    {t('settings.subscription.active')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{currentPlan.plan.description}</p>
                <div className="flex items-center mt-2">
                  <p className="text-lg font-semibold text-foreground">
                    {currentPlanResolved 
                      ? formatPriceDisplay(currentPlanResolved.price, currentPlan.plan.interval)
                      : formatPriceDisplay(currentPlan.plan.price, currentPlan.plan.interval)}
                  </p>
                  {currentPlanResolved && renderPriceSource(currentPlanResolved.source, currentPlanResolved.sourceLabelKey)}
                </div>
                
                {currentPlan.plan.features && currentPlan.plan.features.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {currentPlan.plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-primary shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto rounded-[5px] bg-muted/50 flex items-center justify-center mb-4">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t('settings.subscription.noActivePlan')}</h3>
              <p className="text-muted-foreground">
                {organization 
                  ? t('settings.subscription.noActivePlanOrgDesc')
                  : t('settings.subscription.noActivePlanUserDesc')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Addon Packages Section */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.subscription.addonPackages')}</h2>
          <p className="text-sm text-muted-foreground">
            {isManagedByOrganization 
              ? t('settings.subscription.addonPackagesOrgDesc')
              : t('settings.subscription.addonPackagesUserDesc')}
          </p>
        </div>
        <div className="p-6 space-y-4">
          {addonPackages && addonPackages.length > 0 ? (
            addonPackages.map((addon) => {
              const resolvedPrice = resolveAddonPrice(addon.id);
              const isActive = isManagedByOrganization
                ? hasLanguagePackage && addon.id === languagePackageAddon?.id
                : isAddonActiveForProfile(profile?.id || "", addon.id);
              const isToggling = toggleAddonMutation.isPending;

              return (
                <div
                  key={addon.id}
                  className={`p-4 rounded-[5px] border transition-all ${
                    isActive
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-border/50 hover:border-primary/20"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-[5px] ${
                      isActive 
                        ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 border border-emerald-500/20' 
                        : 'bg-muted/50 border border-border/50'
                    } flex items-center justify-center shrink-0`}>
                      {addon.name.toLowerCase().includes("språkpakke") || addon.name.toLowerCase().includes("language") ? (
                        <Languages className={`h-5 w-5 ${isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      ) : (
                        <Package className={`h-5 w-5 ${isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{addon.name}</h4>
                          {isActive && (
                            <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                              <Check className="h-3 w-3 mr-1" />
                              {t('settings.subscription.activated')}
                            </Badge>
                          )}
                        </div>
                        {!isManagedByOrganization && (
                          <Switch
                            checked={isActive}
                            disabled={isToggling}
                            onCheckedChange={() => 
                              toggleAddonMutation.mutate({ 
                                addonPackageId: addon.id, 
                                isActive 
                              })
                            }
                          />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{addon.description}</p>
                      <div className="flex items-center mt-2">
                        <p className="text-base font-semibold text-foreground">
                          +{formatCurrency(resolvedPrice?.price || 0, i18n.language, { showSuffix: false })}{t('settings.subscription.perMonth')}
                        </p>
                        {resolvedPrice && renderPriceSource(resolvedPrice.source, resolvedPrice.sourceLabelKey)}
                      </div>
                      {isActive && (addon.name.toLowerCase().includes("språkpakke") || addon.name.toLowerCase().includes("language")) && (
                        <Link to="/dashboard/sprak">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-3 border-primary/30 text-primary hover:bg-primary/10"
                          >
                            <Languages className="h-4 w-4 mr-2" />
                            {t('settings.subscription.seeAvailableLanguages')}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto rounded-[5px] bg-muted/50 flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">{t('settings.subscription.noAddonsAvailable')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Available plans */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.subscription.availablePlans')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.subscription.seeAllPlans')}</p>
        </div>
        <div className="p-6">
          {availablePlansWithPrices && availablePlansWithPrices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availablePlansWithPrices
                .filter((plan) => plan.resolved.price > 0 || plan.price > 0) // Hide free/trial plans
                .map((plan) => {
                const isCurrentPlan = currentPlan?.plan?.id === plan.id;
                
                return (
                  <div
                    key={plan.id}
                    className={`p-4 rounded-[5px] border transition-all ${
                      isCurrentPlan
                        ? "border-primary/30 bg-primary/5"
                        : "border-border/50 hover:border-primary/20"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-foreground">{plan.name}</h4>
                        {(!plan.persona || plan.persona === "none") && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-purple-500/10 text-purple-600 border-purple-500/20 gap-0.5">
                            <Globe className="h-2.5 w-2.5" />
                            {t('pricing.universal')}
                          </Badge>
                        )}
                      </div>
                      {isCurrentPlan && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-[5px]">
                          {t('settings.subscription.current')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center">
                      <p className="text-lg font-bold text-foreground">
                        {formatPriceDisplay(plan.resolved.price, plan.interval)}
                      </p>
                      {renderPriceSource(plan.resolved.source, plan.resolved.sourceLabelKey)}
                    </div>
                    {plan.description && (
                      <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                    )}
                    {!isCurrentPlan && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-3 w-full gap-2 border-primary/30 text-primary hover:bg-primary/10"
                      >
                        <ExternalLink className="h-4 w-4" />
                        {t('settings.subscription.contactToSwitch')}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              {t('settings.subscription.noPlansAvailable')}
            </p>
          )}
        </div>
      </div>

      {/* Legal section */}
      <div className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
          <h2 className="text-lg font-semibold text-foreground">{t('settings.subscription.legal')}</h2>
          <p className="text-sm text-muted-foreground">{t('settings.subscription.legalDesc')}</p>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-3">
            <Link to="/student/vilkar" target="_blank">
              <Button variant="outline" size="sm" className="gap-2">
                <FileText className="h-4 w-4" />
                {t('settings.subscription.termsOfService')}
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </Button>
            </Link>
            <Link to="/student/personvern" target="_blank">
              <Button variant="outline" size="sm" className="gap-2">
                <Shield className="h-4 w-4" />
                {t('settings.subscription.privacyPolicy')}
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionSettings;
