import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

interface PricingPlan {
  id: string;
  name: string;
  display_name: string | null;
  description: string | null;
  price: number;
  interval: string;
  features: string[];
  cta_text: string | null;
  cta_link: string | null;
  is_popular: boolean;
  sort_order: number;
  price_includes_vat: boolean;
}

export const PricingSection = () => {
  const { t, i18n } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

  // Fetch active pricing plans from database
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
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const formatPrice = (price: number, interval: string, priceIncludesVat: boolean) => {
    const locale = i18n.language === 'no' ? 'nb-NO' : i18n.language === 'sv' ? 'sv-SE' : 'en-GB';
    const vatLabel = priceIncludesVat 
      ? t('pricing.format.inclVat')
      : t('pricing.format.exclVat');
    
    if (price === 0) return { amount: "0", suffix: t('pricing.format.perMonth'), vatLabel: "" };
    
    switch (interval) {
      case "month":
        return { 
          amount: price.toLocaleString(locale), 
          suffix: t('pricing.format.perMonth'),
          vatLabel
        };
      case "year":
        return { 
          amount: price.toLocaleString(locale), 
          suffix: t('pricing.format.perYear'),
          vatLabel
        };
      case "one_time":
        return { 
          amount: price.toLocaleString(locale), 
          suffix: t('pricing.format.currency'),
          vatLabel
        };
      default:
        return { 
          amount: price.toLocaleString(locale), 
          suffix: t('pricing.format.perMonth'),
          vatLabel
        };
    }
  };

  // Show loading skeleton
  if (isLoading) {
    return (
      <section className="py-20" id="pricing">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
              {t('pricing.badge')}
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
              {t('pricing.title')}
            </h2>
          </div>
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  // No plans available
  if (!plans || plans.length === 0) {
    return null;
  }

  return (
    <section className="py-20" id="pricing">
      <div className="container mx-auto px-4 relative z-10">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-2xl mx-auto mb-20 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
            {t('pricing.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
            {t('pricing.title')}
          </h2>
          <p className="text-muted-foreground text-xl">
            {t('pricing.subtitle')}
          </p>
        </div>
        
        <div 
          ref={gridRef}
          className={cn(
            "grid gap-6 max-w-5xl mx-auto scroll-animate",
            plans.length === 1 && "md:grid-cols-1 max-w-md",
            plans.length === 2 && "md:grid-cols-2 max-w-3xl",
            plans.length >= 3 && "md:grid-cols-3",
            gridVisible && "visible"
          )}
        >
          {plans.map((plan, i) => {
            const { amount, suffix, vatLabel } = formatPrice(plan.price, plan.interval, plan.price_includes_vat);
            
            // Get translated content, fall back to database values
            const translatedPlan = t(`pricing.plans.${plan.id}`, { returnObjects: true }) as {
              name?: string;
              description?: string;
              features?: string[];
              cta?: string;
            } | string;
            
            const planName = typeof translatedPlan === 'object' && translatedPlan?.name 
              ? translatedPlan.name 
              : (plan.display_name || plan.name);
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
                  "relative soft-card p-8 transition-all duration-300 hover:shadow-elevated",
                  plan.is_popular 
                    ? "border-primary/30 shadow-glow" 
                    : "hover:border-primary/20"
                )}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                {plan.is_popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground text-sm font-semibold px-4 py-1.5 rounded-full shadow-glow">
                      <Sparkles className="h-3.5 w-3.5" />
                      {t('pricing.mostPopular')}
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {planName}
                  </h3>
                  {planDescription && (
                    <p className="text-muted-foreground mb-5">
                      {planDescription}
                    </p>
                  )}
                  <div className="flex flex-col items-center justify-center gap-1">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-5xl font-bold text-foreground">{amount}</span>
                      <span className="text-muted-foreground text-lg">{suffix}</span>
                    </div>
                    {vatLabel && plan.price > 0 && (
                      <span className="text-sm text-muted-foreground">{vatLabel}</span>
                    )}
                  </div>
                </div>
                
                {planFeatures.length > 0 && (
                  <ul className="space-y-4 mb-8">
                    {planFeatures.map((feature, j) => (
                      <li key={j} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
                
                <Link to={plan.cta_link || "/dashboard"}>
                  <Button 
                    className={cn(
                      "w-full gap-2 rounded-full py-6",
                      plan.is_popular 
                        ? "glow-button" 
                        : "bg-transparent border-2 border-primary/20 text-foreground hover:bg-primary/5 hover:border-primary/40"
                    )}
                    variant={plan.is_popular ? "default" : "outline"}
                  >
                    {planCta}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Liquid transition to next section (keeps bubbles visible) */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
