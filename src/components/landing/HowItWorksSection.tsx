import { useTranslation } from "react-i18next";
import { Mic, FileText, Sparkles, Share2, Users, CheckCircle, GraduationCap } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";
import { usePersona } from "@/contexts/PersonaContext";
import { RecordingWaveform } from "./RecordingWaveform";

const defaultStepIcons = [Mic, FileText, Sparkles, Share2];
const studentStepIcons = [Users, FileText, CheckCircle, GraduationCap];
const stepKeys = ['record', 'transcribe', 'summarize', 'share'];

export const HowItWorksSection = () => {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

  const isStudent = persona === "student";
  const stepIcons = isStudent ? studentStepIcons : defaultStepIcons;

  // Use persona-specific translations if available
  const getTranslation = (key: string) => {
    if (isStudent) {
      const studentKey = `studentLanding.howItWorks.${key}`;
      const translation = t(studentKey, { defaultValue: "" });
      if (translation && translation !== studentKey) return translation;
    }
    return t(`howItWorks.${key}`);
  };

  const steps = stepKeys.map((key, index) => ({
    Icon: stepIcons[index],
    title: isStudent ? t(`studentLanding.howItWorks.steps.${key}.title`, { defaultValue: t(`howItWorks.steps.${key}.title`) }) : t(`howItWorks.steps.${key}.title`),
    description: isStudent ? t(`studentLanding.howItWorks.steps.${key}.description`, { defaultValue: t(`howItWorks.steps.${key}.description`) }) : t(`howItWorks.steps.${key}.description`),
    step: String(index + 1).padStart(2, '0'),
  }));

  const Step1Icon = steps[0]?.Icon;

  return (
    <section className="py-20" id="how-it-works">
      <div className="container mx-auto px-4">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-2xl mx-auto mb-16 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
            {getTranslation('badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mt-3 mb-5">
            {getTranslation('title')}
          </h2>
          <p className="text-muted-foreground text-xl">
            {getTranslation('subtitle')}
          </p>
        </div>
        
        {/* Bento Grid Layout */}
        <div 
          ref={gridRef}
          className={cn(
            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
        >
          {/* Step 1 - Large tile spanning 2 columns */}
          <div 
            className="lg:col-span-2 bento-card p-8 relative overflow-hidden group"
            style={{ transitionDelay: '0ms' }}
          >
            <div className="relative z-10">
              <span className="text-6xl font-bold text-primary/8 absolute top-4 right-4">
                {steps[0]?.step}
              </span>
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                {Step1Icon && <Step1Icon className="h-7 w-7 text-primary" />}
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">
                {steps[0]?.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {steps[0]?.description}
              </p>
            </div>
            
            {/* Waveform visualization */}
            <div className="absolute bottom-4 right-4 opacity-40 group-hover:opacity-60 transition-opacity">
              <RecordingWaveform barCount={20} />
            </div>
          </div>
          
          {/* Steps 2-4 */}
          {steps.slice(1).map((step, i) => {
            const StepIcon = step.Icon;
            return (
              <div 
                key={i + 1} 
                className="bento-card p-6 relative group"
                style={{ transitionDelay: `${(i + 1) * 100}ms` }}
              >
                <span className="text-5xl font-bold text-primary/8 absolute top-4 right-4">
                  {step.step}
                </span>
                
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/15 group-hover:shadow-glow transition-all duration-300">
                  {StepIcon && <StepIcon className="h-6 w-6 text-primary" />}
                </div>
                
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
        
        {/* Visual waveform tile */}
        <div 
          className={cn(
            "mt-4 max-w-6xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
          style={{ transitionDelay: '400ms' }}
        >
          <div className="bento-card p-6 flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 min-h-[100px]">
            <RecordingWaveform barCount={80} className="opacity-30" />
          </div>
        </div>
      </div>

      {/* Liquid transition to next section (keeps bubbles visible) */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-px h-32 bg-gradient-to-b from-transparent via-background/25 to-transparent" />
    </section>
  );
};
