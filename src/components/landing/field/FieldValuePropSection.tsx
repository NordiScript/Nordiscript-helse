import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

export const FieldValuePropSection = () => {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div 
          ref={ref}
          className={cn(
            "max-w-4xl mx-auto scroll-animate",
            isVisible && "visible"
          )}
        >
          <div className="soft-card p-12 md:p-16 text-center bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border-primary/20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              {t('fieldLanding.valueProp.title')}{" "}
              <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                {t('fieldLanding.valueProp.titleHighlight')}
              </span>
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
};
