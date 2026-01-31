import { useTranslation } from "react-i18next";
import { 
  Wrench, 
  HardHat, 
  Home, 
  Zap,
  Truck,
  Hammer
} from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

export const FieldUseCasesSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

  const useCases = [
    { id: "plumbers", icon: Wrench, titleKey: "plumbers", descKey: "plumbersDesc" },
    { id: "construction", icon: HardHat, titleKey: "construction", descKey: "constructionDesc" },
    { id: "realEstate", icon: Home, titleKey: "realEstate", descKey: "realEstateDesc" },
    { id: "electricians", icon: Zap, titleKey: "electricians", descKey: "electriciansDesc" },
    { id: "serviceWorkers", icon: Truck, titleKey: "serviceWorkers", descKey: "serviceWorkersDesc" },
    { id: "craftsmen", icon: Hammer, titleKey: "craftsmen", descKey: "craftsmenDesc" },
  ];

  return (
    <section className="py-20 relative" id="use-cases">
      <div className="container mx-auto px-4 relative z-10">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-2xl mx-auto mb-20 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
            {t('fieldLanding.useCases.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
            {t('fieldLanding.useCases.title')}
          </h2>
          <p className="text-muted-foreground text-xl">
            {t('fieldLanding.useCases.description')}
          </p>
        </div>
        
        <div 
          ref={gridRef}
          className={cn(
            "grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
        >
          {useCases.map((useCase, i) => (
            <div 
              key={useCase.id}
              className="group soft-card p-6 md:p-8 text-center transition-all duration-300 hover:shadow-elevated hover:border-primary/25 hover:-translate-y-2"
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                <useCase.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">
                {t(`fieldLanding.useCases.items.${useCase.titleKey}`)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(`fieldLanding.useCases.items.${useCase.descKey}`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
