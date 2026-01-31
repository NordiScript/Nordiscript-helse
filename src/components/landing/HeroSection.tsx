import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, CheckCircle2, Sparkles } from "lucide-react";
import { TranscriptionDemo } from "./TranscriptionDemo";
import { usePersona } from "@/contexts/PersonaContext";
import { ScriptAnimation } from "./ScriptAnimation";

export const HeroSection = () => {
  const { t } = useTranslation();
  const { persona } = usePersona();
  
  // Use persona-specific translations if available
  const getTranslation = (key: string) => {
    if (persona === "student") {
      const studentKey = `studentLanding.hero.${key}`;
      const translation = t(studentKey, { defaultValue: "" });
      if (translation && translation !== studentKey) return translation;
    }
    return t(`hero.${key}`);
  };
  return (
    <section className="relative pt-28 pb-20 overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-16">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            {getTranslation('badge')}
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-8 leading-[1.1] animate-slide-up">
            {getTranslation('title')}{" "}
            <ScriptAnimation text={getTranslation('titleHighlight')} delay={0.5} />
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {getTranslation('description')}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/dashboard">
              <Button 
                size="lg" 
                className="glow-button text-lg px-8 py-6 gap-3"
              >
                {t('common.startFree')}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-6 gap-3 border-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5 rounded-full"
            >
              <Play className="h-5 w-5" />
              {t('common.seeDemo')}
            </Button>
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
        
        {/* Product Demo */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <TranscriptionDemo />
        </div>
      </div>

      {/* Soft blend into next section (keeps bubbles visible) */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
