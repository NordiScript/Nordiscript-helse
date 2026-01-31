import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Check, HelpCircle, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { LandingLayout } from "@/components/landing/LandingLayout";

// Custom text colors (matching PersonaSelector)
const TEXT_PRIMARY = "#12141d";
const TEXT_SECONDARY = "#2d3142";

interface PricingPlan {
  id: string;
  name: string;
  description: string | null;
  price: number;
  interval: string;
  features: string[];
  cta_text: string | null;
  cta_link: string | null;
  is_popular: boolean;
  sort_order: number;
}

const Abonnementer = () => {
  const { t, i18n } = useTranslation();

  const faqs = [
    { qKey: "changePlan", ...t('pricing.questions.changePlan', { returnObjects: true }) as { q: string; a: string } },
    { qKey: "binding", ...t('pricing.questions.binding', { returnObjects: true }) as { q: string; a: string } },
    { qKey: "dataOnCancel", ...t('pricing.questions.dataOnCancel', { returnObjects: true }) as { q: string; a: string } },
    { qKey: "yearlyDiscount", ...t('pricing.questions.yearlyDiscount', { returnObjects: true }) as { q: string; a: string } },
  ];

  const { data: plans, isLoading } = useQuery({
    queryKey: ["public-pricing-plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return (data as unknown as PricingPlan[]) || [];
    },
    staleTime: 1000 * 60 * 5,
  });

  const formatPrice = (price: number, interval: string) => {
    if (price === 0) return { amount: "0", suffix: t('pricing.perMonth') };
    
    const locale = i18n.language === 'no' ? "nb-NO" : i18n.language === 'sv' ? "sv-SE" : "en-GB";
    switch (interval) {
      case "month":
        return { amount: price.toLocaleString(locale), suffix: t('pricing.perMonth') };
      case "year":
        return { amount: price.toLocaleString(locale), suffix: t('pricing.perYear') };
      case "one_time":
        return { amount: price.toLocaleString(locale), suffix: t('pricing.oneTime', '') };
      default:
        return { amount: price.toLocaleString(locale), suffix: t('pricing.perMonth') };
    }
  };

  return (
    <LandingLayout variant="neutral" hideFooterCTA>
      {/* Hero */}
      <section className="pt-32 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <span 
              className="inline-block text-sm font-semibold uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full border"
              style={{ color: TEXT_PRIMARY, backgroundColor: 'rgba(18, 20, 29, 0.05)', borderColor: 'rgba(18, 20, 29, 0.1)' }}
            >
              {t('pricing.badge')}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mt-3 mb-6" style={{ color: TEXT_PRIMARY }}>
              {t('pricing.title')}
            </h1>
            <p className="text-lg" style={{ color: TEXT_SECONDARY }}>
              {t('pricing.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards - White panel */}
      <section className="relative z-10" style={{ marginLeft: 'calc(-50vw + 50%)', marginRight: 'calc(-50vw + 50%)', width: '100vw' }}>
        <div className="bg-white py-16 md:py-20 px-4">
          <div className="container mx-auto">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" style={{ color: TEXT_PRIMARY }} />
              </div>
            ) : plans && plans.length > 0 ? (
              <div 
                className={cn(
                  "grid gap-6 max-w-5xl mx-auto",
                  plans.length === 1 && "md:grid-cols-1 max-w-md",
                  plans.length === 2 && "md:grid-cols-2 max-w-3xl",
                  plans.length >= 3 && "md:grid-cols-3"
                )}
              >
                {plans.map((plan) => {
                  const { amount, suffix } = formatPrice(plan.price, plan.interval);
                  
                  const translatedPlan = t(`pricing.plans.${plan.id}`, { returnObjects: true }) as {
                    name?: string;
                    description?: string;
                    features?: string[];
                    cta?: string;
                  } | string;
                  
                  const planName = typeof translatedPlan === 'object' && translatedPlan?.name 
                    ? translatedPlan.name 
                    : plan.name;
                  const planDescription = typeof translatedPlan === 'object' && translatedPlan?.description 
                    ? translatedPlan.description 
                    : plan.description;
                  const planFeatures = typeof translatedPlan === 'object' && translatedPlan?.features 
                    ? translatedPlan.features 
                    : (Array.isArray(plan.features) ? plan.features : []);
                  const planCta = typeof translatedPlan === 'object' && translatedPlan?.cta 
                    ? translatedPlan.cta 
                    : (plan.cta_text || t('common.getStarted'));
                  
                  return (
                    <div 
                      key={plan.id}
                      className={cn(
                        "relative border rounded-2xl p-8 transition-all duration-300 hover:shadow-xl",
                        plan.is_popular 
                          ? "border-2 shadow-lg" 
                          : "hover:border-gray-300"
                      )}
                      style={{ 
                        backgroundColor: '#f5f5f7', 
                        borderColor: plan.is_popular ? TEXT_PRIMARY : 'rgba(18, 20, 29, 0.1)' 
                      }}
                    >
                      {plan.is_popular && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                          <span 
                            className="inline-flex items-center gap-1.5 text-white text-sm font-semibold px-4 py-1.5 rounded-full shadow-lg"
                            style={{ backgroundColor: TEXT_PRIMARY }}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            {t('pricing.mostPopular')}
                          </span>
                        </div>
                      )}
                      
                      <div className="text-center mb-8">
                        <h3 className="text-xl font-semibold mb-2" style={{ color: TEXT_PRIMARY }}>
                          {planName}
                        </h3>
                        {planDescription && (
                          <p className="mb-5" style={{ color: TEXT_SECONDARY }}>
                            {planDescription}
                          </p>
                        )}
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-5xl font-bold" style={{ color: TEXT_PRIMARY }}>{amount}</span>
                          <span className="text-lg" style={{ color: TEXT_SECONDARY }}>{suffix}</span>
                        </div>
                      </div>
                      
                      {planFeatures.length > 0 && (
                        <ul className="space-y-4 mb-8">
                          {planFeatures.map((feature, j) => (
                            <li key={j} className="flex items-center gap-3">
                              <div 
                                className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                                style={{ backgroundColor: 'rgba(18, 20, 29, 0.1)' }}
                              >
                                <Check className="h-3 w-3" style={{ color: TEXT_PRIMARY }} />
                              </div>
                              <span style={{ color: TEXT_PRIMARY }}>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      
                      <Link to={plan.cta_link || "/dashboard"}>
                        <Button 
                          className={cn(
                            "w-full gap-2 rounded-full py-6",
                            plan.is_popular 
                              ? "text-white hover:opacity-90" 
                              : "bg-transparent border-2 hover:bg-gray-100"
                          )}
                          style={{ 
                            backgroundColor: plan.is_popular ? TEXT_PRIMARY : 'transparent',
                            borderColor: plan.is_popular ? TEXT_PRIMARY : 'rgba(18, 20, 29, 0.2)',
                            color: plan.is_popular ? 'white' : TEXT_PRIMARY
                          }}
                        >
                          {planCta}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12" style={{ color: TEXT_SECONDARY }}>
                {t('pricing.noPlans')}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Section - Gray panel */}
      <section className="py-20 relative z-10" style={{ marginLeft: 'calc(-50vw + 50%)', marginRight: 'calc(-50vw + 50%)', width: '100vw' }}>
        <div className="py-16 md:py-20 px-4" style={{ backgroundColor: '#f5f5f7' }}>
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div 
                className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: 'rgba(18, 20, 29, 0.05)' }}
              >
                <HelpCircle className="h-7 w-7" style={{ color: TEXT_PRIMARY }} />
              </div>
              <h2 className="text-2xl font-bold" style={{ color: TEXT_PRIMARY }}>
                {t('pricing.faq')}
              </h2>
            </div>
            <div className="space-y-4">
              {faqs.map((faq, i) => (
                <div 
                  key={i} 
                  className="bg-white border rounded-xl p-6"
                  style={{ borderColor: 'rgba(18, 20, 29, 0.08)' }}
                >
                  <h3 className="font-semibold mb-2" style={{ color: TEXT_PRIMARY }}>{faq.q}</h3>
                  <p className="text-sm" style={{ color: TEXT_SECONDARY }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default Abonnementer;
