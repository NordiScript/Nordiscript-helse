import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { StudentHeaderControls } from "@/components/student/StudentHeaderControls";
import { StudentSessionNavigation } from "@/components/student/StudentSessionNavigation";
import { useStudentSession } from "@/hooks/useStudentSession";
import { useStudentAutoSave } from "@/hooks/student/useStudentAutoSave";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useLanguagePackage } from "@/hooks/useLanguagePackage";
import { useTranscriptionCountdown } from "@/hooks/useTranscriptionCountdown";
import { useDocumentUpload } from "@/hooks/student/useDocumentUpload";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { supabase } from "@/integrations/supabase/client";
import { WeeklyGameButton } from "@/components/student/WeeklyGameButton";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";
import { useNewSessionState } from "@/hooks/student/useNewSessionState";
import type { NoteContentType } from "@/components/student/NoteTypeSelector";

const NewStudentSession = () => {
  const { t } = useTranslation();
  const { organization } = useUserProfile();
  const { hasLanguagePackage } = useLanguagePackage(organization?.id);
  const { requestWakeLock, releaseWakeLock } = useWakeLock();
  const { setLeftContent } = useHeader();
  const { countdownSeconds, isCountingDown, startCountdown } = useTranscriptionCountdown();
  const { subjects: managedSubjects } = useStudentSubjectsManagement();
  
  const {
    sessionId, isRecording, isPaused, transcript,
    isGeneratingLectureNotes, isGeneratingGroupWork, isGeneratingStudyGroup,
    isGeneratingStudyTechnique, isGeneratingGlossary,
    lectureNotes, groupWork, studyGroup, studyTechnique, glossary, targetLanguage,
    setLectureNotes, setGroupWork, setStudyGroup, setStudyTechnique, setGlossary, setTargetLanguage,
    startRecording, pauseRecording, resumeRecording, stopRecording,
    generateLectureNotes, generateGroupWork, generateStudyGroup, generateStudyTechnique, generateGlossary,
    clearSession,
  } = useStudentSession();

  const { documents, isUploading, isExtracting, uploadDocument, removeDocument, addExistingDocument } = useDocumentUpload({
    sessionId,
  });

  const hadActiveSessionRef = useRef(false);
  const [activeTab, setActiveTab] = useState("lectureNotes");

  // Session state management hook
  const sessionState = useNewSessionState({
    sessionId, transcript, lectureNotes, groupWork, studyGroup, studyTechnique, glossary,
    clearSession, managedSubjects,
  });

  // UI state for copy/print/edit status
  const [lectureNotesCopied, setLectureNotesCopied] = useState(false);
  const [lectureNotesPrinted, setLectureNotesPrinted] = useState(false);
  const [lectureNotesEdited, setLectureNotesEdited] = useState(false);
  const [groupWorkCopied, setGroupWorkCopied] = useState(false);
  const [groupWorkPrinted, setGroupWorkPrinted] = useState(false);
  const [groupWorkEdited, setGroupWorkEdited] = useState(false);
  const [studyGroupCopied, setStudyGroupCopied] = useState(false);
  const [studyGroupPrinted, setStudyGroupPrinted] = useState(false);
  const [studyGroupEdited, setStudyGroupEdited] = useState(false);
  const [studyTechniqueCopied, setStudyTechniqueCopied] = useState(false);
  const [studyTechniquePrinted, setStudyTechniquePrinted] = useState(false);
  const [studyTechniqueEdited, setStudyTechniqueEdited] = useState(false);
  const [glossaryCopied, setGlossaryCopied] = useState(false);
  const [glossaryPrinted, setGlossaryPrinted] = useState(false);
  const [glossaryEdited, setGlossaryEdited] = useState(false);

  const isSessionActive = isRecording || isPaused;
  const isRecordingComplete = !isRecording && !isPaused && sessionId !== null;
  const hasTranscript = transcript.length > 0;
  const areTabsDisabled = isRecording || isPaused;

  const hasLectureNotesContent = !!lectureNotes?.trim();
  const hasGroupWorkContent = !!groupWork?.trim();
  const hasStudyGroupContent = !!studyGroup?.trim();
  const hasStudyTechniqueContent = !!studyTechnique?.trim();
  const hasGlossaryContent = !!glossary?.trim();
  const hasFlashcardsContent = false;

  useStudentAutoSave({
    sessionId, title: sessionState.lectureTitle, subjectName: sessionState.subjectName,
    themeId: sessionState.themeId, noteTypes: sessionState.noteTypes,
    lectureNotes, groupWork, studyGroup, studyTechnique, glossary, transcript,
  });

  const handleStopRecording = useCallback(async () => {
    const currentSessionId = sessionId;
    const currentTranscript = transcript;
    stopRecording();
    startCountdown();
    
    if (currentSessionId && currentTranscript.length > 0) {
      try {
        const transcriptionText = currentTranscript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");
        await supabase.from("student_sessions").update({
          status: "saved", transcription: transcriptionText, updated_at: new Date().toISOString(),
        }).eq("id", currentSessionId);
      } catch (error) {
        console.error("Error auto-saving on stop:", error);
      }
    }
  }, [sessionId, transcript, stopRecording, startCountdown]);

  // Header controls
  useEffect(() => {
    setLeftContent(
      <StudentHeaderControls 
        isRecording={isRecording} isPaused={isPaused} targetLanguage={targetLanguage}
        hasLanguagePackage={hasLanguagePackage} onTargetLanguageChange={setTargetLanguage}
        onStart={startRecording} onPause={pauseRecording} onResume={resumeRecording} onStop={handleStopRecording}
      />
    );
    return () => setLeftContent(null);
  }, [isRecording, isPaused, targetLanguage, hasLanguagePackage, setTargetLanguage, startRecording, pauseRecording, resumeRecording, handleStopRecording, setLeftContent]);

  // Wake lock management
  useEffect(() => {
    if (isSessionActive && !hadActiveSessionRef.current) requestWakeLock();
    else if (!isSessionActive && hadActiveSessionRef.current) releaseWakeLock();
    hadActiveSessionRef.current = isSessionActive;
  }, [isSessionActive, requestWakeLock, releaseWakeLock]);

  return (
    <VerificationGuard>
      <div className="flex flex-col h-[calc(100vh-6rem)]">
        <div className="flex-1 min-h-0 rounded-md bg-card flex flex-col overflow-y-auto">
          <StudentSessionNavigation 
            activeTab={activeTab} setActiveTab={setActiveTab} areTabsDisabled={areTabsDisabled}
            hasLectureNotesContent={hasLectureNotesContent} hasGroupWorkContent={hasGroupWorkContent}
            hasStudyGroupContent={hasStudyGroupContent} hasStudyTechniqueContent={hasStudyTechniqueContent} 
            hasGlossaryContent={hasGlossaryContent} hasFlashcardsContent={hasFlashcardsContent}
            isTranscribing={isRecording}
            lectureNotesProps={{
              lectureNotes: lectureNotes || "", isGenerating: isGeneratingLectureNotes, isRecording, isPaused, isRecordingComplete, hasTranscript,
              notesCopied: lectureNotesCopied, onNotesCopied: () => setLectureNotesCopied(true),
              onNotesPrinted: () => setLectureNotesPrinted(true),
              onNotesChange: (value) => { setLectureNotes(value); setLectureNotesEdited(true); },
              onGenerateSummary: generateLectureNotes,
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument, onSelectFromLibrary: addExistingDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            groupWorkProps={{
              groupWorkNotes: groupWork || "", isGenerating: isGeneratingGroupWork, isRecording, isPaused, isRecordingComplete, hasTranscript,
              notesCopied: groupWorkCopied, onNotesCopied: () => setGroupWorkCopied(true),
              onNotesPrinted: () => setGroupWorkPrinted(true),
              onNotesChange: (value) => { setGroupWork(value); setGroupWorkEdited(true); },
              onGenerateSummary: generateGroupWork,
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            studyGroupProps={{
              studyGroupNotes: studyGroup || "", isGenerating: isGeneratingStudyGroup, isRecording, isPaused, isRecordingComplete, hasTranscript,
              notesCopied: studyGroupCopied, onNotesCopied: () => setStudyGroupCopied(true),
              onNotesPrinted: () => setStudyGroupPrinted(true),
              onNotesChange: (value) => { setStudyGroup(value); setStudyGroupEdited(true); },
              onGenerateSummary: generateStudyGroup,
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            studyTechniqueProps={{
              studyTechnique: studyTechnique || "", isGenerating: isGeneratingStudyTechnique, isRecording, isPaused, isRecordingComplete, hasTranscript,
              techniquesCopied: studyTechniqueCopied, onTechniquesCopied: () => setStudyTechniqueCopied(true),
              onTechniquesPrinted: () => setStudyTechniquePrinted(true),
              onTechniquesChange: (value) => { setStudyTechnique(value); setStudyTechniqueEdited(true); },
              onGenerateSummary: generateStudyTechnique,
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            glossaryProps={{
              glossary: glossary || "", isGenerating: isGeneratingGlossary, isRecording, isPaused, isRecordingComplete, hasTranscript,
              glossaryCopied, onGlossaryCopied: () => setGlossaryCopied(true),
              onGlossaryPrinted: () => setGlossaryPrinted(true),
              onGlossaryChange: (value) => { setGlossary(value); setGlossaryEdited(true); },
              onGenerateGlossary: generateGlossary,
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            flashcardsProps={{
              flashcards: [], isGenerating: false, isRecording, isPaused, isRecordingComplete, hasTranscript,
              onGenerateFlashcards: () => {},
              sessionTitle: sessionState.lectureTitle, onSessionTitleChange: sessionState.setLectureTitle,
              subjectName: sessionState.subjectName, subjectId: sessionState.subjectId, onSubjectNameChange: sessionState.setSubjectName,
              themeId: sessionState.themeId, onThemeIdChange: sessionState.setThemeId,
              noteTypes: sessionState.noteTypes as NoteContentType[], 
              onNoteTypesChange: sessionState.setNoteTypes as (types: NoteContentType[]) => void,
              countdownSeconds, isCountingDown, documents, isUploading, isExtracting,
              onUploadDocument: uploadDocument, onRemoveDocument: removeDocument,
              showSaveButton: !!sessionId, onSave: sessionState.handleQuickSave, isSaving: sessionState.isSaving, isSaved: sessionState.isQuickSaved,
            }}
            completionProps={{
              hasLectureNotes: hasLectureNotesContent, hasGroupWork: hasGroupWorkContent, hasStudyGroup: hasStudyGroupContent,
              hasStudyTechnique: hasStudyTechniqueContent, hasGlossary: hasGlossaryContent, hasFlashcards: hasFlashcardsContent,
              lectureNotesCopied, lectureNotesPrinted, lectureNotesEdited, groupWorkCopied, groupWorkPrinted, groupWorkEdited,
              studyGroupCopied, studyGroupPrinted, studyGroupEdited,
              studyTechniqueCopied, studyTechniquePrinted, studyTechniqueEdited, glossaryCopied, glossaryPrinted, glossaryEdited,
              isCompleting: sessionState.isCompleting, isSaving: sessionState.isSaving, 
              onEndSession: sessionState.handleEndSession, onSaveForLater: sessionState.handleSaveForLater,
            }}
          />
        </div>
      </div>
      <WeeklyGameButton />
    </VerificationGuard>
  );
};

export default NewStudentSession;
