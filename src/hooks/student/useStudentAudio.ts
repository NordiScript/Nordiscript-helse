import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import i18n from "@/lib/i18n";
import { useAudioCapture } from "./useAudioCapture";
import type { StudentTranscriptEntry } from "./types";

interface UseStudentAudioOptions {
  targetLanguage: string;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  setIsRecording: (value: boolean) => void;
  setIsPaused: (value: boolean) => void;
  setTranscript: (value: StudentTranscriptEntry[]) => void;
  setLectureNotes: (value: string) => void;
  setGroupWork: (value: string) => void;
  setStudyTechnique: (value: string) => void;
  persistState: () => void;
  isRecording: boolean;
}

export function useStudentAudio({
  targetLanguage,
  sessionId,
  setSessionId,
  setIsRecording,
  setIsPaused,
  setTranscript,
  setLectureNotes,
  setGroupWork,
  setStudyTechnique,
  persistState,
  isRecording,
}: UseStudentAudioOptions) {
  // Audio hook - use our standalone audio capture
  const audioCapture = useAudioCapture({
    targetLanguage,
    onChunkQueued: () => {},
  });

  const createSession = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error(i18n.t("errors.not_authenticated"));
      }

      // Get user's organization
      const { data: profile } = await supabase
        .from("profiles")
        .select("organization_id")
        .eq("user_id", user.id)
        .single();

      // Generate ID to use as both id and session_id
      const newId = crypto.randomUUID();

      // Create a student_sessions entry
      const { data, error } = await supabase
        .from("student_sessions")
        .insert({
          id: newId,
          session_id: newId,
          user_id: user.id,
          organization_id: profile?.organization_id || null,
          title: i18n.t("student.session.defaultTitle"),
          status: "draft",
          target_language: targetLanguage,
        })
        .select("id")
        .single();

      if (error) throw error;

      setSessionId(data.id);
      return data.id;
    } catch (error) {
      console.error("Error creating student session:", error);
      toast({
        title: i18n.t("recording.sessionError"),
        description: i18n.t("recording.couldNotCreateSession"),
        variant: "destructive",
      });
      return null;
    }
  }, [targetLanguage, setSessionId]);

  const startRecording = useCallback(async () => {
    try {
      const newSessionId = await createSession();
      if (!newSessionId) return;

      const success = await audioCapture.startCapture(newSessionId);
      if (!success) {
        throw new Error(i18n.t("recording.captureError"));
      }

      setIsRecording(true);
      setIsPaused(false);
      setTranscript([]);
      setLectureNotes("");
      setGroupWork("");
      setStudyTechnique("");
      
      persistState();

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
  }, [createSession, audioCapture, persistState, setIsRecording, setIsPaused, setTranscript, setLectureNotes, setGroupWork, setStudyTechnique]);

  const pauseRecording = useCallback(() => {
    if (!isRecording) return;
    setIsPaused(true);
    audioCapture.pauseCapture();
    persistState();
    toast({
      title: i18n.t("recording.paused"),
      description: i18n.t("recording.pressPlayToContinue"),
    });
  }, [isRecording, audioCapture, persistState, setIsPaused]);

  const resumeRecording = useCallback(() => {
    if (!isRecording) return;
    setIsPaused(false);
    audioCapture.resumeCapture();
    persistState();
    toast({
      title: i18n.t("recording.resumed"),
      description: i18n.t("recording.listeningAgain"),
    });
  }, [isRecording, audioCapture, persistState, setIsPaused]);

  const stopRecording = useCallback(() => {
    console.log("🛑 [Student] stopRecording called - stopping audio capture");
    audioCapture.stopCapture();
    
    // Update state immediately
    setIsRecording(false);
    setIsPaused(false);
    
    // Clear sessionStorage to prevent stale state
    try {
      sessionStorage.removeItem("student_session_state");
      console.log("🧹 [Student] Cleared session storage after stop");
    } catch (e) {
      console.error("Failed to clear session storage:", e);
    }

    toast({
      title: i18n.t("recording.stopped"),
      description: i18n.t("student.recording.canGenerateNotes"),
    });
  }, [audioCapture, setIsRecording, setIsPaused]);

  // Resume recording from an interrupted session (e.g., after tab switch/page reload)
  const resumeFromInterruption = useCallback(async () => {
    if (!sessionId) {
      console.error("Cannot resume: no sessionId");
      return;
    }

    try {
      const success = await audioCapture.startCapture(sessionId);
      if (!success) {
        throw new Error(i18n.t("recording.captureError"));
      }

      setIsRecording(true);
      setIsPaused(false);
      persistState();

      toast({
        title: i18n.t("recording.resumed"),
        description: i18n.t("student.recording.listeningToLecture"),
      });
    } catch (error) {
      console.error("Error resuming from interruption:", error);
      toast({
        title: i18n.t("recording.startError"),
        description: i18n.t("recording.couldNotStart"),
        variant: "destructive",
      });
    }
  }, [sessionId, audioCapture, persistState, setIsRecording, setIsPaused]);

  return {
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resumeFromInterruption,
  };
}
