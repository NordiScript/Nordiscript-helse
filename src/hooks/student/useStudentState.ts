import { useState, useCallback, useEffect } from "react";
import type { StudentTranscriptEntry } from "./types";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

const STORAGE_KEY = "student_session_state";

interface StoredSessionState {
  sessionId: string | null;
  isRecording: boolean;
  isPaused: boolean;
  lastActiveAt: number;
}

const saveSessionState = (state: StoredSessionState) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Failed to save session state:", e);
  }
};

export interface StudentSessionState {
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  isRecording: boolean;
  setIsRecording: (value: boolean) => void;
  isPaused: boolean;
  setIsPaused: (value: boolean) => void;
  // Privacy-First Mode: When true, uses Web Speech API preview (Speed Mode)
  // When false, uses Deepgram polling (Privacy Mode)
  speedMode: boolean;
  setSpeedMode: (value: boolean) => void;
  isGeneratingLectureNotes: boolean;
  setIsGeneratingLectureNotes: (value: boolean) => void;
  isGeneratingGroupWork: boolean;
  setIsGeneratingGroupWork: (value: boolean) => void;
  isGeneratingStudyGroup: boolean;
  setIsGeneratingStudyGroup: (value: boolean) => void;
  isGeneratingStudyTechnique: boolean;
  setIsGeneratingStudyTechnique: (value: boolean) => void;
  isGeneratingGlossary: boolean;
  setIsGeneratingGlossary: (value: boolean) => void;
  isGeneratingFlashcards: boolean;
  setIsGeneratingFlashcards: (value: boolean) => void;
  isGeneratingQuiz: boolean;
  setIsGeneratingQuiz: (value: boolean) => void;
  lectureNotes: string;
  setLectureNotes: (value: string) => void;
  groupWork: string;
  setGroupWork: (value: string) => void;
  studyGroup: string;
  setStudyGroup: (value: string) => void;
  studyTechnique: string;
  setStudyTechnique: (value: string) => void;
  glossary: string;
  setGlossary: (value: string) => void;
  flashcards: Flashcard[];
  setFlashcards: (value: Flashcard[]) => void;
  quiz: string;
  setQuiz: (value: string) => void;
  transcript: StudentTranscriptEntry[];
  setTranscript: (value: StudentTranscriptEntry[]) => void;
  targetLanguage: string;
  setTargetLanguage: (value: string) => void;
  persistState: () => void;
  clearSession: () => void;
  wasRecordingInterrupted: boolean;
}

export function useStudentState(): StudentSessionState {
  // Always start fresh - no session restoration from storage
  // Sessions are auto-saved to the archive when stopped, so we don't need to resume
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [wasRecordingInterrupted] = useState(false); // No longer used, kept for compatibility
  
  // Privacy-First Mode: Default to speed mode (Web Speech API preview) for user convenience
  const [speedMode, setSpeedMode] = useState(true);
  
  const [isGeneratingLectureNotes, setIsGeneratingLectureNotes] = useState(false);
  const [isGeneratingGroupWork, setIsGeneratingGroupWork] = useState(false);
  const [isGeneratingStudyGroup, setIsGeneratingStudyGroup] = useState(false);
  const [isGeneratingStudyTechnique, setIsGeneratingStudyTechnique] = useState(false);
  const [isGeneratingGlossary, setIsGeneratingGlossary] = useState(false);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [lectureNotes, setLectureNotes] = useState("");
  const [groupWork, setGroupWork] = useState("");
  const [studyGroup, setStudyGroup] = useState("");
  const [studyTechnique, setStudyTechnique] = useState("");
  const [glossary, setGlossary] = useState("");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [quiz, setQuiz] = useState("");
  const [transcript, setTranscript] = useState<StudentTranscriptEntry[]>([]);
  const [targetLanguage, setTargetLanguage] = useState<string>("no");

  // Persist state to sessionStorage with timestamp
  // Only persist if actually recording - don't persist stopped state
  const persistState = useCallback(() => {
    if (isRecording || isPaused) {
      saveSessionState({
        sessionId,
        isRecording,
        isPaused,
        lastActiveAt: Date.now(),
      });
    }
  }, [sessionId, isRecording, isPaused]);

  // Keep session alive while active
  useEffect(() => {
    if (!sessionId || (!isRecording && !isPaused)) return;
    
    const keepAliveInterval = setInterval(() => {
      saveSessionState({
        sessionId,
        isRecording,
        isPaused,
        lastActiveAt: Date.now(),
      });
    }, 10000); // Update every 10 seconds
    
    return () => clearInterval(keepAliveInterval);
  }, [sessionId, isRecording, isPaused]);

  // Clear session and storage when session is completed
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
    setQuiz("");
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    sessionId,
    setSessionId,
    isRecording,
    setIsRecording,
    isPaused,
    setIsPaused,
    speedMode,
    setSpeedMode,
    isGeneratingLectureNotes,
    setIsGeneratingLectureNotes,
    isGeneratingGroupWork,
    setIsGeneratingGroupWork,
    isGeneratingStudyGroup,
    setIsGeneratingStudyGroup,
    isGeneratingStudyTechnique,
    setIsGeneratingStudyTechnique,
    isGeneratingGlossary,
    setIsGeneratingGlossary,
    isGeneratingFlashcards,
    setIsGeneratingFlashcards,
    isGeneratingQuiz,
    setIsGeneratingQuiz,
    lectureNotes,
    setLectureNotes,
    groupWork,
    setGroupWork,
    studyGroup,
    setStudyGroup,
    studyTechnique,
    setStudyTechnique,
    glossary,
    setGlossary,
    flashcards,
    setFlashcards,
    quiz,
    setQuiz,
    transcript,
    setTranscript,
    targetLanguage,
    setTargetLanguage,
    persistState,
    clearSession,
    wasRecordingInterrupted,
  };
}
