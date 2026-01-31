import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Sparkles, Play } from "lucide-react";
import { DualOutputPreview } from "./DualOutputPreview";
import { ScriptAnimation } from "../ScriptAnimation";

export const HealthcareHeroSection = () => {
  const { t } = useTranslation();

  return (
    <section className="relative pt-28 pb-14 overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            {t('healthcareLanding.hero.badge')}
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-8 leading-[1.1] animate-slide-up">
            {t('healthcareLanding.hero.title')}{" "}
            <ScriptAnimation text={t('healthcareLanding.hero.titleHighlight')} delay={0.5} />
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {t('healthcareLanding.hero.description')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/auth">
              <Button 
                size="lg" 
                className="glow-button text-lg px-8 py-6 gap-3"
              >
                {t('common.startFree')}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to={t('routes.healthcareDemo')}>
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-6 gap-3 border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5 rounded-full"
              >
                <Play className="h-5 w-5" />
                {t('common.seeDemo')}
              </Button>
            </Link>
          </div>
          
          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {t('hero.noCreditCard')}
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {t('hero.gdprCompliant')}
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {t('hero.norwegianSupport')}
            </div>
          </div>
        </div>
        
      </div>
      
      {/* Dual Output Preview Demo - Full width burgundy section */}
      <div className="relative mt-16">
        {/* Full edge-to-edge dark burgundy background */}
        <div className="absolute inset-0 bg-brand-burgundy" />
        
        <div className="container mx-auto px-4 relative z-10 py-16">
          <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <DualOutputPreview />
          </div>
        </div>
      </div>

      {/* Soft blend into next section */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
