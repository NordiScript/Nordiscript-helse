import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Globe, Languages, Heart, MessageCircle, CheckCircle2, Sparkles, ShoppingCart, Users, Loader2, CreditCard, Check, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAdminRole } from "@/hooks/useAdminRole";
import { usePriceResolver } from "@/hooks/usePriceResolver";
import { toast } from "sonner";
import { handleError } from "@/lib/errorHandler";
import { useHeader } from "@/contexts/HeaderContext";
import { formatCurrency } from "@/lib/formatUtils";

// Slug-based identifier for language package addon (Stripe-ready)
const LANGUAGE_PACKAGE_SLUG = "language_pack";

const SUPPORTED_LANGUAGES = [
  { code: "no", nameKey: "no", flag: "🇳🇴" },
  { code: "sv", nameKey: "sv", flag: "🇸🇪" },
  { code: "da", nameKey: "da", flag: "🇩🇰" },
  { code: "en", nameKey: "en", flag: "🇬🇧" },
  { code: "fr", nameKey: "fr", flag: "🇫🇷" },
  { code: "pl", nameKey: "pl", flag: "🇵🇱" },
  { code: "uk", nameKey: "uk", flag: "🇺🇦" },
  { code: "ar", nameKey: "ar", flag: "🇸🇦" },
  { code: "so", nameKey: "so", flag: "🇸🇴" },
  { code: "de", nameKey: "de", flag: "🇩🇪" },
  { code: "es", nameKey: "es", flag: "🇪🇸" },
  { code: "se", nameKey: "se", flag: "🏳️" },
];

