import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { LandingLayout } from "@/components/landing/LandingLayout";

// Charcoal color palette for neutral pages
const CHARCOAL = {
  deep: "hsl(220 15% 15%)",
  bgLight: "hsl(220 15% 15% / 0.05)",
  border: "hsl(220 15% 15% / 0.1)",
};

const StudentPrivacy = () => {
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
              "max-w-4xl mx-auto transition-all duration-700",
              heroAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Badge */}
            <div className="text-center mb-8">
              <span 
                className="inline-block text-sm font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full border"
                style={{ 
                  backgroundColor: CHARCOAL.bgLight, 
                  color: CHARCOAL.deep,
                  borderColor: CHARCOAL.border 
                }}
              >
                {t('privacyPage.badge')}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-foreground leading-tight mb-4 max-w-4xl mx-auto">
              {t('privacyPage.title')}
            </h1>

            {/* Last updated */}
            <p className="text-center text-muted-foreground mb-8">
              {t('privacyPage.lastUpdated')}
            </p>

            {/* Intro */}
            <p className="text-lg text-center text-muted-foreground max-w-3xl mx-auto">
              {t('privacyPage.intro')}
            </p>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={contentAnimation.ref}
            className={cn(
              "max-w-3xl mx-auto transition-all duration-700 delay-100",
              contentAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <div className="soft-card p-8 md:p-12 space-y-10">
              {/* Section 1: Who are we */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.whoAreWe.title')}
                </h2>
                <p className="text-muted-foreground mb-3">
                  {t('privacyPage.sections.whoAreWe.content')}
                </p>
                <p className="text-muted-foreground">
                  {t('privacyPage.sections.whoAreWe.contact')}: <br />
                  <strong className="text-foreground">{t('privacyPage.sections.whoAreWe.contactPerson')}</strong>
                </p>
              </div>

              {/* Section 2: What we collect */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.whatWeCollect.title')}
                </h2>
                <p className="text-muted-foreground mb-4">
                  {t('privacyPage.sections.whatWeCollect.intro')}
                </p>
                <ul className="space-y-2">
                  {(t('privacyPage.sections.whatWeCollect.items', { returnObjects: true }) as string[]).map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-foreground font-medium">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 3: How data is used and stored */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.howDataUsed.title')}
                </h2>
                <ul className="space-y-2 mb-4">
                  {(t('privacyPage.sections.howDataUsed.items', { returnObjects: true }) as string[]).map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-foreground font-medium">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div 
                  className="p-4 rounded-lg border"
                  style={{ backgroundColor: CHARCOAL.bgLight, borderColor: CHARCOAL.border }}
                >
                  <p className="text-foreground font-medium">
                    {t('privacyPage.sections.howDataUsed.important')}
                  </p>
                </div>
              </div>

              {/* Section 4: Retention */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.retention.title')}
                </h2>
                <ul className="space-y-2">
                  {(t('privacyPage.sections.retention.items', { returnObjects: true }) as string[]).map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-foreground font-medium">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 5: How we protect */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.howWeProtect.title')}
                </h2>
                <ul className="space-y-2">
                  {(t('privacyPage.sections.howWeProtect.items', { returnObjects: true }) as string[]).map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-foreground font-medium">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 6: Your rights */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.yourRights.title')}
                </h2>
                <p className="text-muted-foreground mb-4">
                  {t('privacyPage.sections.yourRights.intro')}
                </p>
                <ul className="space-y-2 mb-4">
                  {(t('privacyPage.sections.yourRights.items', { returnObjects: true }) as string[]).map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-foreground font-medium">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground">
                  {t('privacyPage.sections.yourRights.complaint')}
                </p>
              </div>

              {/* Section 7: Changes */}
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {t('privacyPage.sections.changes.title')}
                </h2>
                <p className="text-muted-foreground">
                  {t('privacyPage.sections.changes.content')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default StudentPrivacy;
