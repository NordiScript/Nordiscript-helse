import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface Step {
  icon: LucideIcon;
  step: string;
  title: string;
  description: string;
}

interface BentoProcessSectionProps {
  badge: string;
  title: string;
  description?: string;
  steps: Step[];
}

export const BentoProcessSection = ({ badge, title, description, steps }: BentoProcessSectionProps) => {
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollAnimation(0.1);

  return (
    <section className="relative" id="how-it-works">
      {/* Full-width white container that includes header and steps */}
      <div className="w-full bg-white border-y border-primary/10 shadow-soft">
        <div className="container mx-auto px-4">
          <div 
            ref={sectionRef}
            className={cn(
              "scroll-animate pt-16 pb-6",
              sectionVisible && "visible"
            )}
          >
            {/* Header */}
            <div className="text-center mb-10">
              <span className="inline-block text-xs font-semibold text-primary uppercase tracking-wider mb-3 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                {badge}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {title}
              </h2>
              {description && (
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {description}
                </p>
              )}
            </div>
          </div>
          
          {/* Steps in a row */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-primary/10 pb-8">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <div 
                  key={index}
                  className="flex items-start gap-4 py-8 px-6"
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="flex-shrink-0">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                      <StepIcon className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-primary/50">{step.step}</span>
                    </div>
                    <h3 className="text-base font-bold text-foreground mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
