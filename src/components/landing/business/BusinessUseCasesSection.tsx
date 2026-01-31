import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Users, Briefcase, Video, MessageCircle, Calendar, Presentation, Home, Handshake } from "lucide-react";

export const BusinessUseCasesSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

  const useCases = [
    { icon: Users, key: "statusMeetings" },
    { icon: Briefcase, key: "boardMeetings" },
    { icon: Video, key: "videoMeetings" },
    { icon: MessageCircle, key: "clientMeetings" },
    { icon: Calendar, key: "projectMeetings" },
    { icon: Presentation, key: "workshops" },
    { icon: Home, key: "propertyViewings" },
    { icon: Handshake, key: "brokerMeetings" },
  ];

  return (
    <section className="py-24" id="use-cases">
      <div className="container mx-auto px-4">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-2xl mx-auto mb-16 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
            {t('businessLanding.useCases.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
            {t('businessLanding.useCases.title')}
          </h2>
          <p className="text-muted-foreground text-xl">
            {t('businessLanding.useCases.description')}
          </p>
        </div>
        
        <div 
          ref={gridRef}
          className={cn(
            "grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
        >
          {useCases.map((useCase, i) => (
            <div 
              key={i}
              className="soft-card p-6 group hover:shadow-elevated hover:border-primary/20 hover:-translate-y-1 transition-all duration-300"
              style={{ transitionDelay: `${i * 75}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                <useCase.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(`businessLanding.useCases.items.${useCase.key}.title`)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t(`businessLanding.useCases.items.${useCase.key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