const Sprak = () => {
  const { t, i18n } = useTranslation();
  const { setLeftContent } = useHeader();
  const queryClient = useQueryClient();
  const { organization, profile } = useUserProfile();
  const { isAdmin } = useAdminRole();
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className="text-lg font-semibold text-foreground">{t('languagePage.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('languagePage.subtitle')}</p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent]);

  const { resolveAddonPrice } = usePriceResolver({
    organizationId: organization?.id,
    persona: profile?.persona,
  });

  const benefits = [
    {
      icon: Heart,
      titleKey: "understanding",
    },
    {
      icon: MessageCircle,
      titleKey: "misunderstanding",
    },
    {
      icon: CheckCircle2,
      titleKey: "compliance",
    },
  ];

  // Fetch addon package by slug (not hardcoded ID)
  const { data: addonPackage } = useQuery({
    queryKey: ["addon-package-by-slug", LANGUAGE_PACKAGE_SLUG],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("*")
        .eq("slug", LANGUAGE_PACKAGE_SLUG)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });

  // Check if organization has active language package subscription
  const { data: languagePackageSubscription } = useQuery({
    queryKey: ["language-package-subscription", organization?.id, addonPackage?.id],
    queryFn: async () => {
      if (!organization?.id || !addonPackage?.id) return null;
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select("*")
        .eq("organization_id", organization.id)
        .eq("addon_package_id", addonPackage.id)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!organization?.id && !!addonPackage?.id,
  });

  // Fetch member count for the organization
  const { data: memberCount } = useQuery({
    queryKey: ["organization-member-count", organization?.id],
    queryFn: async () => {
      if (!organization?.id) return 0;
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("organization_id", organization.id);

      if (error) throw error;
      return count || 0;
    },
    enabled: !!organization?.id,
  });

  const hasLanguagePackage = !!languagePackageSubscription;
  const isSinglePersonOrg = memberCount === 1;
  
  // Can purchase if: admin, OR single-person org
  const canPurchase = isAdmin || isSinglePersonOrg;
  
  // Resolve the price using the price resolver (use addon ID from database, not hardcoded)
  const resolvedPrice = addonPackage?.id ? resolveAddonPrice(addonPackage.id) : null;
  const effectivePrice = resolvedPrice?.price ?? addonPackage?.base_price ?? 0;

  // Purchase mutation
  // TODO: Replace with Stripe Checkout Session when Stripe is integrated
  // This direct database insert should be replaced with:
  // 1. Call edge function to create Stripe Checkout session
  // 2. Redirect user to Stripe Checkout
  // 3. Stripe webhook creates the customer_subscription record
  const purchaseMutation = useMutation({
    mutationFn: async () => {
      if (!organization?.id || !profile?.id || !addonPackage?.id) {
        throw new Error("Missing organization, profile, or addon package");
      }

      // TEMPORARY: Direct database insert (will be replaced by Stripe Checkout)
      // When Stripe is ready, this will become:
      // const { data } = await supabase.functions.invoke("create-checkout-session", {
      //   body: { addonSlug: LANGUAGE_PACKAGE_SLUG, organizationId: organization.id }
      // });
      // window.location.href = data.checkoutUrl;
      
      const { error } = await supabase
        .from("customer_subscriptions")
        .insert({
          organization_id: organization.id,
          addon_package_id: addonPackage.id, // Using ID from database lookup, not hardcoded
          status: "active",
          activated_at: new Date().toISOString(),
          billing_status: "pending",
          locked_price: effectivePrice,
          notes: t('languagePackage.activatedNote'),
        });

      if (error) throw error;

      // Send confirmation email (non-blocking)
      try {
        await supabase.functions.invoke("send-language-package-confirmation", {
          body: {
            organizationId: organization.id,
            profileId: profile.id,
            price: effectivePrice,
          },
        });
      } catch (emailErr) {
        console.error("Error sending confirmation email:", emailErr);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["language-package-subscription"] });
      queryClient.invalidateQueries({ queryKey: ["customer-subscriptions"] });
      toast.success(t('languagePackage.activated'), {
        description: t('languagePackage.activatedDescription'),
      });
      setPurchaseDialogOpen(false);
      setAccepted(false);
    },
    onError: (error) => {
      handleError(error, "addon", (key) => toast.error(t(key)));
    },
  });

  const handlePurchase = () => {
    if (!accepted) {
      toast.error(t('languagePackage.acceptTermsError'));
      return;
    }
    purchaseMutation.mutate();
  };

  const formatPrice = (amount: number) => {
    return `${formatCurrency(amount, i18n.language, { showSuffix: false })} ${t('languagePackage.perMonth')}`;
  };

  return (
    <div className="space-y-8">

      {/* Upgrade banner if no language package */}
      {!hasLanguagePackage && addonPackage?.is_active && (
        <Card className="rounded-[5px] bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 shadow-soft overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-[5px] bg-primary/20 flex items-center justify-center shrink-0">
                <Sparkles className="h-7 w-7 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground mb-1">
                  {t('languagePage.upgradeTitle')}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {t('languagePage.upgradeDescription')}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <span className="text-lg font-bold text-primary">
                    +{formatCurrency(effectivePrice, i18n.language, { showSuffix: false })} {t('languagePackage.perMonth')}
                  </span>
                  {canPurchase ? (
                    <Button size="sm" className="gap-2" onClick={() => setPurchaseDialogOpen(true)}>
                      <ShoppingCart className="h-4 w-4" />
                      {t('languagePage.buyLanguagePackage')}
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{t('languagePage.contactAdmin')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active badge if has language package */}
      {hasLanguagePackage && (
        <Card className="rounded-[5px] bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 shadow-soft overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[5px] bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{t('languagePage.packageActive')}</h3>
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    +{formatCurrency(effectivePrice ?? 0, i18n.language, { showSuffix: false })} {t('languagePackage.perMonth')}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t('languagePage.accessToLanguages', { count: SUPPORTED_LANGUAGES.length })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Purchase dialog */}
      <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-[5px] bg-primary/10 flex items-center justify-center">
                <Languages className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle>{t('languagePackage.title')}</DialogTitle>
                <DialogDescription>
                  {t('languagePackage.subtitle')}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Price summary */}
            <div className="rounded-[5px] bg-muted/50 border border-border/50 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">{t('languagePackage.priceLabel')}</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(effectivePrice)}
                </span>
              </div>
              <div className="border-t border-border/50 pt-3 flex justify-between items-center">
                <span className="font-medium text-foreground">{t('languagePackage.monthlyAddition')}</span>
                <span className="text-lg font-bold text-primary">
                  +{formatCurrency(effectivePrice, i18n.language)}
                </span>
              </div>
            </div>

            {/* Features included */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">{t('languagePackage.includedTitle')}</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  {t('languagePackage.feature1')}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  {t('languagePackage.feature2')}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary shrink-0" />
                  {t('languagePackage.feature3')}
                </li>
              </ul>
            </div>

            {/* Billing notice */}
            <div className="flex items-start gap-3 p-3 rounded-[5px] bg-warning/10 border border-warning/20">
              <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground">{t('languagePackage.billingTitle')}</p>
                <p className="text-muted-foreground">
                  {t('languagePackage.billingDescription', { organization: organization?.name ?? "" })}
                </p>
              </div>
            </div>

            {/* Acceptance checkbox */}
            <div className="flex items-start gap-3">
              <Checkbox
                id="accept-terms"
                checked={accepted}
                onCheckedChange={(checked) => setAccepted(checked === true)}
                className="mt-0.5"
              />
              <Label
                htmlFor="accept-terms"
                className="text-sm text-muted-foreground cursor-pointer leading-relaxed"
              >
                {t('languagePackage.confirmationText', { 
                  price: formatCurrency(effectivePrice, i18n.language)
                })}
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setPurchaseDialogOpen(false)}
              disabled={purchaseMutation.isPending}
            >
              {t('languagePackage.cancel')}
            </Button>
            <Button
              onClick={handlePurchase}
              disabled={!accepted || purchaseMutation.isPending}
              className="gap-2"
            >
              {purchaseMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {t('languagePackage.confirmAndActivate')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Why translation matters */}
      <Card className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[5px] bg-primary/10 flex items-center justify-center">
              <Languages className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>{t('languagePage.whyImportant')}</CardTitle>
              <CardDescription>{t('languagePage.patientLanguage')}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-foreground/80 leading-relaxed">
            {t('languagePage.whyDescription1')}
          </p>
          <p className="text-foreground/80 leading-relaxed">
            {t('languagePage.whyDescription2')}
          </p>
        </CardContent>
      </Card>

      {/* Benefits */}
      <div className="grid gap-4 md:grid-cols-3">
        {benefits.map((benefit) => (
          <Card key={benefit.titleKey} className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-[5px] bg-primary/10 flex items-center justify-center">
                  <benefit.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">
                  {t(`languagePage.benefits.${benefit.titleKey}.title`)}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(`languagePage.benefits.${benefit.titleKey}.description`)}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Supported languages */}
      <Card className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[5px] bg-primary/10 flex items-center justify-center">
              <Globe className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>{t('languagePage.availableLanguages')}</CardTitle>
              <CardDescription>{t('languagePage.languagesForSummaries')}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang.code}
                className="flex items-center gap-3 p-3 rounded-[5px] bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <span className="text-2xl">{lang.flag}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">
                    {t(`languagePage.languages.${lang.nameKey}`)}
                  </p>
                </div>
                {lang.code === "no" && (
                  <Badge variant="secondary" className="text-xs shrink-0">{t('languagePage.default')}</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* How to use */}
      <Card className="rounded-[5px] bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
        <CardHeader>
          <CardTitle>{t('languagePage.howToUse')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            <li className="flex gap-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-[5px] bg-primary text-primary-foreground font-semibold text-sm shrink-0">1</span>
              <div>
                <p className="font-medium text-foreground">{t('languagePage.step1Title')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('languagePage.step1Desc')}
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-[5px] bg-primary text-primary-foreground font-semibold text-sm shrink-0">2</span>
              <div>
                <p className="font-medium text-foreground">{t('languagePage.step2Title')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('languagePage.step2Desc')}
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-[5px] bg-primary text-primary-foreground font-semibold text-sm shrink-0">3</span>
              <div>
                <p className="font-medium text-foreground">{t('languagePage.step3Title')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('languagePage.step3Desc')}
                </p>
              </div>
            </li>
          </ol>
        </CardContent>
      </Card>

    </div>
  );
};

export default Sprak;