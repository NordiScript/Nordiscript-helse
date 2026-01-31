import { Mail, MapPin, Phone, Lightbulb, Users, Heart, Sparkles, Rocket, Building2, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { LandingLayout } from "@/components/landing/LandingLayout";
import aboutHeroImage from "@/assets/about-hero.jpg";

// Charcoal color palette for neutral pages
const CHARCOAL = {
  deep: "hsl(220 15% 15%)",
  mid: "hsl(220 10% 25%)",
  muted: "hsl(220 10% 22%)",
  bgLight: "hsl(220 15% 15% / 0.05)",
  bgMedium: "hsl(220 15% 15% / 0.08)",
  border: "hsl(220 15% 15% / 0.1)",
};

const timelineIcons = [Sparkles, Rocket, Building2, Globe];

const OmOss = () => {
  const { t } = useTranslation();
  const heroAnimation = useScrollAnimation(0.1);
  const storyAnimation = useScrollAnimation(0.1);
  const journeyAnimation = useScrollAnimation(0.1);
  const contactAnimation = useScrollAnimation(0.1);

  const timelineEvents = t('aboutPage.timeline.events', { returnObjects: true }) as Array<{
    year: string;
    title: string;
    description: string;
  }>;

  return (
    <LandingLayout variant="neutral" hideFooterCTA>
      {/* Hero Section */}
      <section className="pt-28 pb-12 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={heroAnimation.ref}
            className={cn(
              "max-w-5xl mx-auto transition-all duration-700",
              heroAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            {/* Badge - Charcoal */}
            <div className="text-center mb-8">
              <span 
                className="inline-block text-sm font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full border"
                style={{ 
                  backgroundColor: CHARCOAL.bgLight, 
                  color: CHARCOAL.deep,
                  borderColor: CHARCOAL.border 
                }}
              >
                {t('aboutPage.badge')}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-foreground leading-tight mb-10 max-w-4xl mx-auto">
              {t('aboutPage.title')}
            </h1>

            {/* Hero Image */}
            <div className="relative rounded-3xl overflow-hidden shadow-elevated mb-8">
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10" />
              <img 
                src={aboutHeroImage} 
                alt={t('aboutPage.heroOverlay')} 
                className="w-full h-[300px] md:h-[400px] lg:h-[500px] object-cover"
              />
              {/* Decorative overlay elements */}
              <div className="absolute bottom-6 left-6 right-6 z-20">
                <div className="glass-card rounded-2xl px-6 py-4 inline-block">
                  <p className="text-sm md:text-base font-medium text-foreground">
                    {t('aboutPage.heroOverlay')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div 
            ref={storyAnimation.ref}
            className={cn(
              "max-w-4xl mx-auto transition-all duration-700 delay-100",
              storyAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <div className="soft-card p-8 md:p-12 lg:p-16 relative overflow-hidden">
              {/* Decorative line pattern - Charcoal */}
              <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 50 Q25 25 50 50 T100 50" stroke={CHARCOAL.deep} strokeWidth="2"/>
                  <path d="M0 70 Q25 45 50 70 T100 70" stroke={CHARCOAL.deep} strokeWidth="2"/>
                  <path d="M0 30 Q25 5 50 30 T100 30" stroke={CHARCOAL.deep} strokeWidth="2"/>
                </svg>
              </div>

              <div className="space-y-6 text-lg leading-relaxed text-muted-foreground relative">
                <p>{t('aboutPage.story.p1')}</p>
                <p>{t('aboutPage.story.p2')}</p>
                <p className="text-foreground font-medium">{t('aboutPage.story.p3')}</p>
                <p>{t('aboutPage.story.p4')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section - Charcoal colors */}
      <section className="py-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-12">
              {t('aboutPage.timeline.title')}
            </h2>

            <div className="relative">
              {/* Vertical line - Charcoal gradient */}
              <div 
                className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 md:-translate-x-1/2"
                style={{ background: `linear-gradient(to bottom, ${CHARCOAL.bgMedium}, ${CHARCOAL.mid}, ${CHARCOAL.bgMedium})` }}
              />

              <div className="space-y-8 md:space-y-12">
                {Array.isArray(timelineEvents) && timelineEvents.map((event, index) => {
                  const Icon = timelineIcons[index] || Sparkles;
                  const isEven = index % 2 === 0;
                  
                  return (
                    <div 
                      key={index}
                      className={cn(
                        "relative flex items-start gap-6 md:gap-0",
                        "md:flex-row",
                        isEven ? "md:flex-row" : "md:flex-row-reverse"
                      )}
                    >
                      {/* Timeline dot - Charcoal */}
                      <div 
                        className="absolute left-4 md:left-1/2 w-8 h-8 -translate-x-1/2 rounded-full flex items-center justify-center z-10"
                        style={{ 
                          backgroundColor: CHARCOAL.deep,
                          boxShadow: `0 0 20px ${CHARCOAL.bgMedium}`
                        }}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>

                      {/* Content card */}
                      <div className={cn(
                        "ml-12 md:ml-0 md:w-[calc(50%-2rem)]",
                        isEven ? "md:pr-8 md:text-right" : "md:pl-8 md:text-left"
                      )}>
                        <div className="soft-card p-6 transition-all duration-300 hover:shadow-elevated">
                          <span 
                            className="inline-block text-sm font-bold mb-2"
                            style={{ color: CHARCOAL.mid }}
                          >
                            {event.year}
                          </span>
                          <h3 className="font-semibold text-lg text-foreground mb-2">
                            {event.title}
                          </h3>
                          <p className="text-muted-foreground text-sm">
                            {event.description}
                          </p>
                        </div>
                      </div>

                      {/* Spacer for alternating layout */}
                      <div className="hidden md:block md:w-[calc(50%-2rem)]" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Journey / Values Section - Charcoal icons */}
      <section 
        className="py-16 relative z-10" 
        style={{ 
          marginLeft: 'calc(-50vw + 50%)', 
          marginRight: 'calc(-50vw + 50%)', 
          width: '100vw' 
        }}
      >
        <div className="py-12 px-4 bg-gradient-to-b from-muted/30 to-background">
          <div 
            ref={journeyAnimation.ref}
            className={cn(
              "max-w-5xl mx-auto transition-all duration-700",
              journeyAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-12">
              {t('aboutPage.values.title')}
            </h2>

            <div className="grid md:grid-cols-3 gap-6 md:gap-8">
              {/* Value 1: Innovation */}
              <div className="soft-card p-8 text-center group transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-colors"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Lightbulb className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-3">{t('aboutPage.values.innovation.title')}</h3>
                <p className="text-muted-foreground">
                  {t('aboutPage.values.innovation.description')}
                </p>
              </div>

              {/* Value 2: Simplicity */}
              <div className="soft-card p-8 text-center group transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-colors"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Users className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-3">{t('aboutPage.values.simplicity.title')}</h3>
                <p className="text-muted-foreground">
                  {t('aboutPage.values.simplicity.description')}
                </p>
              </div>

              {/* Value 3: Trust */}
              <div className="soft-card p-8 text-center group transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 transition-colors"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Heart className="h-8 w-8" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold text-xl text-foreground mb-3">{t('aboutPage.values.trust.title')}</h3>
                <p className="text-muted-foreground">
                  {t('aboutPage.values.trust.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section - Charcoal icons */}
      <section 
        className="py-16 relative z-10" 
        style={{ 
          marginLeft: 'calc(-50vw + 50%)', 
          marginRight: 'calc(-50vw + 50%)', 
          width: '100vw' 
        }}
      >
        <div className="py-12 px-4 bg-card">
          <div 
            ref={contactAnimation.ref}
            className={cn(
              "max-w-4xl mx-auto transition-all duration-700",
              contactAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-12">
              {t('aboutPage.contact.title')}
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="soft-card p-6 text-center transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Mail className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">{t('aboutPage.contact.email')}</h3>
                <a 
                  href={`mailto:${t('aboutPage.contact.emailAddress')}`}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t('aboutPage.contact.emailAddress')}
                </a>
              </div>
              
              <div className="soft-card p-6 text-center transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <Phone className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">{t('aboutPage.contact.phone')}</h3>
                <span className="text-sm text-muted-foreground">{t('aboutPage.contact.phoneNumber')}</span>
              </div>
              
              <div className="soft-card p-6 text-center transition-all duration-300 hover:shadow-elevated">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: CHARCOAL.bgLight }}
                >
                  <MapPin className="h-6 w-6" style={{ color: CHARCOAL.deep }} />
                </div>
                <h3 className="font-semibold mb-2 text-foreground">{t('aboutPage.contact.address')}</h3>
                <span className="text-sm text-muted-foreground">{t('aboutPage.contact.addressText')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  );
};

export default OmOss;