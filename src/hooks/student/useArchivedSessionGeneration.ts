import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import i18n from "@/lib/i18n";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

export type StudentGenerationType = "lecture-notes" | "group-work" | "study-group" | "study-technique" | "glossary" | "flashcards" | "quiz";

interface UseArchivedSessionGenerationOptions {
  sessionId: string;
  targetLanguage: string;
  onContentUpdate: (type: StudentGenerationType, content: string) => void;
  onFlashcardsUpdate: (flashcards: Flashcard[]) => void;
  onQuizUpdate?: (quiz: string) => void;
}

/**
 * Hook for generating content from archived sessions.
 * Uses the existing transcription in the database to generate new content types.
 */
export function useArchivedSessionGeneration({
  sessionId,
  targetLanguage,
  onContentUpdate,
  onFlashcardsUpdate,
  onQuizUpdate,
}: UseArchivedSessionGenerationOptions) {
  const [isGeneratingLectureNotes, setIsGeneratingLectureNotes] = useState(false);
  const [isGeneratingGroupWork, setIsGeneratingGroupWork] = useState(false);
  const [isGeneratingStudyGroup, setIsGeneratingStudyGroup] = useState(false);
  const [isGeneratingStudyTechnique, setIsGeneratingStudyTechnique] = useState(false);
  const [isGeneratingGlossary, setIsGeneratingGlossary] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  const generateContent = useCallback(async (type: StudentGenerationType) => {
    if (!sessionId) {
      toast({
        title: i18n.t("recording.noTranscription"),
        description: i18n.t("student.recording.noTranscriptionDesc"),
        variant: "destructive",
      });
      return;
    }

    const setGeneratingState = {
      "lecture-notes": setIsGeneratingLectureNotes,
      "group-work": setIsGeneratingGroupWork,
      "study-group": setIsGeneratingStudyGroup,
      "study-technique": setIsGeneratingStudyTechnique,
      "glossary": setIsGeneratingGlossary,
      "flashcards": setIsGeneratingFlashcards,
      "quiz": setIsGeneratingQuiz,
    }[type];

    const columnName = {
      "lecture-notes": "lecture_notes",
      "group-work": "group_work",
      "study-group": "study_group",
      "study-technique": "study_technique",
      "glossary": "glossary",
      "flashcards": "flashcards",
      "quiz": "quiz",
    }[type];

    const toastTitleKey = {
      "lecture-notes": "student.recording.lectureNotesGenerated",
      "group-work": "student.recording.groupWorkGenerated",
      "study-group": "student.recording.studyGroupGenerated",
      "study-technique": "student.recording.studyTechniqueGenerated",
      "glossary": "student.recording.glossaryGenerated",
      "flashcards": "student.recording.flashcardsGenerated",
      "quiz": "student.recording.quizGenerated",
    }[type];

    setGeneratingState(true);

    try {
      // Trigger generation via edge function with specific action
      const { data, error } = await supabase.functions.invoke("process-audio", {
        body: {
          action: `generate-${type}`,
          sessionId,
          persona: "student",
          target_language: targetLanguage || "no",
        },
      });

      if (error) {
        console.error(`❌ [Archive] Edge function error for ${type}:`, error);
        throw error;
      }

      // Check if edge function returned content directly (sync response)
      const directContent = data?.[columnName];
      if (directContent) {
        if (type === "flashcards") {
          const flashcardsData = parseFlashcards(directContent);
          onFlashcardsUpdate(flashcardsData);
        } else if (type === "quiz") {
          onQuizUpdate?.(directContent as string);
        } else {
          onContentUpdate(type, directContent as string);
        }
        toast({
          title: i18n.t(toastTitleKey),
          description: i18n.t("student.recording.contentGeneratedDesc"),
        });
        return;
      }

      // Poll for results since Make.com writes directly to Supabase
      const maxAttempts = 90; // 3 minutes total
      const pollInterval = 2000;
      
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        
        const { data: sessionData } = await supabase
          .from("student_sessions")
          .select(columnName)
          .eq("id", sessionId)
          .single();

        const content = sessionData?.[columnName as keyof typeof sessionData];
        if (content) {
          if (type === "flashcards") {
            const flashcardsData = parseFlashcards(content);
            onFlashcardsUpdate(flashcardsData);
          } else if (type === "quiz") {
            onQuizUpdate?.(content as string);
          } else {
            onContentUpdate(type, content as string);
          }
          
          toast({
            title: i18n.t(toastTitleKey),
            description: i18n.t("student.recording.contentGeneratedDesc"),
          });
          return;
        }
      }
      
      console.warn(`⚠️ [Archive] Timeout waiting for ${type} content`);
      toast({
        title: i18n.t("student.recording.generationTimeout"),
        description: i18n.t("student.recording.generationTimeoutDesc"),
        variant: "destructive",
      });
    } catch (error) {
      console.error(`[Archive] Error generating ${type}:`, error);
      toast({
        title: i18n.t("errors.unknown_error"),
        variant: "destructive",
      });
    } finally {
      setGeneratingState(false);
    }
  }, [sessionId, targetLanguage, onContentUpdate, onFlashcardsUpdate, onQuizUpdate]);

  const generateLectureNotes = useCallback(() => generateContent("lecture-notes"), [generateContent]);
  const generateGroupWork = useCallback(() => generateContent("group-work"), [generateContent]);
  const generateStudyGroup = useCallback(() => generateContent("study-group"), [generateContent]);
  const generateStudyTechnique = useCallback(() => generateContent("study-technique"), [generateContent]);
  const generateGlossary = useCallback(() => generateContent("glossary"), [generateContent]);
  const generateFlashcards = useCallback(() => generateContent("flashcards"), [generateContent]);
  const generateQuiz = useCallback(() => generateContent("quiz"), [generateContent]);

  return {
    isGeneratingLectureNotes,
    isGeneratingGroupWork,
    isGeneratingStudyGroup,
    isGeneratingStudyTechnique,
    isGeneratingGlossary,
    isGeneratingFlashcards,
    isGeneratingQuiz,
    generateLectureNotes,
    generateGroupWork,
    generateStudyGroup,
    generateStudyTechnique,
    generateGlossary,
    generateFlashcards,
    generateQuiz,
  };
}

// Helper to parse flashcards from various formats
function parseFlashcards(content: unknown): Flashcard[] {
  let data = content;
  
  // Parse string if needed
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      return [];
    }
  }
  
  // Handle nested structure: { flashcards: [...] }
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const nested = (data as { flashcards?: unknown }).flashcards;
    if (Array.isArray(nested)) {
      return nested as Flashcard[];
    }
  }
  
  // Handle flat array
  if (Array.isArray(data)) {
    return data as Flashcard[];
  }
  
  return [];
}
