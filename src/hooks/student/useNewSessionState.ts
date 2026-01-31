import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { StudentTranscriptEntry } from "./types";

interface UseNewSessionStateProps {
  sessionId: string | null;
  transcript: StudentTranscriptEntry[];
  lectureNotes: string;
  groupWork: string;
  studyGroup: string;
  studyTechnique: string;
  glossary: string;
  clearSession: () => void;
  managedSubjects: Array<{ id: string; name: string }>;
}

export function useNewSessionState({
  sessionId,
  transcript,
  lectureNotes,
  groupWork,
  studyGroup,
  studyTechnique,
  glossary,
  clearSession,
  managedSubjects,
}: UseNewSessionStateProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Session metadata
  const [lectureTitle, setLectureTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [subjectId, setSubjectId] = useState<string | undefined>(undefined);
  const [themeId, setThemeId] = useState<string | null>(null);
  const [noteTypes, setNoteTypes] = useState<string[]>([]);
  
  // UI state
  const [isCompleting, setIsCompleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isQuickSaved, setIsQuickSaved] = useState(false);

  // Sync subjectId when subjectName changes
  useEffect(() => {
    if (subjectName) {
      const found = managedSubjects.find(s => s.name === subjectName);
      setSubjectId(found?.id);
      setThemeId(null);
    } else {
      setSubjectId(undefined);
      setThemeId(null);
    }
  }, [subjectName, managedSubjects]);

  const handleSaveForLater = useCallback(async () => {
    if (!sessionId) {
      toast({ title: t('student.error'), description: t('student.noActiveSession'), variant: "destructive" });
      return;
    }
    if (!lectureTitle.trim()) {
      toast({ title: t('student.error'), description: t('student.titleRequired'), variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      const transcriptionText = transcript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");
      const { error } = await supabase.from("student_sessions").update({ 
        is_completed: false, 
        status: "saved", 
        title: lectureTitle || null,
        subject_name: subjectName || null,
        theme_id: themeId || null,
        note_type: noteTypes.join(','),
        lecture_notes: lectureNotes || null, 
        group_work: groupWork || null,
        study_group: studyGroup || null, 
        study_technique: studyTechnique || null, 
        glossary: glossary || null, 
        transcription: transcriptionText || null, 
        updated_at: new Date().toISOString(),
      }).eq("id", sessionId);
      if (error) throw error;
      toast({ title: t('student.sessionSaved'), description: t('student.sessionSavedDesc') });
      clearSession();
      navigate("/student/dashboard/archive");
    } catch (error) {
      console.error("Error saving session:", error);
      toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }, [sessionId, lectureTitle, subjectName, themeId, noteTypes, lectureNotes, groupWork, studyGroup, studyTechnique, glossary, transcript, t, clearSession, navigate]);

  const handleQuickSave = useCallback(async () => {
    if (!sessionId) {
      toast({ title: t('student.error'), description: t('student.noActiveSession'), variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      const transcriptionText = transcript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");
      const { error } = await supabase.from("student_sessions").update({ 
        is_completed: false, 
        status: "saved", 
        title: lectureTitle || null,
        subject_name: subjectName || null,
        theme_id: themeId || null,
        note_type: noteTypes.join(',') || null,
        lecture_notes: lectureNotes || null, 
        group_work: groupWork || null,
        study_group: studyGroup || null, 
        study_technique: studyTechnique || null, 
        glossary: glossary || null, 
        transcription: transcriptionText || null, 
        updated_at: new Date().toISOString(),
      }).eq("id", sessionId);
      if (error) throw error;
      setIsQuickSaved(true);
      toast({ title: t('student.sessionSaved'), description: t('student.sessionSavedDesc') });
      setTimeout(() => setIsQuickSaved(false), 2000);
    } catch (error) {
      console.error("Error quick saving session:", error);
      toast({ title: t('student.error'), description: t('student.couldNotSave'), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  }, [sessionId, lectureTitle, subjectName, themeId, noteTypes, lectureNotes, groupWork, studyGroup, studyTechnique, glossary, transcript, t]);

  const handleEndSession = useCallback(async () => {
    if (!sessionId) {
      toast({ title: t('student.error'), description: t('student.noActiveSession'), variant: "destructive" });
      return;
    }
    if (!lectureTitle.trim()) {
      toast({ title: t('student.error'), description: t('student.titleRequired'), variant: "destructive" });
      return;
    }
    setIsCompleting(true);
    try {
      const transcriptionText = transcript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");
      const { error } = await supabase.from("student_sessions").update({ 
        is_completed: true, 
        status: "completed", 
        title: lectureTitle || null,
        subject_name: subjectName || null,
        theme_id: themeId || null,
        note_type: noteTypes.join(','),
        lecture_notes: lectureNotes || null, 
        group_work: groupWork || null,
        study_group: studyGroup || null, 
        study_technique: studyTechnique || null, 
        glossary: glossary || null, 
        transcription: transcriptionText || null, 
        updated_at: new Date().toISOString(),
      }).eq("id", sessionId);
      if (error) throw error;
      toast({ title: t('student.sessionEnded'), description: t('student.sessionEndedDesc') });
      clearSession();
      navigate("/student/dashboard");
    } catch (error) {
      console.error("Error completing session:", error);
      toast({ title: t('student.error'), description: t('student.couldNotEnd'), variant: "destructive" });
    } finally {
      setIsCompleting(false);
    }
  }, [sessionId, lectureTitle, subjectName, themeId, noteTypes, lectureNotes, groupWork, studyGroup, studyTechnique, glossary, transcript, t, clearSession, navigate]);

  return {
    // State
    lectureTitle,
    setLectureTitle,
    subjectName,
    setSubjectName,
    subjectId,
    themeId,
    setThemeId,
    noteTypes,
    setNoteTypes,
    isCompleting,
    isSaving,
    isQuickSaved,
    
    // Actions
    handleSaveForLater,
    handleQuickSave,
    handleEndSession,
  };
}
