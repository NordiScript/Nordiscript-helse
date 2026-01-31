import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { StudentGenerationType } from "./useArchivedSessionGeneration";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

interface UseSessionContentUpdatesProps {
  sessionId: string | undefined;
  setLocalLectureNotes: (v: string | null) => void;
  setLocalGroupWork: (v: string | null) => void;
  setLocalStudyGroup: (v: string | null) => void;
  setLocalStudyTechnique: (v: string | null) => void;
  setLocalGlossary: (v: string | null) => void;
  setLocalFlashcards: (v: Flashcard[] | null) => void;
  setLocalQuiz: (v: string | null) => void;
  setLocalTitle: (v: string | null) => void;
  setLocalSubjectName: (v: string | null) => void;
  setLocalThemeId: (v: string | null | undefined) => void;
  setLocalNoteTypes: (v: string[] | null) => void;
}

export function useSessionContentUpdates({
  sessionId,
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
}: UseSessionContentUpdatesProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Handler for when generation completes - update local state AND save to database
  const handleContentUpdate = useCallback(async (type: StudentGenerationType, content: string) => {
    switch (type) {
      case "lecture-notes":
        setLocalLectureNotes(content);
        break;
      case "group-work":
        setLocalGroupWork(content);
        break;
      case "study-group":
        setLocalStudyGroup(content);
        break;
      case "study-technique":
        setLocalStudyTechnique(content);
        break;
      case "glossary":
        setLocalGlossary(content);
        break;
    }
    
    if (sessionId) {
      const columnName = {
        "lecture-notes": "lecture_notes",
        "group-work": "group_work",
        "study-group": "study_group",
        "study-technique": "study_technique",
        "glossary": "glossary",
      }[type];
      
      if (columnName) {
        const { error } = await supabase.from("student_sessions").update({
          [columnName]: content,
          updated_at: new Date().toISOString(),
        }).eq("id", sessionId);
        
        if (error) {
          console.error(`Failed to save ${type}:`, error);
          toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
        }
      }
    }
    
    queryClient.invalidateQueries({ queryKey: ["student-session", sessionId] });
  }, [sessionId, queryClient, t, setLocalLectureNotes, setLocalGroupWork, setLocalStudyGroup, setLocalStudyTechnique, setLocalGlossary]);

  // Handler for flashcards update
  const handleFlashcardsUpdate = useCallback(async (flashcards: Flashcard[]) => {
    setLocalFlashcards(flashcards);
    
    if (sessionId) {
      const { error } = await supabase.from("student_sessions").update({
        flashcards: JSON.stringify(flashcards),
        updated_at: new Date().toISOString(),
      }).eq("id", sessionId);
      
      if (error) {
        console.error("Failed to save flashcards:", error);
        toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
      }
    }
    
    queryClient.invalidateQueries({ queryKey: ["student-session", sessionId] });
  }, [sessionId, queryClient, t, setLocalFlashcards]);

  // Handler for quiz update
  const handleQuizUpdate = useCallback(async (quiz: string) => {
    setLocalQuiz(quiz);
    
    if (sessionId) {
      const { error } = await supabase.from("student_sessions").update({
        quiz: quiz,
        updated_at: new Date().toISOString(),
      }).eq("id", sessionId);
      
      if (error) {
        console.error("Failed to save quiz:", error);
        toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
      }
    }
    
    queryClient.invalidateQueries({ queryKey: ["student-session", sessionId] });
  }, [sessionId, queryClient, t, setLocalQuiz]);

  // Individual field update handlers
  const handleUpdateLectureNotes = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalLectureNotes(value);
    const { error } = await supabase.from("student_sessions").update({ 
      lecture_notes: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
  }, [sessionId, t, setLocalLectureNotes]);

  const handleUpdateGroupWork = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalGroupWork(value);
    const { error } = await supabase.from("student_sessions").update({ 
      group_work: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
  }, [sessionId, t, setLocalGroupWork]);

  const handleUpdateStudyGroup = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalStudyGroup(value);
    const { error } = await supabase.from("student_sessions").update({ 
      study_group: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
  }, [sessionId, t, setLocalStudyGroup]);

  const handleUpdateStudyTechnique = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalStudyTechnique(value);
    const { error } = await supabase.from("student_sessions").update({ 
      study_technique: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
  }, [sessionId, t, setLocalStudyTechnique]);

  const handleUpdateGlossary = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalGlossary(value);
    const { error } = await supabase.from("student_sessions").update({ 
      glossary: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
  }, [sessionId, t, setLocalGlossary]);

  const handleUpdateTitle = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalTitle(value);
    const { error } = await supabase.from("student_sessions").update({ 
      title: value, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    else queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
  }, [sessionId, t, queryClient, setLocalTitle]);

  const handleUpdateSubjectName = useCallback(async (value: string) => {
    if (!sessionId) return;
    setLocalSubjectName(value);
    setLocalThemeId(null);
    const { error } = await supabase.from("student_sessions").update({ 
      subject_name: value, 
      theme_id: null,
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    else {
      queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["student-subjects"] });
    }
  }, [sessionId, t, queryClient, setLocalSubjectName, setLocalThemeId]);

  const handleUpdateThemeId = useCallback(async (newThemeId: string | null) => {
    if (!sessionId) return;
    setLocalThemeId(newThemeId);
    const { error } = await supabase.from("student_sessions").update({ 
      theme_id: newThemeId, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    else queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
  }, [sessionId, t, queryClient, setLocalThemeId]);

  const handleUpdateNoteTypes = useCallback(async (types: string[]) => {
    if (!sessionId) return;
    setLocalNoteTypes(types);
    const noteTypeValue = types.join(',');
    const { error } = await supabase.from("student_sessions").update({ 
      note_type: noteTypeValue, 
      updated_at: new Date().toISOString() 
    }).eq("id", sessionId);
    if (error) toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    else queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
  }, [sessionId, t, queryClient, setLocalNoteTypes]);

  return {
    handleContentUpdate,
    handleFlashcardsUpdate,
    handleQuizUpdate,
    handleUpdateLectureNotes,
    handleUpdateGroupWork,
    handleUpdateStudyGroup,
    handleUpdateStudyTechnique,
    handleUpdateGlossary,
    handleUpdateTitle,
    handleUpdateSubjectName,
    handleUpdateThemeId,
    handleUpdateNoteTypes,
  };
}
