import { useStudentState } from "./student/useStudentState";
import { useStudentAudio } from "./student/useStudentAudio";
import { useStudentGeneration } from "./student/useStudentGeneration";
import { useStudentRealtime } from "./student/useStudentRealtime";

/**
 * Main hook for student session management.
 * Composes smaller focused hooks for state, audio, and content generation.
 */
export const useStudentSession = () => {
  // State management
  const state = useStudentState();

  // Realtime subscriptions - same pattern as meeting notes
  // Pass speedMode to control whether Deepgram polling should update UI
  useStudentRealtime({
    sessionId: state.sessionId,
    speedMode: state.speedMode,
    isRecording: state.isRecording,
    onTranscriptUpdate: state.setTranscript,
    onLectureNotesUpdate: state.setLectureNotes,
    onGroupWorkUpdate: state.setGroupWork,
    onStudyGroupUpdate: state.setStudyGroup,
    onStudyTechniqueUpdate: state.setStudyTechnique,
    onGlossaryUpdate: state.setGlossary,
    onFlashcardsUpdate: state.setFlashcards,
  });

  // Audio capture and recording controls
  const audio = useStudentAudio({
    targetLanguage: state.targetLanguage,
    sessionId: state.sessionId,
    setSessionId: state.setSessionId,
    setIsRecording: state.setIsRecording,
    setIsPaused: state.setIsPaused,
    setTranscript: state.setTranscript,
    setLectureNotes: state.setLectureNotes,
    setGroupWork: state.setGroupWork,
    setStudyTechnique: state.setStudyTechnique,
    persistState: state.persistState,
    isRecording: state.isRecording,
  });

  // Content generation (lecture notes, group work, study group, study technique, glossary, quiz)
  const generation = useStudentGeneration({
    sessionId: state.sessionId,
    targetLanguage: state.targetLanguage,
    setIsGeneratingLectureNotes: state.setIsGeneratingLectureNotes,
    setIsGeneratingGroupWork: state.setIsGeneratingGroupWork,
    setIsGeneratingStudyGroup: state.setIsGeneratingStudyGroup,
    setIsGeneratingStudyTechnique: state.setIsGeneratingStudyTechnique,
    setIsGeneratingGlossary: state.setIsGeneratingGlossary,
    setIsGeneratingFlashcards: state.setIsGeneratingFlashcards,
    setIsGeneratingQuiz: state.setIsGeneratingQuiz,
    setLectureNotes: state.setLectureNotes,
    setGroupWork: state.setGroupWork,
    setStudyGroup: state.setStudyGroup,
    setStudyTechnique: state.setStudyTechnique,
    setGlossary: state.setGlossary,
    setFlashcards: state.setFlashcards,
    setQuiz: state.setQuiz,
  });

  return {
    // State
    sessionId: state.sessionId,
    isRecording: state.isRecording,
    isPaused: state.isPaused,
    speedMode: state.speedMode,
    transcript: state.transcript,
    isGeneratingLectureNotes: state.isGeneratingLectureNotes,
    isGeneratingGroupWork: state.isGeneratingGroupWork,
    isGeneratingStudyGroup: state.isGeneratingStudyGroup,
    isGeneratingStudyTechnique: state.isGeneratingStudyTechnique,
    isGeneratingGlossary: state.isGeneratingGlossary,
    isGeneratingFlashcards: state.isGeneratingFlashcards,
    isGeneratingQuiz: state.isGeneratingQuiz,
    lectureNotes: state.lectureNotes,
    groupWork: state.groupWork,
    studyGroup: state.studyGroup,
    studyTechnique: state.studyTechnique,
    glossary: state.glossary,
    flashcards: state.flashcards,
    quiz: state.quiz,
    targetLanguage: state.targetLanguage,
    wasRecordingInterrupted: state.wasRecordingInterrupted,
    
    // State setters
    setLectureNotes: state.setLectureNotes,
    setGroupWork: state.setGroupWork,
    setStudyGroup: state.setStudyGroup,
    setStudyTechnique: state.setStudyTechnique,
    setGlossary: state.setGlossary,
    setFlashcards: state.setFlashcards,
    setQuiz: state.setQuiz,
    setTargetLanguage: state.setTargetLanguage,
    setSpeedMode: state.setSpeedMode,
    
    // Audio controls
    startRecording: audio.startRecording,
    pauseRecording: audio.pauseRecording,
    resumeRecording: audio.resumeRecording,
    stopRecording: audio.stopRecording,
    resumeFromInterruption: audio.resumeFromInterruption,
    
    // Generation
    generateLectureNotes: generation.generateLectureNotes,
    generateGroupWork: generation.generateGroupWork,
    generateStudyGroup: generation.generateStudyGroup,
    generateStudyTechnique: generation.generateStudyTechnique,
    generateGlossary: generation.generateGlossary,
    generateFlashcards: generation.generateFlashcards,
    generateQuiz: generation.generateQuiz,
    
    // Session management
    clearSession: state.clearSession,
  };
};
