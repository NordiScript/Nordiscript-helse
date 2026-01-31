import { useTranslation } from "react-i18next";
import { ShieldCheck, Cookie, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { LandingLayout } from "@/components/landing/LandingLayout";

// Charcoal color palette for neutral pages
const CHARCOAL = {
  deep: "hsl(220 15% 15%)",
  bgLight: "hsl(220 15% 15% / 0.05)",
  border: "hsl(220 15% 15% / 0.1)",
};

const Cookies = () => {
  const { t } = useTranslation();
  const heroAnimation = useScrollAnimation(0.1);
  const contentAnimation = useScrollAnimation(0.1);

  return (
    <LandingLayout variant="neutral" hideFooterCTA>
      {/* Hero Section */}
      <section className="pt-28 pb-12 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={heroAnimation.ref}
            className={cn(
              "max-w-3xl mx-auto text-center transition-all duration-700",
              heroAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Badge */}
            <div className="mb-8">
              <span 
                className="inline-block text-sm font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full border"
                style={{ 
                  backgroundColor: CHARCOAL.bgLight, 
                  color: CHARCOAL.deep,
                  borderColor: CHARCOAL.border 
                }}
              >
                {t('cookiesPage.badge')}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6">
              {t('cookiesPage.title')}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('cookiesPage.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={contentAnimation.ref}
            className={cn(
              "max-w-3xl mx-auto transition-all duration-700 delay-100",
              contentAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Main Card */}
            <div className="soft-card p-8 md:p-12 text-center mb-8">
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ backgroundColor: CHARCOAL.bgLight }}
              >
                <Cookie className="h-10 w-10" style={{ color: CHARCOAL.deep }} />
              </div>
              
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {t('cookiesPage.noCookiesTitle')}
              </h2>
              
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {t('cookiesPage.noCookiesDescription')}
              </p>

              {/* Benefits */}
              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <div className="soft-card p-6 text-left">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: CHARCOAL.bgLight }}
                  >
                    <ShieldCheck className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {t('cookiesPage.benefits.privacy.title')}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t('cookiesPage.benefits.privacy.description')}
                  </p>
                </div>

                <div className="soft-card p-6 text-left">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: CHARCOAL.bgLight }}
                  >
                    <Heart className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {t('cookiesPage.benefits.respect.title')}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t('cookiesPage.benefits.respect.description')}
                  </p>
                </div>
              </div>
            </div>

            {/* Technical Note */}
            <div className="soft-card p-6 text-center">
              <p className="text-muted-foreground text-sm">
                {t('cookiesPage.technicalNote')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default Cookies;
