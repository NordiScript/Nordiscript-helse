import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { 
  Stethoscope, 
  Brain, 
  Activity, 
  Dumbbell,
  Cat,
  HeartPulse,
  Baby,
  Bone
} from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

export const HealthcareUseCasesSection = () => {
  const { t } = useTranslation();
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation(0.05);

  // Organic blob border-radius variations for each card
  const blobShapes = [
    { normal: "60% 40% 30% 70% / 60% 30% 70% 40%", hover: "40% 60% 70% 30% / 30% 70% 40% 60%" },
    { normal: "70% 30% 50% 50% / 50% 50% 30% 70%", hover: "50% 50% 30% 70% / 70% 30% 50% 50%" },
    { normal: "40% 60% 60% 40% / 70% 30% 60% 40%", hover: "60% 40% 40% 60% / 30% 70% 40% 60%" },
    { normal: "55% 45% 35% 65% / 45% 55% 65% 35%", hover: "45% 55% 65% 35% / 55% 45% 35% 65%" },
    { normal: "65% 35% 45% 55% / 55% 45% 55% 45%", hover: "35% 65% 55% 45% / 45% 55% 45% 55%" },
    { normal: "50% 50% 40% 60% / 60% 40% 50% 50%", hover: "50% 50% 60% 40% / 40% 60% 50% 50%" },
    { normal: "45% 55% 55% 45% / 65% 35% 45% 55%", hover: "55% 45% 45% 55% / 35% 65% 55% 45%" },
    { normal: "58% 42% 48% 52% / 52% 48% 58% 42%", hover: "42% 58% 52% 48% / 48% 52% 42% 58%" },
  ];

  // Subtle unique color accents for each card (very faint gradient glows)
  const colorAccents = [
    "from-white/10 via-rose-200/5 to-white/10",
    "from-white/10 via-cyan-200/5 to-white/10",
    "from-white/10 via-violet-200/5 to-white/10",
    "from-white/10 via-emerald-200/5 to-white/10",
    "from-white/10 via-amber-200/5 to-white/10",
    "from-white/10 via-sky-200/5 to-white/10",
    "from-white/10 via-fuchsia-200/5 to-white/10",
    "from-white/10 via-teal-200/5 to-white/10",
  ];

  // Different floating animation delays and durations
  const floatAnimations = [
    { delay: "0s", duration: "6s" },
    { delay: "0.5s", duration: "7s" },
    { delay: "1s", duration: "5.5s" },
    { delay: "1.5s", duration: "6.5s" },
    { delay: "0.3s", duration: "7.5s" },
    { delay: "0.8s", duration: "5s" },
    { delay: "1.2s", duration: "6.8s" },
    { delay: "0.6s", duration: "5.8s" },
  ];

  const useCases = [
    { id: "generalPractitioners", icon: Stethoscope, key: "generalPractitioners" },
    { id: "psychologists", icon: Brain, key: "psychologists" },
    { id: "chiropractors", icon: Bone, key: "chiropractors" },
    { id: "physiotherapists", icon: Dumbbell, key: "physiotherapists" },
    { id: "pediatricians", icon: Baby, key: "pediatricians" },
    { id: "veterinarians", icon: Cat, key: "veterinarians" },
    { id: "dentists", icon: HeartPulse, key: "dentists" },
    { id: "specialists", icon: Activity, key: "specialists" },
  ];

  return (
    <section className="py-24 mt-16 relative" id="use-cases">
      {/* Full edge-to-edge dark burgundy background */}
      <div className="absolute inset-0 bg-brand-burgundy" />
      
      {/* Floating animation keyframes */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
      
      <div className="container mx-auto px-4 relative z-10">
        <div 
          ref={titleRef}
          className={cn(
            "text-center max-w-2xl mx-auto mb-16 scroll-animate",
            titleVisible && "visible"
          )}
        >
          <span className="inline-block text-sm font-semibold text-white/90 uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-white/10 border border-white/20">
            {t('healthcareLanding.useCases.badge')}
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-5">
            {t('healthcareLanding.useCases.title')}
          </h2>
          <p className="text-white/80 text-xl">
            {t('healthcareLanding.useCases.description')}
          </p>
        </div>
        
        <div 
          ref={gridRef}
          className={cn(
            "grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-7 max-w-5xl mx-auto scroll-animate",
            gridVisible && "visible"
          )}
        >
          {useCases.map((useCase, i) => {
            const shape = blobShapes[i % blobShapes.length];
            const accent = colorAccents[i % colorAccents.length];
            const floatAnim = floatAnimations[i % floatAnimations.length];
            
            return (
              <Link 
                to="/helse/demo"
                key={useCase.id}
                className={cn(
                  "group relative p-8 text-center flex flex-col items-center justify-center min-h-[200px]",
                  "backdrop-blur-md border border-white/20",
                  "shadow-[0_8px_32px_-8px_rgba(0,0,0,0.2),inset_0_1px_0_0_rgba(255,255,255,0.1)]",
                  "transition-all duration-500 ease-out cursor-pointer",
                  "hover:scale-[1.02] hover:shadow-[0_12px_40px_-8px_rgba(0,0,0,0.25),inset_0_1px_0_0_rgba(255,255,255,0.2)]",
                  "hover:backdrop-blur-sm hover:bg-white/20",
                  `bg-gradient-to-br ${accent}`
                )}
                style={{ 
                  borderRadius: shape.normal,
                  transitionDelay: `${i * 50}ms`,
                  animation: `float ${floatAnim.duration} ease-in-out infinite`,
                  animationDelay: floatAnim.delay,
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderRadius = shape.hover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderRadius = shape.normal;
                }}
              >
                {/* Icon container with glow effect on hover */}
                <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:bg-white/25 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                  <useCase.icon className="h-7 w-7 text-white transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                </div>
                
                {/* Title - high contrast white */}
                <h3 className="font-semibold text-base text-white mb-2">
                  {t(`healthcareLanding.useCases.items.${useCase.key}.title`)}
                </h3>
                
                {/* Description - slightly translucent for hierarchy */}
                <p className="text-sm text-white/75 leading-relaxed">
                  {t(`healthcareLanding.useCases.items.${useCase.key}.description`)}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};