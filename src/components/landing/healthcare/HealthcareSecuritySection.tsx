import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Shield, Lock, Server, FileCheck, Mic, CloudCog, Trash2, CheckCircle, ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { cn } from "@/lib/utils";

export const HealthcareSecuritySection = () => {
  const { t } = useTranslation();
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: contentRef, isVisible: contentVisible } = useScrollAnimation(0.05);

  const dataFlowSteps = [
    { icon: Mic, labelKey: "microphone", sublabelKey: "audioIn", glowColor: "rgba(162, 19, 113, 0.4)" },
    { icon: Lock, labelKey: "encryption", sublabelKey: "aes256", glowColor: "rgba(16, 185, 129, 0.4)" },
    { icon: Server, labelKey: "azureIreland", sublabelKey: "secureProcessing", glowColor: "rgba(59, 130, 246, 0.4)" },
    { icon: FileCheck, labelKey: "yourJournal", sublabelKey: "fullControl", glowColor: "rgba(162, 19, 113, 0.4)" },
    { icon: Trash2, labelKey: "autoDelete", sublabelKey: "afterProcessing", glowColor: "rgba(245, 158, 11, 0.4)" },
  ];

  const certifications = [
    { labelKey: "gdprCompliant", icon: Shield },
    { labelKey: "normenApproved", icon: CheckCircle },
    { labelKey: "azureSecure", icon: CloudCog },
    { labelKey: "e2eEncryption", icon: Lock },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="security">
      {/* Pulse animation for data flow */}
      <style>{`
        @keyframes pulse-travel {
          0% { left: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { left: 100%; opacity: 0; }
        }
      `}</style>

      {/* Full-width off-white section with header and data flow */}
      <div
        ref={contentRef}
        className={cn(
          "scroll-animate-left",
          contentVisible && "visible"
        )}
      >
        <div className="bg-[#F8FAFC] dark:bg-slate-900 border-y border-border">
          {/* Header - inside section */}
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto pt-12 pb-12">
              <div
                ref={headerRef}
                className={cn(
                  "text-center scroll-animate-left",
                  headerVisible && "visible"
                )}
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider mb-4 px-4 py-1.5 rounded-full bg-primary/10">
                  <Shield className="w-4 h-4" />
                  {t('healthcareLanding.security.badge')}
                </span>
                <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mt-3 mb-6">
                  {t('healthcareLanding.security.title')}{" "}
                  <span className="text-primary">{t('healthcareLanding.security.titleHighlight')}</span>
                </h2>
              </div>
            </div>
          </div>

          {/* Data Flow Diagram - Premium Design */}
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto pb-10">
              <h3 className="text-sm font-bold text-center text-slate-600 dark:text-slate-300 mb-10 uppercase tracking-[0.2em]">
                {t('healthcareLanding.security.dataFlow.title')}
              </h3>
              
              {/* Cards container - single row, no background box */}
              <div className="relative max-w-5xl mx-auto flex items-center justify-center gap-12">
                {dataFlowSteps.map((step, index) => (
                  <React.Fragment key={step.labelKey}>
                    {/* Card - all on same line */}
                    <div className="flex flex-col items-center text-center">
                      <div 
                        className="relative bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm"
                      >
                        {/* Enhanced glow behind icon */}
                        <div 
                          className="absolute -inset-2 rounded-3xl blur-xl"
                          style={{ 
                            background: `radial-gradient(circle at center, ${step.glowColor} 0%, transparent 60%)` 
                          }}
                        />
                        
                        {/* Icon - fixed size */}
                        <div className="relative w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center shadow-sm">
                          <step.icon className="w-7 h-7 text-primary" />
                        </div>
                      </div>
                      
                      {/* Label */}
                      <div className="mt-4">
                        <span className="block font-bold text-slate-900 dark:text-white text-sm">
                          {t(`healthcareLanding.security.dataFlow.steps.${step.labelKey}`)}
                        </span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-[0.15em] font-semibold">
                          {t(`healthcareLanding.security.dataFlow.steps.${step.sublabelKey}`)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Arrow */}
                    {index < dataFlowSteps.length - 1 && (
                      <div className="flex items-center justify-center h-16 w-10 flex-shrink-0 -mt-8">
                        <div className="relative w-full h-[2px] bg-slate-300 dark:bg-slate-600">
                          <div 
                            className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-primary"
                            style={{
                              animation: `pulse-travel 3s ease-in-out infinite`,
                              animationDelay: `${index * 0.6}s`
                            }}
                          />
                          <svg 
                            className="absolute -right-0.5 top-1/2 -translate-y-1/2 w-2 h-2 text-slate-400" 
                            viewBox="0 0 8 8"
                          >
                            <path 
                              d="M2 1L6 4L2 7" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              fill="none" 
                              strokeLinecap="round" 
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
              
              <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-10 max-w-2xl mx-auto font-medium">
                {t('healthcareLanding.security.dataFlow.description')}
              </p>
            </div>
          </div>

          {/* Compact certification badges row + CTA */}
          <div className="border-t border-slate-200 dark:border-slate-700">
            <div className="container mx-auto px-4 py-8">
              <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Certification badges - inline */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  {certifications.map((cert) => (
                    <div
                      key={cert.labelKey}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80"
                    >
                      <cert.icon className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {t(`healthcareLanding.security.certifications.${cert.labelKey}`)}
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* CTA link to security page */}
                <Link 
                  to="/sikkerhet"
                  className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4 transition-all group"
                >
                  {t('healthcareLanding.security.learnMore')}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};