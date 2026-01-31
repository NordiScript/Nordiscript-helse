import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Zap, Target, Clock, TrendingUp } from "lucide-react";

export const BusinessValuePropSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation(0.1);

  const benefits = [
    {
      icon: Clock,
      titleKey: "saveTime",
      descKey: "saveTimeDesc",
    },
    {
      icon: Target,
      titleKey: "clearAction",
      descKey: "clearActionDesc",
    },
    {
      icon: TrendingUp,
      titleKey: "productivity",
      descKey: "productivityDesc",
    },
    {
      icon: Zap,
      titleKey: "instant",
      descKey: "instantDesc",
    },
  ];

  return (
    <section className="py-16" id="value-prop">
      <div className="container mx-auto px-4">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-3xl mx-auto mb-16 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
            {t('businessLanding.valueProp.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6">
            {t('businessLanding.valueProp.title')}{" "}
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              {t('businessLanding.valueProp.titleHighlight')}
            </span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {t('businessLanding.valueProp.description')}
          </p>
        </div>

        <div 
          ref={contentRef}
          className={cn(
            "grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto scroll-animate",
            contentVisible && "visible"
          )}
        >
          {benefits.map((benefit, i) => (
            <div 
              key={i}
              className="soft-card p-6 text-center group hover:shadow-elevated hover:border-primary/20 hover:-translate-y-1 transition-all duration-300"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                <benefit.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(`businessLanding.valueProp.benefits.${benefit.titleKey}`)}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(`businessLanding.valueProp.benefits.${benefit.descKey}`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
