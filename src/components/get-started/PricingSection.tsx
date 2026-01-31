import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, ArrowRight } from 'lucide-react';

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  popular: boolean;
}

export function PricingSection() {
  const { t } = useTranslation();

  const getFeatures = (key: string): string[] => {
    const result = t(key, { returnObjects: true });
    return Array.isArray(result) ? (result as string[]) : [];
  };

  const plans: Plan[] = [
    {
      name: t('getStarted.plans.free.name'),
      price: "0",
      period: t('getStarted.plans.free.period'),
      description: t('getStarted.plans.free.description'),
      features: getFeatures('getStarted.plans.free.features'),
      cta: t('getStarted.plans.free.cta'),
      popular: false,
    },
    {
      name: t('getStarted.plans.pro.name'),
      price: "299",
      period: t('getStarted.plans.pro.period'),
      description: t('getStarted.plans.pro.description'),
      features: getFeatures('getStarted.plans.pro.features'),
      cta: t('getStarted.plans.pro.cta'),
      popular: true,
    },
    {
      name: t('getStarted.plans.enterprise.name'),
      price: t('common.contactUs'),
      period: t('getStarted.plans.enterprise.period'),
      description: t('getStarted.plans.enterprise.description'),
      features: getFeatures('getStarted.plans.enterprise.features'),
      cta: t('getStarted.plans.enterprise.cta'),
      popular: false,
    },
  ];

  return (
    <section id="pricing-section" className="py-16 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t('getStarted.professionalPlans')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('getStarted.choosePlan')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <Card 
              key={plan.name}
              className={`soft-card border-0 relative overflow-hidden ${
                plan.popular ? 'ring-2 ring-primary' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-center py-1.5 text-xs font-semibold">
                  {t('pricing.mostPopular')}
                </div>
              )}
              <CardHeader className={plan.popular ? 'pt-10' : ''}>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold text-foreground">
                    {plan.price.includes(t('common.contactUs')) ? '' : t('getStarted.currencyPrefix')}
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-muted-foreground ml-2">{plan.period}</span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className="w-full" 
                  variant={plan.popular ? 'default' : 'outline'}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          {t('getStarted.allPricesExVat')}{' '}
          <Link to="/abonnementer" className="text-primary hover:underline">
            {t('getStarted.fullPriceList')}
          </Link>{' '}
          {t('getStarted.forDetails')}
        </p>
      </div>
    </section>
  );
}
