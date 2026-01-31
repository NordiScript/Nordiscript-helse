import { useState, useEffect, useMemo } from "react";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";
import type { NoteContentType } from "@/components/student/NoteTypeSelector";

interface SessionData {
  title?: string | null;
  subject_name?: string | null;
  theme_id?: string | null;
  note_type?: string | null;
  lecture_notes?: string | null;
  group_work?: string | null;
  study_group?: string | null;
  study_technique?: string | null;
  glossary?: string | null;
  flashcards?: unknown;
  quiz?: string | null;
}

export function useSessionLocalState(session: SessionData | undefined) {
  // Local state for content (allows immediate UI updates after generation)
  const [localLectureNotes, setLocalLectureNotes] = useState<string | null>(null);
  const [localGroupWork, setLocalGroupWork] = useState<string | null>(null);
  const [localStudyGroup, setLocalStudyGroup] = useState<string | null>(null);
  const [localStudyTechnique, setLocalStudyTechnique] = useState<string | null>(null);
  const [localGlossary, setLocalGlossary] = useState<string | null>(null);
  const [localFlashcards, setLocalFlashcards] = useState<Flashcard[] | null>(null);
  const [localQuiz, setLocalQuiz] = useState<string | null>(null);
  const [localTitle, setLocalTitle] = useState<string | null>(null);
  const [localSubjectName, setLocalSubjectName] = useState<string | null>(null);
  const [localThemeId, setLocalThemeId] = useState<string | null | undefined>(undefined);
  const [localNoteTypes, setLocalNoteTypes] = useState<string[] | null>(null);

  // Reset local state when session changes
  useEffect(() => {
    if (session) {
      setLocalLectureNotes(null);
      setLocalGroupWork(null);
      setLocalStudyGroup(null);
      setLocalStudyTechnique(null);
      setLocalGlossary(null);
      setLocalFlashcards(null);
      setLocalQuiz(null);
      setLocalTitle(null);
      setLocalSubjectName(null);
      setLocalThemeId(undefined);
      setLocalNoteTypes(null);
    }
  }, [session?.title]); // Only reset on session change, not every field change

  // Parse note types from session
  const parseNoteTypes = (): NoteContentType[] => {
    if (localNoteTypes) return localNoteTypes as NoteContentType[];
    const noteType = session?.note_type;
    if (!noteType) return [];
    if (typeof noteType === 'string') {
      return noteType.split(',').map(t => t.trim()).filter(Boolean) as NoteContentType[];
    }
    return [];
  };

  // Parse flashcards from session data
  const parseFlashcardsFromSession = (): Flashcard[] => {
    if (localFlashcards) return localFlashcards;
    if (!session?.flashcards) return [];
    
    let data = session.flashcards;
    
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
        return nested as unknown as Flashcard[];
      }
    }
    
    // Handle flat array
    if (Array.isArray(data)) return data as unknown as Flashcard[];
    
    return [];
  };

  // Use local state if available, otherwise fall back to session data
  const lectureNotes = localLectureNotes ?? session?.lecture_notes ?? "";
  const groupWork = localGroupWork ?? session?.group_work ?? "";
  const studyGroup = localStudyGroup ?? session?.study_group ?? "";
  const studyTechnique = localStudyTechnique ?? session?.study_technique ?? "";
  const glossary = localGlossary ?? session?.glossary ?? "";
  const sessionTitle = localTitle ?? session?.title ?? "";
  const subjectName = localSubjectName ?? session?.subject_name ?? "";
  const themeId = localThemeId !== undefined ? localThemeId : (session?.theme_id ?? null);
  const noteTypes = parseNoteTypes();
  const flashcards = parseFlashcardsFromSession();
  const quiz = localQuiz ?? session?.quiz ?? "";

  return {
    // Computed values (merged local + session)
    lectureNotes,
    groupWork,
    studyGroup,
    studyTechnique,
    glossary,
    sessionTitle,
    subjectName,
    themeId,
    noteTypes,
    flashcards,
    quiz,
    
    // Local state (for reading in components)
    localLectureNotes,
    localGroupWork,
    localStudyGroup,
    localStudyTechnique,
    localGlossary,
    localFlashcards,
    localQuiz,
    localTitle,
    localSubjectName,
    localThemeId,
    localNoteTypes,
    
    // Setters (for update handlers)
    setLocalLectureNotes,
    setLocalGroupWork,
    setLocalStudyGroup,
    setLocalStudyTechnique,
    setLocalGlossary,
    setLocalFlashcards,
    setLocalQuiz,
    setLocalTitle,
    setLocalSubjectName,
    setLocalThemeId,
    setLocalNoteTypes,
  };
}
