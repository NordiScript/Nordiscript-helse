import { Shield, Lock, Server, FileCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

const featureKeys = ['gdpr', 'encryption', 'norwegianServers', 'autoDelete'];
const featureIcons = [Shield, Lock, Server, FileCheck];

export const SecuritySection = () => {
  const { t } = useTranslation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation();

  const features = featureKeys.map((key, index) => ({
    icon: featureIcons[index],
    title: t(`securitySection.features.${key}.title`),
    description: t(`securitySection.features.${key}.description`),
  }));

  return (
    <section className="py-20" id="security">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div
            ref={contentRef}
            className={cn(
              "scroll-animate-left max-w-3xl mx-auto",
              contentVisible && "visible"
            )}
          >
            <div className="text-center mb-10">
              <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
                {t('securitySection.badge')}
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
                {t('securitySection.title')}
              </h2>
              <p className="text-muted-foreground text-xl leading-relaxed">
                {t('securitySection.description')}
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {features.map((feature, i) => (
                <div 
                  key={i} 
                  className="soft-card flex items-start gap-5 p-5 transition-all duration-300 hover:shadow-elevated hover:border-primary/20"
                  style={{ transitionDelay: `${i * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1.5">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Liquid transition to next section (keeps bubbles visible) */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
