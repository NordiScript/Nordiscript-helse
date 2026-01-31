import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles, Layers, Loader2, FileQuestion, Check, FileText, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useGenerationProgress, getProgressStageKey } from "@/hooks/useGenerationProgress";
import { FlashcardConfetti } from "./FlashcardConfetti";
import { InteractiveQuiz, parseQuizQuestions } from "./InteractiveQuiz";
import { useFlashcardProgress } from "@/hooks/useFlashcardProgress";
import { useQuizProgress } from "@/hooks/useQuizProgress";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { CountdownIndicator } from "../CountdownIndicator";
import { SessionMetaToolbar } from "../SessionMetaToolbar";
import { DocumentUpload } from "../DocumentUpload";
import type { NoteContentType } from "../NoteTypeSelector";
import type { UploadedDocument } from "@/hooks/student/useDocumentUpload";

export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

interface FlashcardsTabProps {
  flashcards: Flashcard[];
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  onGenerateFlashcards: () => void;
  sessionTitle?: string;
  onSessionTitleChange?: (value: string) => void;
  subjectName?: string;
  subjectId?: string;
  onSubjectNameChange?: (value: string) => void;
  themeId?: string | null;
  onThemeIdChange?: (themeId: string | null) => void;
  noteTypes?: NoteContentType[];
  onNoteTypesChange?: (noteTypes: NoteContentType[]) => void;
  countdownSeconds?: number;
  isCountingDown?: boolean;
  sessionId?: string;
  // Quiz props
  quiz?: string;
  isGeneratingQuiz?: boolean;
  onGenerateQuiz?: () => void;
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props (always visible, disabled when no flashcards)
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export function FlashcardsTab({
  flashcards,
  isGenerating,
  isRecording,
  isPaused,
  isRecordingComplete,
  hasTranscript,
  onGenerateFlashcards,
  sessionTitle,
  onSessionTitleChange,
  subjectName,
  subjectId,
  onSubjectNameChange,
  themeId,
  onThemeIdChange,
  noteTypes = [],
  onNoteTypesChange,
  countdownSeconds = 0,
  isCountingDown = false,
  sessionId,
  quiz = "",
  isGeneratingQuiz = false,
  onGenerateQuiz,
  documents = [],
  isUploading = false,
  isExtracting = false,
  onUploadDocument,
  onRemoveDocument,
  onSave,
  isSaving = false,
  isSaved = false,
}: FlashcardsTabProps) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [seenCards, setSeenCards] = useState<Set<number>>(new Set([0]));
  const [showConfetti, setShowConfetti] = useState(false);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);
  const progress = useGenerationProgress(isGenerating);
  const quizProgress = useGenerationProgress(isGeneratingQuiz);
  const buttonStyles = useStudentButtonStyles();
  
  // Flashcard progress tracking (persisted)
  const { markCardSeen, toggleMastered, isCardMastered, getMasteredCards, progress: savedProgress } = useFlashcardProgress(sessionId);
  
  // Quiz progress tracking
  const { recordAttempt: recordQuizAttempt } = useQuizProgress(sessionId);
  
  const handleQuizComplete = useCallback((score: number, totalQuestions: number) => {
    if (sessionId) {
      recordQuizAttempt.mutate({ score, totalQuestions });
    }
  }, [sessionId, recordQuizAttempt]);

  const isSessionActive = isRecording || isPaused;
  const canGenerate = isRecordingComplete && !isGenerating && !isCountingDown;
  const canGenerateQuiz = isRecordingComplete && !isGeneratingQuiz && !isCountingDown;
  const hasFlashcards = flashcards.length > 0;
  
  // Parse quiz questions
  const quizQuestions = parseQuizQuestions(quiz);
  const hasQuiz = quizQuestions.length > 0;
  
  const totalCards = flashcards.length;
  
  // Calculate persisted seen count
  const persistedSeenCount = savedProgress?.length || 0;

  // Track seen cards (local + persisted)
  useEffect(() => {
    if (hasFlashcards && currentIndex >= 0) {
      setSeenCards(prev => new Set([...prev, currentIndex]));
      // Persist to database if sessionId is available
      if (sessionId) {
        markCardSeen.mutate({ cardIndex: currentIndex });
      }
    }
  }, [currentIndex, hasFlashcards, sessionId]);

  // Check if all cards have been seen
  useEffect(() => {
    if (hasFlashcards && seenCards.size === totalCards && !hasCompletedOnce) {
      setHasCompletedOnce(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  }, [seenCards, totalCards, hasFlashcards, hasCompletedOnce]);

  // Reset state when flashcards change
  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSeenCards(new Set([0]));
    setHasCompletedOnce(false);
  }, [flashcards.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  }, [currentIndex]);

  const goToNext = useCallback(() => {
    if (currentIndex < totalCards - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    }
  }, [currentIndex, totalCards]);

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSeenCards(new Set([0]));
    setHasCompletedOnce(false);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasFlashcards) return;
      
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        handleFlip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasFlashcards, goToPrevious, goToNext, handleFlip]);

  const currentCard = flashcards[currentIndex];

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Confetti overlay */}
      <FlashcardConfetti isActive={showConfetti} />

      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/20">
        <SessionMetaToolbar
          sessionTitle={sessionTitle}
          onSessionTitleChange={onSessionTitleChange}
          subjectName={subjectName}
          subjectId={subjectId}
          onSubjectNameChange={onSubjectNameChange}
          themeId={themeId}
          onThemeIdChange={onThemeIdChange}
          noteTypes={noteTypes}
          onNoteTypesChange={onNoteTypesChange}
        />
        
        <div className="flex-1" />
        
        {hasFlashcards && (
          <>
            <span className="text-sm text-muted-foreground">
              {t("student.flashcards.progress", { current: currentIndex + 1, total: totalCards })}
            </span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleReset}
              className="gap-1.5 rounded-sm"
            >
              <RotateCcw className="h-4 w-4" />
              {t("student.flashcards.reset")}
            </Button>
          </>
        )}
        
        {/* Save button - always visible, disabled when no flashcards */}
        {onSave && (
          <Button
            onClick={onSave}
            disabled={isSaving || isSaved || !hasFlashcards}
            size="sm"
            variant={isSaved ? "default" : "ghost"}
            className={cn(
              "gap-1.5 rounded-sm",
              isSaved 
                ? "bg-success hover:bg-success/90 text-success-foreground" 
                : "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            )}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('student.freeform.saving')}
              </>
            ) : isSaved ? (
              <>
                <Check className="h-4 w-4" />
                {t('student.freeform.saved')}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {t('student.freeform.save')}
              </>
            )}
          </Button>
        )}
      </div>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6" style={{ minHeight: 0 }}>
        {/* Flashcards Section */}
        <div className="rounded-md border border-border bg-card p-6 flex flex-col items-center justify-center min-h-[400px]">
          <h3 className="text-lg font-semibold mb-4">{t("student.flashcards.title")}</h3>
          
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-muted-foreground">{t("student.flashcards.generating")}</p>
              <div className="w-full max-w-md space-y-2">
                <Progress value={progress} className="h-2 rounded-sm" />
                <p className="text-xs text-muted-foreground text-center">
                  {t(getProgressStageKey(progress))}
                </p>
              </div>
            </div>
          ) : hasFlashcards && currentCard ? (
            <div className="w-full max-w-lg flex flex-col items-center gap-6">
              {hasCompletedOnce && (
                <div className="text-center animate-fade-in">
                  <p className="text-lg font-medium text-primary">
                    {t("student.flashcards.completed")} 🎉
                  </p>
                </div>
              )}

              <div 
                className="w-full perspective-1000 cursor-pointer"
                onClick={handleFlip}
                role="button"
                tabIndex={0}
                aria-label={t("student.flashcards.flipCard")}
              >
                <div 
                  className={cn(
                    "relative w-full min-h-[280px] transition-transform duration-500 transform-style-3d",
                    isFlipped && "rotate-y-180"
                  )}
                >
                  <div className={cn(
                    "absolute inset-0 backface-hidden rounded-md border border-border/60 bg-card shadow-md p-6 flex flex-col items-center justify-center text-center",
                    "hover:shadow-lg transition-shadow"
                  )}>
                    <span className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
                      {t("student.flashcards.question")}
                    </span>
                    <p className="text-xl font-semibold text-foreground leading-relaxed">
                      {currentCard.front}
                    </p>
                    <span className="mt-4 text-xs text-muted-foreground">
                      {t("student.flashcards.clickToFlip")}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "absolute inset-0 backface-hidden rotate-y-180 rounded-md border border-border/60 bg-muted/30 shadow-md p-6 flex flex-col items-center justify-center text-center",
                    "hover:shadow-lg transition-shadow"
                  )}>
                    <span className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
                      {t("student.flashcards.answer")}
                    </span>
                    <p className="text-lg text-foreground/90 leading-relaxed">
                      {currentCard.back}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mark as mastered button */}
                <Button
                  variant={isCardMastered(currentIndex) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleMastered.mutate({ 
                    cardIndex: currentIndex, 
                    isMastered: !isCardMastered(currentIndex) 
                  })}
                  disabled={!sessionId}
                  className={cn(
                    "gap-2 rounded-sm transition-all",
                    isCardMastered(currentIndex) && "bg-success hover:bg-success/90 text-success-foreground"
                  )}
                >
                <Check className="h-4 w-4" />
                {isCardMastered(currentIndex) 
                  ? t("student.flashcards.mastered") 
                  : t("student.flashcards.markAsMastered")
                }
              </Button>

              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToPrevious}
                  disabled={currentIndex === 0}
                  className="h-10 w-10 rounded-sm"
                  aria-label={t("student.flashcards.previous")}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                
                <div className="flex items-center gap-1.5">
                  {flashcards.map((_, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        idx === currentIndex 
                          ? "bg-primary scale-125" 
                          : isCardMastered(idx)
                            ? "bg-success"
                            : seenCards.has(idx)
                              ? "bg-primary/40"
                              : "bg-muted-foreground/20"
                      )}
                    />
                  ))}
                </div>
                
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToNext}
                  disabled={currentIndex === totalCards - 1}
                  className="h-10 w-10 rounded-sm"
                  aria-label={t("student.flashcards.next")}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                {t("student.flashcards.seenCount", { seen: seenCards.size, total: totalCards })}
                {getMasteredCards() > 0 && (
                  <span className="ml-2 text-success">
                    • {t("student.flashcards.masteredCount", { count: getMasteredCards() })}
                  </span>
                )}
              </p>
            </div>
          ) : isSessionActive ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <Layers className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">{t("student.tabs.recordingInProgress")}</p>
              {/* Show attached documents during recording (read-only) */}
              {documents.length > 0 && (
                <div className="w-full max-w-md mt-4 opacity-75">
                  <div className="flex items-center gap-2 mb-2 justify-center">
                    <FileText className="h-4 w-4 text-success" />
                    <span className="text-sm font-medium text-success">
                      {t("document.attachedDocuments", { count: documents.length })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {documents.map((doc) => (
                      <div 
                        key={doc.id}
                        className="px-3 py-1.5 text-xs rounded-md bg-success/10 text-success border border-success/20 flex items-center gap-1.5"
                      >
                        <FileText className="h-3 w-3" />
                        <span className="max-w-[150px] truncate">{doc.fileName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : isCountingDown ? (
            <CountdownIndicator countdownSeconds={countdownSeconds} />
          ) : canGenerate ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <Layers className="h-12 w-12 text-muted-foreground/30" />
              <div>
                <p className="text-muted-foreground mb-4">{t("student.flashcards.placeholder")}</p>
              <Button onClick={onGenerateFlashcards} variant="hero" className={cn("gap-2 rounded-sm", buttonStyles.hero)}>
                  <Sparkles className="h-4 w-4" />
                  {t("student.flashcards.generate")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-6 py-8">
              <div className="text-center">
                <Layers className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-muted-foreground">{t("student.tabs.startRecordingToGenerate")}</p>
              </div>
              
              {/* Document upload section - shown before recording starts */}
              {onUploadDocument && onRemoveDocument && (
                <div className="w-full max-w-md">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">
                      {t("document.optionalUpload")}
                    </span>
                  </div>
                  <DocumentUpload
                    documents={documents}
                    isUploading={isUploading}
                    isExtracting={isExtracting}
                    onUpload={onUploadDocument}
                    onRemove={onRemoveDocument}
                    disabled={isRecording || isPaused}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quiz Section - Separate box */}
        <div className="rounded-md border border-border bg-card p-6 flex flex-col items-center justify-center min-h-[400px]">
          <h3 className="text-lg font-semibold mb-4">{t("student.quiz.title")}</h3>
          
          {isGeneratingQuiz ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-muted-foreground">{t("student.quiz.generating")}</p>
              <div className="w-full max-w-md space-y-2">
                <Progress value={quizProgress} className="h-2 rounded-sm" />
                <p className="text-xs text-muted-foreground text-center">
                  {t(getProgressStageKey(quizProgress))}
                </p>
              </div>
            </div>
          ) : hasQuiz ? (
            <InteractiveQuiz 
              questions={quizQuestions} 
              sessionId={sessionId}
              onComplete={handleQuizComplete}
            />
          ) : isSessionActive ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <FileQuestion className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">{t("student.tabs.recordingInProgress")}</p>
              {/* Show attached documents during recording (read-only) */}
              {documents.length > 0 && (
                <div className="w-full max-w-md mt-4 opacity-75">
                  <div className="flex items-center gap-2 mb-2 justify-center">
                    <FileText className="h-4 w-4 text-success" />
                    <span className="text-sm font-medium text-success">
                      {t("document.attachedDocuments", { count: documents.length })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {documents.map((doc) => (
                      <div 
                        key={doc.id}
                        className="px-3 py-1.5 text-xs rounded-md bg-success/10 text-success border border-success/20 flex items-center gap-1.5"
                      >
                        <FileText className="h-3 w-3" />
                        <span className="max-w-[150px] truncate">{doc.fileName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : isCountingDown ? (
            <CountdownIndicator countdownSeconds={countdownSeconds} />
          ) : canGenerateQuiz && onGenerateQuiz ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <FileQuestion className="h-12 w-12 text-muted-foreground/30" />
              <div>
                <p className="text-muted-foreground mb-4">{t("student.quiz.placeholder")}</p>
              <Button onClick={onGenerateQuiz} variant="hero" className={cn("gap-2 rounded-sm", buttonStyles.hero)}>
                  <Sparkles className="h-4 w-4" />
                  {t("student.quiz.generate")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
              <FileQuestion className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">{t("student.tabs.startRecordingToGenerate")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
