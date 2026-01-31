import { useTranslation } from "react-i18next";
import { 
  Stethoscope, 
  Wrench, 
  GraduationCap, 
  HardHat, 
  Home, 
  Activity, 
  Dumbbell,
  Brain,
  Cat
} from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const useCaseIcons = [
  { id: "leger", icon: Stethoscope, key: "doctors" },
  { id: "rorleggere", icon: Wrench, key: "plumbers" },
  { id: "studenter", icon: GraduationCap, key: "students" },
  { id: "bygningsarbeidere", icon: HardHat, key: "constructionWorkers" },
  { id: "eiendomsmeglere", icon: Home, key: "realEstateAgents" },
  { id: "kiropraktorer", icon: Activity, key: "chiropractors" },
  { id: "fysioterapeuter", icon: Dumbbell, key: "physiotherapists" },
  { id: "psykologer", icon: Brain, key: "psychologists" },
  { id: "veterinaerer", icon: Cat, key: "veterinarians" },
];

export const UseCasesSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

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
            {t('useCases.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
            {t('useCases.title')}
          </h2>
          <p className="text-muted-foreground text-xl">
            {t('useCases.subtitle')}
          </p>
        </div>
        
        <div 
          ref={gridRef}
          className={cn(
            "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5 md:gap-6 max-w-5xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
        >
          {useCaseIcons.map((useCase, i) => (
            <div 
              key={useCase.id}
              className="group soft-card p-6 md:p-8 text-center transition-all duration-300 hover:shadow-elevated hover:border-primary/25 hover:-translate-y-2"
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                <useCase.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">
                {t(`useCases.${useCase.key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(`useCases.${useCase.key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
