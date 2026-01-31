import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import i18n from "@/lib/i18n";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

export type StudentGenerationType = "lecture-notes" | "group-work" | "study-group" | "study-technique" | "glossary" | "flashcards" | "quiz";

interface UseStudentGenerationOptions {
  sessionId: string | null;
  targetLanguage: string;
  setIsGeneratingLectureNotes: (value: boolean) => void;
  setIsGeneratingGroupWork: (value: boolean) => void;
  setIsGeneratingStudyGroup: (value: boolean) => void;
  setIsGeneratingStudyTechnique: (value: boolean) => void;
  setIsGeneratingGlossary: (value: boolean) => void;
  setIsGeneratingFlashcards: (value: boolean) => void;
  setIsGeneratingQuiz: (value: boolean) => void;
  setLectureNotes: (value: string) => void;
  setGroupWork: (value: string) => void;
  setStudyGroup: (value: string) => void;
  setStudyTechnique: (value: string) => void;
  setGlossary: (value: string) => void;
  setFlashcards: (value: Flashcard[]) => void;
  setQuiz: (value: string) => void;
}

export function useStudentGeneration({
  sessionId,
  targetLanguage,
  setIsGeneratingLectureNotes,
  setIsGeneratingGroupWork,
  setIsGeneratingStudyGroup,
  setIsGeneratingStudyTechnique,
  setIsGeneratingGlossary,
  setIsGeneratingFlashcards,
  setIsGeneratingQuiz,
  setLectureNotes,
  setGroupWork,
  setStudyGroup,
  setStudyTechnique,
  setGlossary,
  setFlashcards,
  setQuiz,
}: UseStudentGenerationOptions) {
  // Generic generation function for all three types
  const generateContent = useCallback(async (type: StudentGenerationType) => {
    if (!sessionId) {
      toast({
        title: i18n.t("recording.noTranscription"),
        description: i18n.t("student.recording.noTranscriptionDesc"),
        variant: "destructive",
      });
      return;
    }

    // Set the appropriate generating state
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

    // Content setter function - handles both string and JSON content
    const setContentState = (content: unknown) => {
      if (type === "flashcards") {
        // Parse flashcards from JSON if needed
        let flashcardsData: Flashcard[] = [];
        let data = content;
        
        if (typeof data === "string") {
          try {
            data = JSON.parse(data);
          } catch {
            console.error("Failed to parse flashcards JSON:", content);
          }
        }
        
        // Handle nested structure: { flashcards: [...] }
        if (data && typeof data === "object" && !Array.isArray(data)) {
          const nested = (data as { flashcards?: unknown }).flashcards;
          if (Array.isArray(nested)) {
            flashcardsData = nested as Flashcard[];
          }
        } else if (Array.isArray(data)) {
          flashcardsData = data as Flashcard[];
        }
        
        setFlashcards(flashcardsData);
      } else {
        const setter = {
          "lecture-notes": setLectureNotes,
          "group-work": setGroupWork,
          "study-group": setStudyGroup,
          "study-technique": setStudyTechnique,
          "glossary": setGlossary,
          "quiz": setQuiz,
        }[type];
        setter?.(content as string);
      }
    };

    setGeneratingState(true);

    try {
      // Trigger generation via edge function with specific action
      const { data, error } = await supabase.functions.invoke("process-audio", {
        body: {
          action: `generate-${type}`,
          sessionId,
          persona: "student",
          target_language: targetLanguage,
        },
      });

      if (error) {
        console.error(`❌ Edge function error for ${type}:`, error);
        throw error;
      }

      // Check if edge function returned content directly (sync response)
      const directContent = data?.[columnName];
      if (directContent) {
        setContentState(directContent as string);
        toast({
          title: i18n.t(toastTitleKey),
          description: i18n.t("student.recording.contentGeneratedDesc"),
        });
        return;
      }

      // Poll for results since Make.com writes directly to Supabase
      // The realtime hook will also catch it, but polling gives faster feedback
      const maxAttempts = 90; // 3 minutes total (90 * 2s = 180s)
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
          setContentState(content as string);
          
          toast({
            title: i18n.t(toastTitleKey),
            description: i18n.t("student.recording.contentGeneratedDesc"),
          });
          return;
        }
      }
      
      // If we get here, polling timed out
      console.warn(`⚠️ Timeout waiting for ${type} content`);
      toast({
        title: i18n.t("student.recording.generationTimeout"),
        description: i18n.t("student.recording.generationTimeoutDesc"),
        variant: "destructive",
      });
    } catch (error) {
      console.error(`Error generating ${type}:`, error);
      toast({
        title: i18n.t("errors.unknown_error"),
        variant: "destructive",
      });
    } finally {
      setGeneratingState(false);
    }
  }, [
    sessionId, 
    targetLanguage,
    setIsGeneratingLectureNotes,
    setIsGeneratingGroupWork,
    setIsGeneratingStudyGroup,
    setIsGeneratingStudyTechnique,
    setIsGeneratingGlossary,
    setIsGeneratingFlashcards,
    setIsGeneratingQuiz,
    setLectureNotes,
    setGroupWork,
    setStudyGroup,
    setStudyTechnique,
    setGlossary,
    setFlashcards,
    setQuiz,
  ]);

  // Expose individual generation functions
  const generateLectureNotes = useCallback(() => generateContent("lecture-notes"), [generateContent]);
  const generateGroupWork = useCallback(() => generateContent("group-work"), [generateContent]);
  const generateStudyGroup = useCallback(() => generateContent("study-group"), [generateContent]);
  const generateStudyTechnique = useCallback(() => generateContent("study-technique"), [generateContent]);
  const generateGlossary = useCallback(() => generateContent("glossary"), [generateContent]);
  const generateFlashcards = useCallback(() => generateContent("flashcards"), [generateContent]);
  const generateQuiz = useCallback(() => generateContent("quiz"), [generateContent]);

  return {
    generateLectureNotes,
    generateGroupWork,
    generateStudyGroup,
    generateStudyTechnique,
    generateGlossary,
    generateFlashcards,
    generateQuiz,
  };
}
