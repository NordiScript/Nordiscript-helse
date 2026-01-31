import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Quote } from "lucide-react";

export const StudentCalloutSection = () => {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5" />
      
      <div 
        ref={ref}
        className={cn(
          "container mx-auto px-4 relative z-10 scroll-animate",
          isVisible && "visible"
        )}
      >
        <div className="max-w-4xl mx-auto text-center">
          {/* Decorative quote marks */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Quote className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <blockquote className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-8">
            {t('studentLanding.callout.text').split(',')[0]},{" "}
            <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              {t('studentLanding.callout.text').split(',').slice(1).join(',')}
            </span>
          </blockquote>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('studentLanding.callout.description')}
          </p>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-1/2 left-10 w-32 h-32 rounded-full bg-primary/5 blur-3xl -translate-y-1/2" />
      <div className="absolute top-1/2 right-10 w-40 h-40 rounded-full bg-primary/5 blur-3xl -translate-y-1/2" />
    </section>
  );
};
