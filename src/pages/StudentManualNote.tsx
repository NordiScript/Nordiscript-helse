import { useEffect, useCallback, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, FileEdit, Save, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { FreeformNoteCanvas } from "@/components/student/freeform";
import type { FreeformNoteData } from "@/components/student/freeform/types";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { SubjectSelector } from "@/components/student/SubjectSelector";
import { ThemeSelector } from "@/components/student/ThemeSelector";
import { useQuery } from "@tanstack/react-query";
import { usePersona } from "@/contexts/PersonaContext";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { cn } from "@/lib/utils";

const StudentManualNote = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setLeftContent } = useHeader();
  const { user } = useAuth();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const buttonStyles = useStudentButtonStyles();

  const subjectNameParam = searchParams.get("subject");
  const themeIdParam = searchParams.get("theme");

  const [title, setTitle] = useState("");
  const [subjectName, setSubjectName] = useState(subjectNameParam ? decodeURIComponent(subjectNameParam) : "");
  const [themeId, setThemeId] = useState<string | null>(themeIdParam);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const noteDataRef = useRef<FreeformNoteData | null>(null);

  // Get subject ID from name
  const { data: subjects } = useQuery({
    queryKey: ["student-subjects", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("student_subjects")
        .select("*")
        .eq("user_id", user.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const currentSubject = subjects?.find(s => s.name === subjectName);
  const subjectId = currentSubject?.id;

  // Stable back navigation handler - navigate to parent page in hierarchy
  const handleGoBack = useCallback(() => {
    // If we came from a subject/theme context, go back there
    if (subjectNameParam) {
      navigate(`/student/dashboard/archive/subject/${encodeURIComponent(subjectNameParam)}`);
    } else {
      navigate('/student/dashboard/archive');
    }
  }, [navigate, subjectNameParam]);

  useEffect(() => {
    setLeftContent(
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleGoBack}
          className={isStudent 
            ? "h-8 w-8 rounded-lg text-[#A0B8B0] hover:bg-[hsl(168,42%,36%,0.12)] hover:text-[#E8F5F0]" 
            : "h-8 w-8 rounded-lg"
          }
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary/20"
        >
          <FileEdit className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
            {t('student.manualNote.title')}
          </h1>
        </div>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, handleGoBack, isStudent]);

  const handleNoteChange = useCallback((data: FreeformNoteData) => {
    noteDataRef.current = data;
    setIsSaved(false);
  }, []);

  const handleSave = async () => {
    if (!user?.id) return;

    // Check if note has content
    const noteData = noteDataRef.current;
    if (!noteData || (noteData.textBlocks.length === 0 && noteData.drawingPaths.length === 0)) {
      toast({
        title: t('student.error'),
        description: t('student.freeform.emptyNote'),
        variant: "destructive",
      });
      return;
    }

    // Use title or generate default
    const noteTitle = title.trim() || t('student.freeform.untitled');

    setIsSaving(true);
    try {
      // Serialize note data to JSON string for storage
      const serializedData = JSON.stringify(noteData);

      const { error } = await supabase
        .from("student_sessions")
        .insert({
          user_id: user.id,
          title: noteTitle,
          subject_name: subjectName || null,
          theme_id: themeId || null,
          note_type: "manual",
          lecture_notes: serializedData,
          is_completed: true,
          status: "completed",
          session_date: new Date().toISOString(),
        });

      if (error) throw error;

      setIsSaved(true);
      toast({
        title: t('student.freeform.saved'),
        description: t('student.freeform.savedDesc'),
      });

      // Navigate back after short delay
      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      console.error("Error saving note:", error);
      toast({
        title: t('student.error'),
        description: t('student.freeform.saveError'),
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <VerificationGuard>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Header with title, subject, theme, and save button */}
        <div className="flex flex-col gap-2 p-3 border-b border-border bg-muted/20 md:flex-row md:items-center">
          {/* Row 1 on mobile: Subject + Theme */}
          <div className="flex items-center gap-2">
            {/* Subject selector */}
            <SubjectSelector
              value={subjectName}
              onChange={setSubjectName}
              className="flex-1 min-w-0 md:w-[140px] md:flex-none"
            />
            
            {/* Theme selector */}
            <ThemeSelector
              subjectId={subjectId}
              value={themeId}
              onChange={setThemeId}
              className="flex-1 min-w-0 md:w-[120px] md:flex-none"
            />
          </div>

          {/* Row 2 on mobile: Title + Save */}
          <div className="flex items-center gap-2 flex-1">
            {/* Title input */}
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("student.session.titlePlaceholder")}
              className="h-8 flex-1 min-w-0 md:w-56 md:flex-none bg-background border-border text-sm rounded-sm"
            />

            {/* Save button - always "active" style (glassy, no border, darker on hover) */}
            <Button
              onClick={handleSave}
              disabled={isSaving || isSaved}
              size="sm"
              variant={isStudent && !isSaved ? "ghost" : "default"}
              className={cn(
                "gap-1.5 rounded-md font-medium shrink-0",
                isSaved 
                  ? "bg-success hover:bg-success/90 text-success-foreground" 
                  : isStudent
                    ? "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
                    : ""
              )}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="hidden sm:inline">{t('student.freeform.saving')}</span>
                </>
              ) : isSaved ? (
                <>
                  <Check className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('student.freeform.saved')}</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('student.freeform.save')}</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Freeform canvas */}
        <div className="flex-1 min-h-0">
          <FreeformNoteCanvas
            onChange={handleNoteChange}
            className="h-full"
          />
        </div>
      </div>
    </VerificationGuard>
  );
};

export default StudentManualNote;
