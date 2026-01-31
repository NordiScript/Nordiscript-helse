import { Mic, MicOff, Pause, Play, Square, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";

import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";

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

interface StudentSessionHeaderProps {
  isRecording: boolean;
  isPaused: boolean;
  targetLanguage: string;
  hasLanguagePackage: boolean;
  onTargetLanguageChange: (value: string) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

export function StudentSessionHeader({
  isRecording,
  isPaused,
  targetLanguage,
  hasLanguagePackage,
  onTargetLanguageChange,
  onStart,
  onPause,
  onResume,
  onStop,
}: StudentSessionHeaderProps) {
  const { t } = useTranslation();
  const buttonStyles = useStudentButtonStyles();

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('student.session.title')}</h1>
        <p className="text-muted-foreground">{t('student.session.subtitle')}</p>
      </div>

      <div className="flex items-center gap-3">
        {!isRecording && (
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
            <SelectTrigger className="w-[140px] h-9 bg-background">
              <SelectValue placeholder={t("student.recording.selectLanguage")} />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((lang) => (
                <SelectItem 
                  key={lang.value} 
                  value={lang.value}
                  className={cn(
                    lang.requiresPackage && !hasLanguagePackage && "text-muted-foreground"
                  )}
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
            className={cn(
              "gap-2",
              buttonStyles.isStudent ? buttonStyles.glassyPrimary : ""
            )}
          >
            <Mic className="h-4 w-4" />
            {t("student.recording.startRecording")}
          </Button>
        ) : (
          <>
            {isPaused ? (
              <Button 
                onClick={onResume} 
                className={cn(
                  "gap-2",
                  buttonStyles.isStudent ? buttonStyles.glassyPrimary : ""
                )}
              >
                <Play className="h-4 w-4" />
                {t("student.recording.continue")}
              </Button>
            ) : (
              <Button 
                onClick={onPause} 
                variant="outline" 
                className={cn(
                  "gap-2",
                  buttonStyles.isStudent ? buttonStyles.glassy : ""
                )}
              >
                <Pause className="h-4 w-4" />
                {t("student.recording.pause")}
              </Button>
            )}
            <Button onClick={onStop} variant="destructive" className="gap-2">
              <Square className="h-4 w-4" />
              {t("student.recording.stop")}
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
