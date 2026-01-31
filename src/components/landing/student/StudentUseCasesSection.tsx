import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { BookOpen, Users, Mic, FileText, ArrowRight } from "lucide-react";

export const StudentUseCasesSection = () => {
  const { t } = useTranslation();
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollAnimation(0.1);

  const useCases = [
    {
      icon: BookOpen,
      title: t('studentLanding.useCases.lectures.title'),
      description: t('studentLanding.useCases.lectures.description'),
    },
    {
      icon: Users,
      title: t('studentLanding.useCases.groupWork.title'),
      description: t('studentLanding.useCases.groupWork.description'),
    },
    {
      icon: Mic,
      title: t('studentLanding.useCases.studyGroups.title'),
      description: t('studentLanding.useCases.studyGroups.description'),
    },
    {
      icon: FileText,
      title: t('studentLanding.useCases.examPrep.title'),
      description: t('studentLanding.useCases.examPrep.description'),
    },
  ];

  return (
    <section className="py-16" id="use-cases">
      <div className="container mx-auto px-4">
        <div 
          ref={sectionRef}
          className={cn(
            "scroll-animate",
            sectionVisible && "visible"
          )}
        >
          <div className="text-center mb-10">
            <span className="inline-block text-xs font-semibold text-primary uppercase tracking-wider mb-2 px-3 py-1 rounded-full bg-primary/10">
              {t('studentLanding.useCases.badge')}
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              {t('studentLanding.useCases.title')}
            </h2>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {useCases.map((useCase, i) => (
              <div 
                key={i}
                className="soft-card p-5 group hover:shadow-elevated hover:border-primary/20 hover:-translate-y-1 transition-all duration-300"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                  <useCase.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">{useCase.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{useCase.description}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-10">
            <Link to="/student/dashboard">
              <button className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all">
                {t('common.startFree')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
