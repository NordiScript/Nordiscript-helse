import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

export const HealthcareFAQSection = () => {
  const { t } = useTranslation();
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation();

  const faqKeys = [
    "ceMarking",
    "gdprHandling",
    "epjIntegration",
    "normenCompliance",
    "contentResponsibility",
    "patientSummary",
    "transcriptionAccuracy",
    "audioRecording",
  ];

  return (
    <section className="py-24 mt-16 relative overflow-hidden" id="faq">
      {/* Full-width glass morphism background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/15 to-primary/10 backdrop-blur-sm" />
      
      {/* Decorative blur elements */}
      <div className="absolute top-1/3 left-10 w-40 h-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-1/3 right-10 w-48 h-48 rounded-full bg-primary/10 blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div
            ref={headerRef}
            className={cn(
              "text-center mb-12 scroll-animate-left",
              headerVisible && "visible"
            )}
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
              <HelpCircle className="w-4 h-4" />
              {t('healthcareLanding.faq.badge')}
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-6">
              {t('healthcareLanding.faq.title')}{" "}
              <span className="text-primary">{t('healthcareLanding.faq.titleHighlight')}</span>
            </h2>
            <p className="text-muted-foreground text-xl leading-relaxed max-w-2xl mx-auto">
              {t('healthcareLanding.faq.description')}
            </p>
          </div>

          {/* FAQ Accordion */}
          <div
            ref={contentRef}
            className={cn(
              "scroll-animate-left",
              contentVisible && "visible"
            )}
          >
            <Accordion type="single" collapsible className="space-y-3">
              {faqKeys.map((key, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-white border border-primary/10 rounded-xl px-6 data-[state=open]:border-primary/20 transition-colors"
                >
                  <AccordionTrigger className="text-left text-foreground font-medium py-5 hover:no-underline hover:text-primary transition-colors">
                    {t(`healthcareLanding.faq.items.${key}.question`)}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-5 whitespace-pre-line">
                    {t(`healthcareLanding.faq.items.${key}.answer`)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
};
