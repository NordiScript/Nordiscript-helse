import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { Users, MessageSquare, CheckCircle, Sparkles } from "lucide-react";

export const CollaborationSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation(0.1);

  return (
    <section className="py-20 relative" id="collaboration">
      <div className="container mx-auto px-4 relative z-10">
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
          <p className="text-muted-foreground text-xl leading-relaxed">
            {t('studentLanding.collaboration.description')}
          </p>
        </div>

        <div 
          ref={contentRef}
          className={cn(
            "grid md:grid-cols-3 gap-8 max-w-5xl mx-auto scroll-animate",
            contentVisible && "visible"
          )}
        >
          {/* Card 1 - Discussion */}
          <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated hover:-translate-y-1">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              {t('studentLanding.collaboration.card1.title')}
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {t('studentLanding.collaboration.card1.description')}
            </p>
          </div>

          {/* Card 2 - Team */}
          <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated hover:-translate-y-1">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              {t('studentLanding.collaboration.card2.title')}
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {t('studentLanding.collaboration.card2.description')}
            </p>
          </div>

          {/* Card 3 - Result */}
          <div className="soft-card p-8 text-center transition-all duration-300 hover:shadow-elevated hover:-translate-y-1">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-3">
              {t('studentLanding.collaboration.card3.title')}
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {t('studentLanding.collaboration.card3.description')}
            </p>
          </div>
        </div>

        {/* Callout quote */}
        <div className={cn(
          "mt-16 max-w-3xl mx-auto scroll-animate",
          contentVisible && "visible"
        )}>
          <div className="soft-card p-8 md:p-10 text-center bg-primary/5 border-primary/20">
            <Sparkles className="h-8 w-8 text-primary mx-auto mb-4" />
            <blockquote className="text-2xl md:text-3xl font-semibold text-foreground leading-relaxed">
              {t('common.quoteStart')}{t('studentLanding.callout.text')}{t('common.quoteEnd')}
            </blockquote>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
