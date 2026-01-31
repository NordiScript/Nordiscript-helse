import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Mic, MicOff, Pause, Play, Square, Save, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTeamTranscriptionSession } from "@/hooks/student/useTeamTranscriptionSession";
import { useTranscriptionCountdown } from "@/hooks/useTranscriptionCountdown";
import { useLanguagePackage } from "@/hooks/useLanguagePackage";
import { useUserProfile } from "@/hooks/useUserProfile";
import { StudentSessionNavigation } from "../StudentSessionNavigation";
import { TranscriptionFlyBanner } from "../TranscriptionFlyBanner";
import { toast } from "@/hooks/use-toast";
import type { NoteContentType } from "../NoteTypeSelector";

interface TeamTranscriptionProps {
  teamId: string;
}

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

export function TeamTranscription({ teamId }: TeamTranscriptionProps) {
  const { t } = useTranslation();
  const { organization } = useUserProfile();
  const { hasLanguagePackage } = useLanguagePackage(organization?.id);
  const { countdownSeconds, isCountingDown, startCountdown, resetCountdown } = useTranscriptionCountdown();
  
  const {
    sessionId,
    isRecording,
    isPaused,
    transcript,
    targetLanguage,
    lectureNotes,
    groupWork,
    studyGroup,
    studyTechnique,
    glossary,
    flashcards,
    isGeneratingLectureNotes,
    isGeneratingGroupWork,
    isGeneratingStudyGroup,
    isGeneratingStudyTechnique,
    isGeneratingGlossary,
    isGeneratingFlashcards,
    isSaving,
    isSaved,
    setTargetLanguage,
    setLectureNotes,
    setGroupWork,
    setStudyGroup,
    setStudyTechnique,
    setGlossary,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    generateLectureNotes,
    generateGroupWork,
    generateStudyGroup,
    generateStudyTechnique,
    generateGlossary,
    generateFlashcards,
    saveToTeamArchive,
    clearSession,
  } = useTeamTranscriptionSession({ teamId });

  const [activeTab, setActiveTab] = useState("lectureNotes");
  const [sessionTitle, setSessionTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [themeId, setThemeId] = useState<string | null>(null);
  const [noteTypes, setNoteTypes] = useState<string[]>([]);

  const isSessionActive = isRecording || isPaused;
  const isRecordingComplete = !isRecording && !isPaused && sessionId !== null;
  const hasTranscript = transcript.length > 0;
  const hasLectureNotesContent = !!lectureNotes?.trim();
  const hasGroupWorkContent = !!groupWork?.trim();
  const hasStudyGroupContent = !!studyGroup?.trim();
  const hasStudyTechniqueContent = !!studyTechnique?.trim();
  const hasGlossaryContent = !!glossary?.trim();
  const hasFlashcardsContent = flashcards.length > 0;
  const areTabsDisabled = isRecording || isPaused;

  const handleStopRecording = useCallback(() => {
    stopRecording();
    startCountdown();
  }, [stopRecording, startCountdown]);

  const handleSaveToTeam = useCallback(async () => {
    if (!sessionTitle.trim()) {
      toast({
        title: t("student.error"),
        description: t("student.titleRequired"),
        variant: "destructive",
      });
      return;
    }
    
    const success = await saveToTeamArchive(sessionTitle);
    if (success) {
      // Clear after successful save
      setTimeout(() => {
        clearSession();
        setSessionTitle("");
      }, 1500);
    }
  }, [sessionTitle, saveToTeamArchive, clearSession, t]);

  const hasAnyContent = hasLectureNotesContent || hasGroupWorkContent || hasStudyGroupContent || 
    hasStudyTechniqueContent || hasGlossaryContent || hasFlashcardsContent;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header with recording controls */}
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-border bg-muted/20">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h2 className="text-lg font-semibold truncate">
            {t("studyHub.teams.transcription.title")}
          </h2>
          
          {/* Session title input */}
          <Input
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder={t("studyHub.teams.transcription.titlePlaceholder")}
            className="max-w-[200px] h-8 bg-muted/30 border-border/50 focus-visible:ring-primary/30"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Language selector (only before recording) */}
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
                setTargetLanguage(value);
              }}
            >
              <SelectTrigger className="w-[110px] h-8 text-sm bg-muted/30 border-border/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border z-50">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {t(lang.labelKey)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Recording controls */}
          {!isRecording ? (
            <Button 
              onClick={startRecording}
              size="sm"
              className="gap-1.5 h-8 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            >
              <Mic className="h-3.5 w-3.5" />
              {t("student.recording.startRecording")}
            </Button>
          ) : (
            <>
              {isPaused ? (
                <Button onClick={resumeRecording} size="sm" variant="outline" className="gap-1.5 h-8">
                  <Play className="h-3.5 w-3.5" />
                  {t("student.recording.continue")}
                </Button>
              ) : (
                <Button onClick={pauseRecording} size="sm" variant="outline" className="gap-1.5 h-8">
                  <Pause className="h-3.5 w-3.5" />
                  {t("student.recording.pause")}
                </Button>
              )}
              <Button onClick={handleStopRecording} size="sm" variant="destructive" className="gap-1.5 h-8">
                <Square className="h-3.5 w-3.5" />
                {t("student.recording.stop")}
              </Button>
            </>
          )}

          {/* Mic status indicator */}
          <div className="flex items-center justify-center w-8 h-8">
            {isRecording && !isPaused ? (
              <Mic 
                className="h-4 w-4 text-[hsl(142,50%,50%)] transition-all duration-300" 
                style={{ filter: "drop-shadow(0 0 6px hsl(142, 50%, 50%)) drop-shadow(0 0 10px hsl(142, 50%, 50%))" }}
              />
            ) : (
              <MicOff className="h-4 w-4 text-muted-foreground transition-all duration-300" />
            )}
          </div>

          {/* Save button */}
          {hasAnyContent && (
            <Button
              onClick={handleSaveToTeam}
              disabled={isSaving || isSaved || !sessionTitle.trim()}
              size="sm"
              className={cn(
                "gap-1.5 h-8",
                isSaved 
                  ? "bg-success hover:bg-success/90 text-success-foreground" 
                  : "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
              )}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t("studyHub.teams.transcription.saving")}
                </>
              ) : isSaved ? (
                <>
                  <Check className="h-4 w-4" />
                  {t("studyHub.teams.transcription.saved")}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {t("studyHub.teams.transcription.saveToTeam")}
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Tabs and content area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <StudentSessionNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          areTabsDisabled={areTabsDisabled}
          hasLectureNotesContent={hasLectureNotesContent}
          hasGroupWorkContent={hasGroupWorkContent}
          hasStudyGroupContent={hasStudyGroupContent}
          hasStudyTechniqueContent={hasStudyTechniqueContent}
          hasGlossaryContent={hasGlossaryContent}
          hasFlashcardsContent={hasFlashcardsContent}
          isTranscribing={isRecording}
          lectureNotesProps={{
            lectureNotes: lectureNotes || "",
            isGenerating: isGeneratingLectureNotes,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            notesCopied: false,
            onNotesCopied: () => {},
            onNotesPrinted: () => {},
            onNotesChange: setLectureNotes,
            onGenerateSummary: generateLectureNotes,
            sessionTitle,
            onSessionTitleChange: setSessionTitle,
            subjectName,
            onSubjectNameChange: setSubjectName,
            themeId,
            onThemeIdChange: setThemeId,
            noteTypes: noteTypes as NoteContentType[],
            onNoteTypesChange: setNoteTypes as (types: NoteContentType[]) => void,
            countdownSeconds,
            isCountingDown,
          }}
          groupWorkProps={{
            groupWorkNotes: groupWork || "",
            isGenerating: isGeneratingGroupWork,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            notesCopied: false,
            onNotesCopied: () => {},
            onNotesPrinted: () => {},
            onNotesChange: setGroupWork,
            onGenerateSummary: generateGroupWork,
            sessionTitle,
            onSessionTitleChange: setSessionTitle,
            subjectName,
            onSubjectNameChange: setSubjectName,
            themeId,
            onThemeIdChange: setThemeId,
            noteTypes: noteTypes as NoteContentType[],
            onNoteTypesChange: setNoteTypes as (types: NoteContentType[]) => void,
            countdownSeconds,
            isCountingDown,
          }}
          studyGroupProps={{
            studyGroupNotes: studyGroup || "",
            isGenerating: isGeneratingStudyGroup,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            notesCopied: false,
            onNotesCopied: () => {},
            onNotesPrinted: () => {},
            onNotesChange: setStudyGroup,
            onGenerateSummary: generateStudyGroup,
            sessionTitle,
            onSessionTitleChange: setSessionTitle,
            subjectName,
            onSubjectNameChange: setSubjectName,
            themeId,
            onThemeIdChange: setThemeId,
            noteTypes: noteTypes as NoteContentType[],
            onNoteTypesChange: setNoteTypes as (types: NoteContentType[]) => void,
            countdownSeconds,
            isCountingDown,
          }}
          studyTechniqueProps={{
            studyTechnique: studyTechnique || "",
            isGenerating: isGeneratingStudyTechnique,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            techniquesCopied: false,
            onTechniquesCopied: () => {},
            onTechniquesPrinted: () => {},
            onTechniquesChange: setStudyTechnique,
            onGenerateSummary: generateStudyTechnique,
            sessionTitle,
            onSessionTitleChange: setSessionTitle,
            subjectName,
            onSubjectNameChange: setSubjectName,
            themeId,
            onThemeIdChange: setThemeId,
            noteTypes: noteTypes as NoteContentType[],
            onNoteTypesChange: setNoteTypes as (types: NoteContentType[]) => void,
            countdownSeconds,
            isCountingDown,
          }}
          glossaryProps={{
            glossary: glossary || "",
            isGenerating: isGeneratingGlossary,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            glossaryCopied: false,
            onGlossaryCopied: () => {},
            onGlossaryPrinted: () => {},
            onGlossaryChange: setGlossary,
            onGenerateGlossary: generateGlossary,
            sessionTitle,
            onSessionTitleChange: setSessionTitle,
            subjectName,
            onSubjectNameChange: setSubjectName,
            themeId,
            onThemeIdChange: setThemeId,
            noteTypes: noteTypes as NoteContentType[],
            onNoteTypesChange: setNoteTypes as (types: NoteContentType[]) => void,
            countdownSeconds,
            isCountingDown,
          }}
          flashcardsProps={{
            flashcards,
            isGenerating: isGeneratingFlashcards,
            isRecording,
            isPaused,
            isRecordingComplete,
            hasTranscript,
            onGenerateFlashcards: generateFlashcards,
            countdownSeconds,
            isCountingDown,
          }}
          completionProps={{
            hasLectureNotes: hasLectureNotesContent,
            hasGroupWork: hasGroupWorkContent,
            hasStudyGroup: hasStudyGroupContent,
            hasStudyTechnique: hasStudyTechniqueContent,
            hasGlossary: hasGlossaryContent,
            hasFlashcards: hasFlashcardsContent,
            lectureNotesCopied: false,
            lectureNotesPrinted: false,
            lectureNotesEdited: false,
            groupWorkCopied: false,
            groupWorkPrinted: false,
            groupWorkEdited: false,
            studyGroupCopied: false,
            studyGroupPrinted: false,
            studyGroupEdited: false,
            studyTechniqueCopied: false,
            studyTechniquePrinted: false,
            studyTechniqueEdited: false,
            glossaryCopied: false,
            glossaryPrinted: false,
            glossaryEdited: false,
            isCompleting: isSaving,
            isSaving: isSaving,
            onEndSession: handleSaveToTeam,
            onSaveForLater: handleSaveToTeam,
          }}
        />
      </div>
    </div>
  );
}
