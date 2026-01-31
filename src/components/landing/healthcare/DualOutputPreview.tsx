import { useState } from "react";
import { FileText, User, Check, Pill, CalendarDays, ArrowRight, Stethoscope, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export const DualOutputPreview = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"clinical" | "patient">("clinical");

  return (
    <div className="max-w-5xl mx-auto">
      {/* Top indicator - styled for dark background */}
      <div className="flex items-center justify-center gap-3 mb-8 text-sm text-white/80">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          {t('healthcareDemo.indicator.oneConversation')}
        </div>
        <ArrowRight className="h-4 w-4 text-white/60" />
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20">
          <FileText className="h-4 w-4 text-white/80" />
          {t('healthcareDemo.indicator.twoDocuments')}
        </div>
      </div>

      {/* Toggle Tabs - white background for contrast */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center p-1.5 rounded-full bg-white shadow-lg">
          <button
            onClick={() => setActiveTab("clinical")}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all duration-300",
              activeTab === "clinical"
                ? "bg-brand-burgundy text-white shadow-md"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Stethoscope className="h-4 w-4" />
            {t('healthcareDemo.tabs.clinical')}
          </button>
          <button
            onClick={() => setActiveTab("patient")}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all duration-300",
              activeTab === "patient"
                ? "bg-brand-burgundy text-white shadow-md"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Heart className="h-4 w-4" />
            {t('healthcareDemo.tabs.patient')}
          </button>
        </div>
      </div>

      {/* Preview Cards - white cards on dark background */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Clinical Journal Preview */}
        <div 
          className={cn(
            "bg-white rounded-2xl p-6 transition-all duration-500",
            activeTab === "clinical" 
              ? "ring-2 ring-white/50 shadow-2xl scale-[1.02]" 
              : "opacity-70 scale-100"
          )}
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-brand-burgundy/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-brand-burgundy" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{t('healthcareDemo.clinical.title')}</h3>
              <p className="text-xs text-muted-foreground">{t('healthcareDemo.clinical.subtitle')}</p>
            </div>
          </div>
          
          <div className="space-y-4 text-sm">
            <div>
              <span className="font-semibold text-brand-burgundy text-xs uppercase tracking-wider">{t('healthcareDemo.clinical.subjective')}</span>
              <p className="text-muted-foreground mt-1">
                {t('healthcareDemo.clinical.subjectiveText')}
              </p>
            </div>
            <div>
              <span className="font-semibold text-brand-burgundy text-xs uppercase tracking-wider">{t('healthcareDemo.clinical.objective')}</span>
              <p className="text-muted-foreground mt-1">
                {t('healthcareDemo.clinical.objectiveText')}
              </p>
            </div>
            <div>
              <span className="font-semibold text-brand-burgundy text-xs uppercase tracking-wider">{t('healthcareDemo.clinical.assessment')}</span>
              <p className="text-muted-foreground mt-1">
                {t('healthcareDemo.clinical.assessmentText')}
              </p>
            </div>
            <div>
              <span className="font-semibold text-brand-burgundy text-xs uppercase tracking-wider">{t('healthcareDemo.clinical.plan')}</span>
              <p className="text-muted-foreground mt-1">
                {t('healthcareDemo.clinical.planText')}
              </p>
            </div>
          </div>
        </div>

        {/* Patient Summary Preview */}
        <div 
          className={cn(
            "bg-white rounded-2xl p-6 transition-all duration-500",
            activeTab === "patient" 
              ? "ring-2 ring-white/50 shadow-2xl scale-[1.02]" 
              : "opacity-70 scale-100"
          )}
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-brand-burgundy/10 flex items-center justify-center">
              <User className="h-5 w-5 text-brand-burgundy" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{t('healthcareDemo.patient.title')}</h3>
              <p className="text-xs text-muted-foreground">{t('healthcareDemo.patient.subtitle')}</p>
            </div>
          </div>

          <div className="space-y-5 text-sm">
            <div className="p-4 rounded-xl bg-brand-burgundy/5 border border-brand-burgundy/10">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="h-4 w-4 text-brand-burgundy" />
                <span className="font-semibold text-foreground">{t('healthcareDemo.patient.whatHappened')}</span>
              </div>
              <p className="text-muted-foreground">
                {t('healthcareDemo.patient.whatHappenedText')}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-brand-burgundy/5 border border-brand-burgundy/10">
              <div className="flex items-center gap-2 mb-2">
                <Pill className="h-4 w-4 text-brand-burgundy" />
                <span className="font-semibold text-foreground">{t('healthcareDemo.patient.yourMedications')}</span>
              </div>
              <ul className="text-muted-foreground space-y-1">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-green-600" />
                  {t('healthcareDemo.patient.medication1')}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-green-600" />
                  {t('healthcareDemo.patient.medication2')}
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-brand-burgundy/5 border border-brand-burgundy/10">
              <div className="flex items-center gap-2 mb-2">
                <CalendarDays className="h-4 w-4 text-brand-burgundy" />
                <span className="font-semibold text-foreground">{t('healthcareDemo.patient.nextSteps')}</span>
              </div>
              <p className="text-muted-foreground">
                {t('healthcareDemo.patient.nextStepsText')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
