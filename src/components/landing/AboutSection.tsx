import { useTranslation } from "react-i18next";
import { MapPin, Users, Target } from "lucide-react";
import logo from "@/assets/NordiScript.svg";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

export const AboutSection = () => {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="py-20" id="about">
      <div className="container mx-auto px-4">
        <div 
          ref={ref}
          className={cn(
            "max-w-4xl mx-auto scroll-animate",
            isVisible && "visible"
          )}
        >
          <div className="text-center mb-14">
            <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
              {t('about.badge')}
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
              {t('about.title')}
            </h2>
          </div>
          
          <div className="soft-card p-10 md:p-14">
            <div className="flex items-center justify-center mb-10">
              <img src={logo} alt="NordiScript" className="h-12 w-auto" />
            </div>
            
            <p className="text-center text-muted-foreground text-xl leading-relaxed mb-12 max-w-2xl mx-auto">
              {t('about.description')}
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6 soft-card transition-all duration-300 hover:shadow-elevated hover:border-primary/20">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-foreground mb-2">{t('about.norwegianCompany')}</h3>
                <p className="text-muted-foreground">{t('about.basedInOslo')}</p>
              </div>
              
              <div className="text-center p-6 soft-card transition-all duration-300 hover:shadow-elevated hover:border-primary/20">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-foreground mb-2">{t('about.users')}</h3>
                <p className="text-muted-foreground">{t('about.andGrowing')}</p>
              </div>
              
              <div className="text-center p-6 soft-card transition-all duration-300 hover:shadow-elevated hover:border-primary/20">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-foreground mb-2">{t('about.focusOnQuality')}</h3>
                <p className="text-muted-foreground">{t('about.accuracy')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
