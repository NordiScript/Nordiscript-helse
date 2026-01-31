import { Mic, MicOff, Pause, Play, Square, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";

import { usePersona } from "@/contexts/PersonaContext";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState, useEffect } from "react";

const LANGUAGE_OPTIONS = [
  { value: "no", labelKey: "languages.no", requiresPackage: false },
  { value: "sv", labelKey: "languages.sv", requiresPackage: false },
  { value: "da", labelKey: "languages.da", requiresPackage: true },
  { value: "en", labelKey: "languages.en", requiresPackage: true },
  { value: "fr", labelKey: "languages.fr", requiresPackage: true },
  { value: "pl", labelKey: "languages.pl", requiresPackage: true },
  { value: "uk", labelKey: "languages.uk", requiresPackage: true },
  { value: "ar", labelKey: "languages.ar", requiresPackage: true },
  { value: "so", labelKey: "languages.so", requiresPackage: true },
  { value: "de", labelKey: "languages.de", requiresPackage: true },
  { value: "es", labelKey: "languages.es", requiresPackage: true },
  { value: "se", labelKey: "languages.se", requiresPackage: true },
];

interface StudentHeaderControlsProps {
  isRecording: boolean;
  isPaused: boolean;
  targetLanguage: string;
  hasLanguagePackage: boolean;
  onTargetLanguageChange: (value: string) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRequestTabletMenu?: () => void;
  isTabletMode?: boolean;
}

