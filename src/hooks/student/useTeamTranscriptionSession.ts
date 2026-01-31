import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import i18n from "@/lib/i18n";
import { useAudioCapture } from "./useAudioCapture";
import { useStudentRealtime } from "./useStudentRealtime";
import type { StudentTranscriptEntry } from "./types";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

interface UseTeamTranscriptionSessionOptions {
  teamId: string;
}

/**
 * Hook for managing team transcription sessions.
 * Creates sessions in student_sessions for processing, but saves final results to student_team_sessions.
 */
export function useTeamTranscriptionSession({ teamId }: UseTeamTranscriptionSessionOptions) {
  // Session state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("no");
  
  // Generated content state
  const [transcript, setTranscript] = useState<StudentTranscriptEntry[]>([]);
  const [lectureNotes, setLectureNotes] = useState("");
  const [groupWork, setGroupWork] = useState("");
  const [studyGroup, setStudyGroup] = useState("");
  const [studyTechnique, setStudyTechnique] = useState("");
  const [glossary, setGlossary] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  
  // Generation states
  const [isGeneratingLectureNotes, setIsGeneratingLectureNotes] = useState(false);
  const [isGeneratingGroupWork, setIsGeneratingGroupWork] = useState(false);
  const [isGeneratingStudyGroup, setIsGeneratingStudyGroup] = useState(false);
  const [isGeneratingStudyTechnique, setIsGeneratingStudyTechnique] = useState(false);
  const [isGeneratingGlossary, setIsGeneratingGlossary] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  
  // Save state
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Audio capture
  const audioCapture = useAudioCapture({
    targetLanguage,
    onChunkQueued: () => {},
  });

  // Realtime updates
  useStudentRealtime({
    sessionId,
    speedMode: true,
    isRecording,
    onTranscriptUpdate: setTranscript,
    onLectureNotesUpdate: setLectureNotes,
    onGroupWorkUpdate: setGroupWork,
    onStudyGroupUpdate: setStudyGroup,
    onStudyTechniqueUpdate: setStudyTechnique,
    onGlossaryUpdate: setGlossary,
    onFlashcardsUpdate: setFlashcards,
  });

  // Create session
  const createSession = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(i18n.t("errors.not_authenticated"));

      const { data: profile } = await supabase
        .from("profiles")
        .select("organization_id")
        .eq("user_id", user.id)
        .single();

      const newId = crypto.randomUUID();

      // Create in student_sessions for processing (same pipeline as regular sessions)
      const { data, error } = await supabase
        .from("student_sessions")
        .insert({
          id: newId,
          session_id: newId,
          user_id: user.id,
          organization_id: profile?.organization_id || null,
          title: i18n.t("studyHub.teams.transcription.defaultTitle"),
          status: "draft",
          target_language: targetLanguage,
        })
        .select("id")
        .single();

      if (error) throw error;

      setSessionId(data.id);
      return data.id;
    } catch (error) {
      console.error("Error creating team session:", error);
      toast({
        title: i18n.t("recording.sessionError"),
        description: i18n.t("recording.couldNotCreateSession"),
        variant: "destructive",
      });
      return null;
    }
  }, [targetLanguage]);

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      const newSessionId = await createSession();
      if (!newSessionId) return;

      const success = await audioCapture.startCapture(newSessionId);
      if (!success) throw new Error(i18n.t("recording.captureError"));

      setIsRecording(true);
      setIsPaused(false);
      setTranscript([]);
      setLectureNotes("");
      setGroupWork("");
      setStudyGroup("");
      setStudyTechnique("");
      setGlossary("");
      setFlashcards([]);
      setIsSaved(false);

      toast({
        title: i18n.t("recording.started"),
        description: i18n.t("student.recording.listeningToLecture"),
      });
    } catch (error) {
      console.error("Error starting recording:", error);
      toast({
        title: i18n.t("recording.startError"),
        description: i18n.t("recording.couldNotStart"),
        variant: "destructive",
      });
    }
  }, [createSession, audioCapture]);

  const pauseRecording = useCallback(() => {
    if (!isRecording) return;
    setIsPaused(true);
    audioCapture.pauseCapture();
    toast({
      title: i18n.t("recording.paused"),
      description: i18n.t("recording.pressPlayToContinue"),
    });
  }, [isRecording, audioCapture]);

  const resumeRecording = useCallback(() => {
    if (!isRecording) return;
    setIsPaused(false);
    audioCapture.resumeCapture();
    toast({
      title: i18n.t("recording.resumed"),
      description: i18n.t("recording.listeningAgain"),
    });
  }, [isRecording, audioCapture]);

  const stopRecording = useCallback(() => {
    audioCapture.stopCapture();
    setIsRecording(false);
    setIsPaused(false);
    toast({
      title: i18n.t("recording.stopped"),
      description: i18n.t("student.recording.canGenerateNotes"),
    });
  }, [audioCapture]);

  // Generate content
  const generateContent = useCallback(async (type: string) => {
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
    }[type];

    const columnName = {
      "lecture-notes": "lecture_notes",
      "group-work": "group_work",
      "study-group": "study_group",
      "study-technique": "study_technique",
      "glossary": "glossary",
      "flashcards": "flashcards",
    }[type];

    const setContent = {
      "lecture-notes": setLectureNotes,
      "group-work": setGroupWork,
      "study-group": setStudyGroup,
      "study-technique": setStudyTechnique,
      "glossary": setGlossary,
    }[type];

    setGeneratingState?.(true);

    try {
      const { data, error } = await supabase.functions.invoke("process-audio", {
        body: {
          action: `generate-${type}`,
          sessionId,
          persona: "student",
          target_language: targetLanguage,
        },
      });

      if (error) throw error;

      const directContent = data?.[columnName!];
      if (directContent) {
        if (type === "flashcards") {
          let flashcardsData: Flashcard[] = [];
          let parsed = directContent;
          if (typeof parsed === "string") {
            try { parsed = JSON.parse(parsed); } catch {}
          }
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            const nested = (parsed as { flashcards?: unknown }).flashcards;
            if (Array.isArray(nested)) flashcardsData = nested as Flashcard[];
          } else if (Array.isArray(parsed)) {
            flashcardsData = parsed as Flashcard[];
          }
          setFlashcards(flashcardsData);
        } else {
          setContent?.(directContent);
        }
        toast({
          title: i18n.t(`student.recording.${type.replace("-", "")}Generated`),
          description: i18n.t("student.recording.contentGeneratedDesc"),
        });
        return;
      }

      // Poll for results
      const maxAttempts = 90;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const { data: sessionData } = await supabase
          .from("student_sessions")
          .select(columnName!)
          .eq("id", sessionId)
          .single();

        const content = sessionData?.[columnName as keyof typeof sessionData];
        if (content) {
          if (type === "flashcards") {
            let flashcardsData: Flashcard[] = [];
            let parsed = content;
            if (typeof parsed === "string") {
              try { parsed = JSON.parse(parsed); } catch {}
            }
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              const nested = (parsed as { flashcards?: unknown }).flashcards;
              if (Array.isArray(nested)) flashcardsData = nested as Flashcard[];
            } else if (Array.isArray(parsed)) {
              flashcardsData = parsed as Flashcard[];
            }
            setFlashcards(flashcardsData);
          } else {
            setContent?.(content as string);
          }
          toast({
            title: i18n.t(`student.recording.${type.replace("-", "")}Generated`),
            description: i18n.t("student.recording.contentGeneratedDesc"),
          });
          return;
        }
      }
    } catch (error) {
      console.error(`Error generating ${type}:`, error);
      toast({ title: i18n.t("errors.unknown_error"), variant: "destructive" });
    } finally {
      setGeneratingState?.(false);
    }
  }, [sessionId, targetLanguage]);

  const generateLectureNotes = useCallback(() => generateContent("lecture-notes"), [generateContent]);
  const generateGroupWork = useCallback(() => generateContent("group-work"), [generateContent]);
  const generateStudyGroup = useCallback(() => generateContent("study-group"), [generateContent]);
  const generateStudyTechnique = useCallback(() => generateContent("study-technique"), [generateContent]);
  const generateGlossary = useCallback(() => generateContent("glossary"), [generateContent]);
  const generateFlashcards = useCallback(() => generateContent("flashcards"), [generateContent]);

  // Save to team archive
  const saveToTeamArchive = useCallback(async (title: string) => {
    if (!sessionId || !teamId) {
      toast({
        title: i18n.t("student.error"),
        description: i18n.t("student.noActiveSession"),
        variant: "destructive",
      });
      return false;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(i18n.t("errors.not_authenticated"));

      const transcriptionText = transcript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");

      const { error } = await supabase
        .from("student_team_sessions")
        .insert({
          team_id: teamId,
          created_by: user.id,
          session_id: sessionId,
          title: title || i18n.t("studyHub.teams.transcription.defaultTitle"),
          transcription: transcriptionText || null,
          lecture_notes: lectureNotes || null,
          group_work: groupWork || null,
          study_group: studyGroup || null,
          study_technique: studyTechnique || null,
          glossary: glossary || null,
          flashcards: flashcards.length > 0 ? JSON.stringify(flashcards) : null,
          target_language: targetLanguage,
          status: "saved",
          is_completed: true,
        });

      if (error) throw error;

      setIsSaved(true);
      toast({
        title: i18n.t("studyHub.teams.transcription.saved"),
        description: i18n.t("studyHub.teams.transcription.savedDesc"),
      });
      
      return true;
    } catch (error) {
      console.error("Error saving to team archive:", error);
      toast({
        title: i18n.t("student.error"),
        description: i18n.t("student.couldNotSave"),
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [sessionId, teamId, transcript, lectureNotes, groupWork, studyGroup, studyTechnique, glossary, flashcards, targetLanguage]);

  // Clear session
  const clearSession = useCallback(() => {
    setSessionId(null);
    setIsRecording(false);
    setIsPaused(false);
    setTranscript([]);
    setLectureNotes("");
    setGroupWork("");
    setStudyGroup("");
    setStudyTechnique("");
    setGlossary("");
    setFlashcards([]);
    setIsSaved(false);
  }, []);

  return {
    // State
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
    
    // Setters
    setTargetLanguage,
    setLectureNotes,
    setGroupWork,
    setStudyGroup,
    setStudyTechnique,
    setGlossary,
    
    // Actions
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
  };
}
