import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { FileText, MessagesSquare, Eye, Sparkles } from "lucide-react";

export const HealthcareValueSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: featuresRef, isVisible: featuresVisible } = useScrollAnimation(0.05);

  const features = [
    { icon: FileText, key: "twoDocuments" },
    { icon: MessagesSquare, key: "noForgotten" },
    { icon: Eye, key: "withHeart" },
  ];

  return (
    <section className="py-20 relative overflow-hidden" id="value">
      {/* Full-width background accent */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5" />
      
      {/* Decorative elements */}
      <div className="absolute top-1/2 left-10 w-32 h-32 rounded-full bg-primary/5 blur-3xl -translate-y-1/2" />
      <div className="absolute top-1/2 right-10 w-40 h-40 rounded-full bg-primary/5 blur-3xl -translate-y-1/2" />
      
      <div className="container mx-auto px-4 relative z-10">
        {/* Section header with decorative icon */}
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-4xl mx-auto scroll-animate",
            titleVisible && "visible"
          )}
        >
          {/* Decorative icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6">
            {t('healthcareLanding.value.title')}{" "}
          </h2>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
            {t('healthcareLanding.value.description')}
          </p>
        </div>

        {/* Feature highlights - integrated in the full-width section */}
        <div 
          ref={featuresRef}
          className={cn(
            "grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto scroll-animate",
            featuresVisible && "visible"
          )}
        >
          {features.map((feature, i) => (
            <div 
              key={feature.key}
              className="text-center p-6 rounded-2xl bg-background/60 backdrop-blur-sm border border-primary/10 hover:border-primary/20 hover:bg-background/80 transition-all duration-300"
              style={{ transitionDelay: `${i * 75}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(`healthcareLanding.value.features.${feature.key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(`healthcareLanding.value.features.${feature.key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