export function StudentRecordingSettings({
  targetLanguage,
  onTargetLanguageChange,
  hasLanguagePackage,
}: {
  targetLanguage: string;
  onTargetLanguageChange: (value: string) => void;
  hasLanguagePackage: boolean;
}) {
  const { t } = useTranslation();
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">
          {t("student.recording.selectLanguage")}
        </label>
        <Select 
          value={targetLanguage} 
          onValueChange={(value) => {
            const selectedLang = LANGUAGE_OPTIONS.find(l => l.value === value);
            if (selectedLang?.requiresPackage && !hasLanguagePackage) {
              toast({
                title: t("student.recording.languagePackageRequired"),
                description: t("student.recording.languagePackageRequiredDesc"),
                variant: "destructive",
              });
              return;
            }
            onTargetLanguageChange(value);
          }}
        >
          <SelectTrigger className="w-full h-8 rounded-md text-sm bg-background border-border">
            <SelectValue placeholder={t("student.recording.selectLanguage")} />
          </SelectTrigger>
          <SelectContent className="rounded-md border-border bg-popover z-50">
            {LANGUAGE_OPTIONS.map((lang) => (
              <SelectItem 
                key={lang.value} 
                value={lang.value}
                className={cn(lang.requiresPackage && !hasLanguagePackage && "text-muted-foreground")}
              >
                <span className="flex items-center gap-2">
                  {t(lang.labelKey)}
                  {lang.requiresPackage && !hasLanguagePackage && (
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  )}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function StudentHeaderControls({
  isRecording,
  isPaused,
  targetLanguage,
  hasLanguagePackage,
  onTargetLanguageChange,
  onStart,
  onPause,
  onResume,
  onStop,
}: StudentHeaderControlsProps) {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const buttonStyles = useStudentButtonStyles();
  
  const [isCompact, setIsCompact] = useState(false);
  
  useEffect(() => {
    const checkSize = () => {
      setIsCompact(window.innerWidth < 1024);
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);

  return (
    <div className="flex items-center gap-4 w-full">
      <div className="min-w-0 shrink-0">
        <h1 className={cn(
          "text-lg font-semibold leading-tight",
          isStudent ? "text-[#E8F5F0]" : "text-foreground"
        )}>{t('student.session.title')}</h1>
        <p className={cn(
          "text-xs truncate",
          isStudent ? "text-[#A0B8B0]" : "text-muted-foreground"
        )}>{t('student.session.subtitle')}</p>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {!isCompact && !isRecording && (
          <Select 
            value={targetLanguage} 
            onValueChange={(value) => {
              const selectedLang = LANGUAGE_OPTIONS.find(l => l.value === value);
              if (selectedLang?.requiresPackage && !hasLanguagePackage) {
                toast({
                  title: t("student.recording.languagePackageRequired"),
                  description: t("student.recording.languagePackageRequiredDesc"),
                  variant: "destructive",
                });
                return;
              }
              onTargetLanguageChange(value);
            }}
          >
            <SelectTrigger className={cn(
              "w-[120px] h-8 rounded-md text-sm",
              isStudent 
                ? "bg-[hsl(168,42%,36%,0.1)] border-[hsl(168,42%,36%,0.2)] text-[#E8F5F0]" 
                : "bg-background border-border"
            )}>
              <SelectValue placeholder={t("student.recording.selectLanguage")} />
            </SelectTrigger>
            <SelectContent className="rounded-md border-border bg-popover z-50">
              {LANGUAGE_OPTIONS.map((lang) => (
                <SelectItem 
                  key={lang.value} 
                  value={lang.value}
                  className={cn(lang.requiresPackage && !hasLanguagePackage && "text-muted-foreground")}
                >
                  <span className="flex items-center gap-2">
                    {t(lang.labelKey)}
                    {lang.requiresPackage && !hasLanguagePackage && (
                      <Lock className="h-3 w-3 text-muted-foreground" />
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {!isRecording ? (
          <Button 
            onClick={onStart} 
            size="sm" 
            variant={isStudent ? "ghost" : "default"}
            className={cn(
              "gap-1.5 h-8 rounded-md font-medium transition-all duration-200",
              isStudent 
                ? "bg-[hsl(168,42%,36%,0.12)] border border-[hsl(168,42%,36%,0.25)] text-[#E8F5F0] hover:text-[#E8F5F0] hover:bg-[hsl(168,42%,36%,0.15)]" 
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            )}
          >
            <Mic className="h-3.5 w-3.5" />
            <span className={cn(isCompact && "sr-only sm:not-sr-only")}>
              {t("student.recording.startRecording")}
            </span>
          </Button>
        ) : (
          <>
            {isPaused ? (
              <Button onClick={onResume} size="sm" variant={isStudent ? "ghost" : "default"}
                className={cn("gap-1.5 h-8 rounded-md font-medium", isStudent && "bg-[hsl(168,42%,36%,0.12)] border border-[hsl(168,42%,36%,0.25)] text-[#E8F5F0]")}>
                <Play className="h-3.5 w-3.5" />
                <span className={cn(isCompact && "sr-only sm:not-sr-only")}>{t("student.recording.continue")}</span>
              </Button>
            ) : (
              <Button onClick={onPause} variant="ghost" size="sm"
                className={cn("gap-1.5 h-8 rounded-md", isStudent && "bg-[hsl(0,0%,100%,0.9)] text-[#1A3D2E]")}>
                <Pause className="h-3.5 w-3.5" />
                <span className={cn(isCompact && "sr-only sm:not-sr-only")}>{t("student.recording.pause")}</span>
              </Button>
            )}
            <Button onClick={onStop} variant={isStudent ? "ghost" : "destructive"} size="sm"
              className={cn("gap-1.5 h-8 rounded-md font-medium", isStudent && "bg-[hsl(0,65%,55%,0.15)] border border-[hsl(0,65%,55%,0.3)] text-[#FFB0B0]")}>
              <Square className="h-3.5 w-3.5" />
              <span className={cn(isCompact && "sr-only sm:not-sr-only")}>{t("student.recording.stop")}</span>
            </Button>
          </>
        )}

        {/* Simple microphone icon - glows green when recording */}
        <div className="flex items-center justify-center w-8 h-8">
          {isRecording && !isPaused ? (
            <Mic 
              className="h-4 w-4 text-[hsl(142,50%,50%)] transition-all duration-300" 
              style={{ filter: "drop-shadow(0 0 6px hsl(142, 50%, 50%)) drop-shadow(0 0 10px hsl(142, 50%, 50%))" }}
            />
          ) : (
            <MicOff className="h-4 w-4 text-[#A0B8B0] transition-all duration-300" />
          )}
        </div>
      </div>
    </div>
  );
}
