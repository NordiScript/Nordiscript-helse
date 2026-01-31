import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { 
  Shield, 
  Lock, 
  Server, 
  Key, 
  Database, 
  Trash2, 
  ShieldCheck, 
  Building2, 
  FileCheck, 
  Cloud,
  CheckCircle2,
  Mail,
  HelpCircle,
  ChevronDown,
  BadgeCheck,
  Globe,
  Scale
} from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LandingLayout } from "@/components/landing/LandingLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Charcoal color palette for neutral pages
const CHARCOAL = {
  deep: "hsl(220 15% 15%)",
  mid: "hsl(220 10% 25%)",
  muted: "hsl(220 10% 22%)",
  bgLight: "hsl(220 15% 15% / 0.05)",
  bgMedium: "hsl(220 15% 15% / 0.08)",
  border: "hsl(220 15% 15% / 0.1)",
};

const Sikkerhet = () => {
  const { t } = useTranslation();
  const heroAnimation = useScrollAnimation(0.1);
  const generalAnimation = useScrollAnimation(0.1);
  const healthAnimation = useScrollAnimation(0.1);
  const tableAnimation = useScrollAnimation(0.1);
  const complianceAnimation = useScrollAnimation(0.1);
  const faqAnimation = useScrollAnimation(0.1);
  const ctaAnimation = useScrollAnimation(0.1);

  const faqItems = t('securityPage.faq.items', { returnObjects: true }) as Array<{ question: string; answer: string }>;

  const generalFeatures = [
    {
      icon: Key,
      title: t('securityPage.generalFeatures.authentication.title'),
      description: t('securityPage.generalFeatures.authentication.description'),
    },
    {
      icon: Database,
      title: t('securityPage.generalFeatures.dataIsolation.title'),
      description: t('securityPage.generalFeatures.dataIsolation.description'),
    },
    {
      icon: Trash2,
      title: t('securityPage.generalFeatures.autoDelete.title'),
      description: t('securityPage.generalFeatures.autoDelete.description'),
    },
    {
      icon: Lock,
      title: t('securityPage.generalFeatures.encryption.title'),
      description: t('securityPage.generalFeatures.encryption.description'),
    },
  ];

  const healthFeatures = [
    {
      icon: ShieldCheck,
      title: t('securityPage.healthFeatures.authentication.title'),
      description: t('securityPage.healthFeatures.authentication.description'),
    },
    {
      icon: Server,
      title: t('securityPage.healthFeatures.processing.title'),
      description: t('securityPage.healthFeatures.processing.description'),
    },
    {
      icon: FileCheck,
      title: t('securityPage.healthFeatures.compliance.title'),
      description: t('securityPage.healthFeatures.compliance.description'),
    },
    {
      icon: Cloud,
      title: t('securityPage.healthFeatures.noStorage.title'),
      description: t('securityPage.healthFeatures.noStorage.description'),
    },
  ];

  const comparisonData = [
    {
      feature: t('securityPage.comparison.login'),
      standard: t('securityPage.comparison.vipps'),
      health: t('securityPage.comparison.bankid'),
    },
    {
      feature: t('securityPage.comparison.securityPolicy'),
      standard: t('securityPage.comparison.rls'),
      health: t('securityPage.comparison.rlsNormen'),
    },
    {
      feature: t('securityPage.comparison.storage'),
      standard: t('securityPage.comparison.tempStorage'),
      health: t('securityPage.comparison.noStorage'),
    },
    {
      feature: t('securityPage.comparison.aiInfrastructure'),
      standard: t('securityPage.comparison.enterpriseAI'),
      health: t('securityPage.comparison.azureAI'),
    },
  ];

  return (
    <LandingLayout variant="neutral" hideFooterCTA>
      {/* Hero Section */}
      <section className="pt-28 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={heroAnimation.ref}
            className={cn(
              "max-w-4xl mx-auto text-center transition-all duration-700",
              heroAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Badge - Charcoal */}
            <div className="mb-6">
              <span 
                className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider px-4 py-2 rounded-full border"
                style={{ 
                  backgroundColor: CHARCOAL.bgLight, 
                  color: CHARCOAL.deep,
                  borderColor: CHARCOAL.border 
                }}
              >
                <Shield className="h-4 w-4" />
                {t('securityPage.badge')}
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              {t('securityPage.title')}
            </h1>

            {/* Sub-text */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {t('securityPage.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* General Security Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={generalAnimation.ref}
            className={cn(
              "max-w-6xl mx-auto transition-all duration-700",
              generalAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Section Header */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Lock className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  {t('securityPage.standardSecurity.title')}
                </h2>
              </div>
              <p className="text-lg text-muted-foreground max-w-2xl">
                {t('securityPage.standardSecurity.description')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  {t('personas.student')}
                </span>
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-500/10 text-blue-600 border border-blue-500/20">
                  {t('personas.business')}
                </span>
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-orange-500/10 text-orange-600 border border-orange-500/20">
                  {t('personas.field')}
                </span>
              </div>
            </div>

            {/* Bento Grid - Charcoal icons */}
            <div className="grid md:grid-cols-2 gap-5">
              {generalFeatures.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="soft-card p-6 md:p-8 transition-all duration-300"
                    style={{ ["--hover-border" as string]: CHARCOAL.border }}
                  >
                    <div className="flex items-start gap-5">
                      <div 
                        className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: CHARCOAL.bgLight }}
                      >
                        <Icon className="h-7 w-7" style={{ color: CHARCOAL.deep }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-foreground mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Security Section - Uses persona primary (Helse) */}
      <section 
        className="py-16 relative z-10"
        style={{ 
          marginLeft: 'calc(-50vw + 50%)', 
          marginRight: 'calc(-50vw + 50%)', 
          width: '100vw' 
        }}
      >
        <div className="py-12 px-4 bg-gradient-to-b from-primary/5 to-background persona-helse">
          <div 
            ref={healthAnimation.ref}
            className={cn(
              "max-w-6xl mx-auto transition-all duration-700",
              healthAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Section Header */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                    {t('securityPage.healthSecurity.title')}
                  </h2>
                  <span className="text-sm font-medium text-primary">{t('securityPage.healthSecurity.tagline')}</span>
                </div>
              </div>
              <p className="text-lg text-muted-foreground max-w-3xl">
                {t('securityPage.healthSecurity.description')}
              </p>
              <div className="mt-3">
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20">
                  {t('personas.health')}
                </span>
              </div>
            </div>

            {/* Bento Grid - Helse persona colors */}
            <div className="grid md:grid-cols-2 gap-5">
              {healthFeatures.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="soft-card p-6 md:p-8 hover:border-primary/20 transition-all duration-300 relative overflow-hidden"
                  >
                    {/* Gold accent */}
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full" />
                    
                    <div className="flex items-start gap-5 relative">
                      <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
                        <Icon className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-foreground mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Azure AI callout */}
            <div className="mt-8 soft-card p-6 border-primary/20 bg-primary/5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-foreground font-medium mb-1">{t('securityPage.azureCallout.title')}</p>
                  <p className="text-muted-foreground text-sm">
                    {t('securityPage.azureCallout.description')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={tableAnimation.ref}
            className={cn(
              "max-w-4xl mx-auto transition-all duration-700",
              tableAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-4">
              {t('securityPage.comparison.title')}
            </h2>
            <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">
              {t('securityPage.comparison.title')}
            </p>

            {/* Table */}
            <div className="soft-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 md:p-6 font-semibold text-foreground bg-muted/30">
                        {t('securityPage.comparison.feature')}
                      </th>
                      <th className="text-left p-4 md:p-6 font-semibold text-foreground bg-muted/30">
                        <div className="flex items-center gap-2">
                          <Lock className="h-4 w-4 text-muted-foreground" />
                          <span>{t('securityPage.comparison.standard')}</span>
                        </div>
                      </th>
                      <th className="text-left p-4 md:p-6 font-semibold text-foreground persona-helse" style={{ backgroundColor: 'hsl(317 70% 45% / 0.1)' }}>
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-primary" />
                          <span className="text-primary">{t('securityPage.comparison.health')}</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.map((row, index) => (
                      <tr 
                        key={index} 
                        className={cn(
                          "border-b border-border/50 last:border-0",
                          index % 2 === 0 ? "bg-transparent" : "bg-muted/10"
                        )}
                      >
                        <td className="p-4 md:p-6 font-medium text-foreground">
                          {row.feature}
                        </td>
                        <td className="p-4 md:p-6 text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            <span>{row.standard}</span>
                          </div>
                        </td>
                        <td className="p-4 md:p-6 text-muted-foreground persona-helse" style={{ backgroundColor: 'hsl(317 70% 45% / 0.03)' }}>
                          <div className="flex items-center gap-2">
                            <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                            <span className="text-foreground font-medium">{row.health}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={complianceAnimation.ref}
            className={cn(
              "max-w-5xl mx-auto transition-all duration-700",
              complianceAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-10">
              {t('securityPage.compliance.title')}
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              {/* GDPR */}
              <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Globe className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-2">{t('securityPage.compliance.gdpr.title')}</h3>
                <p className="text-muted-foreground text-sm">
                  {t('securityPage.compliance.gdpr.description')}
                </p>
              </div>

              {/* Normen */}
              <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated persona-helse border-primary/20">
                <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center mx-auto mb-6">
                  <Scale className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-2">{t('securityPage.compliance.normen.title')}</h3>
                <p className="text-muted-foreground text-sm">
                  {t('securityPage.compliance.normen.description')}
                </p>
              </div>

              {/* ISO */}
              <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <BadgeCheck className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-2">{t('securityPage.compliance.iso27001.title')}</h3>
                <p className="text-muted-foreground text-sm">
                  {t('securityPage.compliance.iso27001.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section 
        className="py-16 relative z-10"
        style={{ 
          marginLeft: 'calc(-50vw + 50%)', 
          marginRight: 'calc(-50vw + 50%)', 
          width: '100vw' 
        }}
      >
        <div className="py-12 px-4 bg-muted/20">
          <div 
            ref={faqAnimation.ref}
            className={cn(
              "max-w-3xl mx-auto transition-all duration-700",
              faqAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <div className="flex items-center gap-3 justify-center mb-8">
              <HelpCircle className="h-6 w-6 text-muted-foreground" />
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                {t('securityPage.faq.title')}
              </h2>
            </div>

            <Accordion type="single" collapsible className="space-y-3">
              {Array.isArray(faqItems) && faqItems.map((item, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="soft-card px-6 border-none"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-5">
                    <span className="font-medium text-foreground pr-4">{item.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={ctaAnimation.ref}
            className={cn(
              "max-w-3xl mx-auto text-center transition-all duration-700",
              ctaAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ backgroundColor: CHARCOAL.bgLight }}
            >
              <Mail className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              {t('securityPage.cta.title')}
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              {t('securityPage.cta.description')}
            </p>
            <Button 
              asChild 
              size="lg" 
              className="rounded-full px-8"
              style={{ 
                backgroundColor: CHARCOAL.deep,
                color: 'white'
              }}
            >
              <Link to="/kontakt">
                {t('securityPage.cta.button')}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default Sikkerhet;