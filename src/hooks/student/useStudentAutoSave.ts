import { useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const AUTO_SAVE_DELAY_MS = 3000;

interface TranscriptEntry {
  speaker: string;
  text: string;
}

interface UseStudentAutoSaveProps {
  sessionId: string | null;
  title?: string;
  subjectName?: string;
  themeId?: string | null;
  noteTypes?: string[];
  lectureNotes: string | null;
  groupWork: string | null;
  studyGroup: string | null;
  studyTechnique: string | null;
  glossary: string | null;
  transcript: TranscriptEntry[];
}

export const useStudentAutoSave = ({
  sessionId,
  title,
  subjectName,
  themeId,
  noteTypes,
  lectureNotes,
  groupWork,
  studyGroup,
  studyTechnique,
  glossary,
  transcript,
}: UseStudentAutoSaveProps) => {
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedDataRef = useRef<string>("");

  useEffect(() => {
    if (!sessionId) return;

    const hasContent = title || lectureNotes || groupWork || studyGroup || studyTechnique || glossary || transcript.length > 0;
    if (!hasContent) return;

    const currentData = JSON.stringify({
      title,
      subjectName,
      themeId,
      noteTypes,
      lectureNotes,
      groupWork,
      studyGroup,
      studyTechnique,
      glossary,
      transcriptLength: transcript.length,
    });

    if (currentData === lastSavedDataRef.current) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const transcriptionText = transcript.map(entry => `${entry.speaker}: ${entry.text}`).join("\n");
        
        const { error } = await supabase
          .from("student_sessions")
          .update({
            is_completed: false,
            title: title || null,
            subject_name: subjectName || null,
            theme_id: themeId || null,
            note_type: noteTypes?.join(',') || null,
            lecture_notes: lectureNotes || null,
            group_work: groupWork || null,
            study_group: studyGroup || null,
            study_technique: studyTechnique || null,
            glossary: glossary || null,
            transcription: transcriptionText || null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", sessionId);

        if (error) {
          console.error("❌ Auto-save failed:", error);
        } else {
          lastSavedDataRef.current = currentData;
        }
      } catch (error) {
        console.error("❌ Auto-save error:", error);
      }
    }, AUTO_SAVE_DELAY_MS);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [sessionId, title, subjectName, themeId, noteTypes, lectureNotes, groupWork, studyGroup, studyTechnique, glossary, transcript]);
};
