import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Mic, FileText, Globe, Archive, Shield, Clock, Printer, Send, Sparkles, Search, X } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";

const FAQ = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const [searchQuery, setSearchQuery] = useState("");
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
          {t('faq.title')}
        </h1>
        <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
          {t('faq.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  // Get FAQ sections from translations
  const FAQ_SECTIONS = useMemo(() => [
    {
      title: t('faq.sections.recording.title'),
      icon: Mic,
      questions: t('faq.sections.recording.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.journal.title'),
      icon: FileText,
      questions: t('faq.sections.journal.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.referral.title'),
      icon: Send,
      questions: t('faq.sections.referral.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.language.title'),
      icon: Globe,
      questions: t('faq.sections.language.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.archive.title'),
      icon: Archive,
      questions: t('faq.sections.archive.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.printing.title'),
      icon: Printer,
      questions: t('faq.sections.printing.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.security.title'),
      icon: Shield,
      questions: t('faq.sections.security.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.ai.title'),
      icon: Sparkles,
      questions: t('faq.sections.ai.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
    {
      title: t('faq.sections.workflow.title'),
      icon: Clock,
      questions: t('faq.sections.workflow.questions', { returnObjects: true }) as { q: string; a: string }[],
    },
  ], [t]);

  // Filter sections and questions based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) {
      return FAQ_SECTIONS;
    }

    const query = searchQuery.toLowerCase();
    
    return FAQ_SECTIONS.map((section) => ({
      ...section,
      questions: section.questions.filter(
        (item) =>
          item.q.toLowerCase().includes(query) ||
          item.a.toLowerCase().includes(query)
      ),
    })).filter((section) => section.questions.length > 0);
  }, [searchQuery, FAQ_SECTIONS]);

  const totalResults = filteredSections.reduce(
    (acc, section) => acc + section.questions.length,
    0
  );

  const hasSearch = searchQuery.trim().length > 0;

  const scrollToSection = (title: string) => {
    const element = document.getElementById(title);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">

      {/* Quick Navigation Buttons */}
      <div className="flex flex-wrap gap-2">
        {FAQ_SECTIONS.map((section) => (
          <button
            key={section.title}
            onClick={() => scrollToSection(section.title)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-muted/50 hover:bg-primary/10 hover:text-primary border border-border/30 transition-all duration-200 text-sm font-medium text-muted-foreground hover:border-primary/30"
          >
            <section.icon className="h-4 w-4" />
            <span>{section.title}</span>
          </button>
        ))}
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={t('faq.searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10 h-11 rounded-md bg-card/80 border-border/50"
        />
        {hasSearch && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            onClick={() => setSearchQuery("")}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Search results info */}
      {hasSearch && (
        <p className="text-sm text-muted-foreground">
          {totalResults === 0 ? (
            <>{t('faq.noResultsFor')} «{searchQuery}»</>
          ) : (
            <>
              {t('faq.showingResults', { 
                count: totalResults, 
                resultWord: totalResults === 1 ? t('faq.result') : t('faq.results') 
              })} «{searchQuery}»
            </>
          )}
        </p>
      )}

      {/* No results message */}
      {hasSearch && totalResults === 0 && (
        <Card className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
          <CardContent className="py-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              {t('faq.tryDifferent')}{" "}
              <button
                onClick={() => setSearchQuery("")}
                className="text-primary hover:underline"
              >
                {t('faq.showAllQuestions')}
              </button>
            </p>
          </CardContent>
        </Card>
      )}

      {/* FAQ sections */}
      <div className="space-y-6">
        {filteredSections.map((section) => (
          <div id={section.title} className="scroll-mt-24" key={section.title}>
          <Card className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                  <section.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle>{section.title}</CardTitle>
                  <CardDescription>{section.questions.length} {t('faq.questions')}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Accordion type="single" collapsible className="w-full" defaultValue={hasSearch ? "item-0" : undefined}>
                {section.questions.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
                    <AccordionTrigger className="text-left hover:no-underline py-4">
                      <span className="text-foreground font-medium pr-4">{item.q}</span>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
