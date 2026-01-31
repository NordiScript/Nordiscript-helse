import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Users, MessageSquare, CheckCircle, FileText } from "lucide-react";

export const StudentValuePropSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation(0.1);

  const benefits = [
    {
      icon: MessageSquare,
      title: t('studentLanding.collaboration.card1.title'),
      description: t('studentLanding.collaboration.card1.description'),
    },
    {
      icon: Users,
      title: t('studentLanding.collaboration.card2.title'),
      description: t('studentLanding.collaboration.card2.description'),
    },
    {
      icon: CheckCircle,
      title: t('studentLanding.collaboration.card3.title'),
      description: t('studentLanding.collaboration.card3.description'),
    },
    {
      icon: FileText,
      title: t('studentLanding.valueProp.structuredNotes.title'),
      description: t('studentLanding.valueProp.structuredNotes.description'),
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
            {t('studentLanding.collaboration.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6">
            {t('studentLanding.collaboration.title')}
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {t('studentLanding.collaboration.description')}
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
              <h3 className="text-lg font-semibold text-foreground mb-2">{benefit.title}</h3>
              <p className="text-sm text-muted-foreground">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
