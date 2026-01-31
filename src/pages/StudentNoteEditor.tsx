import { useEffect, useCallback, useState, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileEdit, Save, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { RichMarkdownEditorWithSlides } from "@/components/ui/rich-markdown-editor-with-slides";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { SubjectSelector } from "@/components/student/SubjectSelector";
import { ThemeSelector } from "@/components/student/ThemeSelector";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";
import { parseMarkdownContent } from "@/lib/markdownUtils";

type ContentField = 'lecture_notes' | 'glossary' | 'group_work' | 'study_group' | 'study_technique';

const FIELD_LABELS: Record<ContentField, string> = {
  lecture_notes: 'student.tabs.lectureNotes',
  glossary: 'student.tabs.glossary',
  group_work: 'student.tabs.groupWork',
  study_group: 'student.tabs.studyGroup',
  study_technique: 'student.tabs.studyTechnique',
};

const StudentNoteEditor = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const { setLeftContent } = useHeader();
  const { user } = useAuth();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const buttonStyles = useStudentButtonStyles();

  // Get the field to edit from URL params
  const searchParams = new URLSearchParams(location.search);
  const field = (searchParams.get("field") as ContentField) || "lecture_notes";
  const returnPath = searchParams.get("return") || `/student/dashboard/archive/${id}`;

  const [title, setTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [themeId, setThemeId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [content, setContent] = useState("");
  const contentRef = useRef<string>("");

  // Load session data
  const { data: session, isLoading } = useQuery({
    queryKey: ["student-session", id],
    queryFn: async () => {
      if (!id) throw new Error("No session ID");
      const { data, error } = await supabase
        .from("student_sessions")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch PDF slide context (session documents with signed URL)
  const { data: pdfSlideContext } = useQuery({
    queryKey: ["student-session-pdf-context", id],
    queryFn: async () => {
      if (!id) return null;
      
      // Get session documents
      const { data: docs, error } = await supabase
        .from("student_session_documents")
        .select("*")
        .eq("session_id", id)
        .eq("extraction_status", "completed");
      
      if (error || !docs || docs.length === 0) return null;
      
      // Find a PDF document with page markers
      const pdfDoc = docs.find(doc => 
        doc.file_type === 'application/pdf' && 
        doc.extracted_text?.includes('[LYSBILDE')
      );
      
      if (!pdfDoc) return null;
      
      // Create a signed URL (valid for 1 hour) since the bucket is private
      const { data: signedUrlData, error: signError } = await supabase.storage
        .from("student-documents")
        .createSignedUrl(pdfDoc.file_path, 3600); // 1 hour expiry
      
      if (signError || !signedUrlData?.signedUrl) {
        console.error("Error creating signed URL:", signError);
        return null;
      }
      
      // Count pages from extracted text markers
      const pageMatches = pdfDoc.extracted_text?.match(/\[LYSBILDE \d+\]/g);
      const totalPages = pageMatches ? pageMatches.length : undefined;
      
      return {
        pdfUrl: signedUrlData.signedUrl,
        totalPages,
        fileName: pdfDoc.file_name,
      };
    },
    enabled: !!id,
  });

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

  // Initialize state from session
  useEffect(() => {
    if (session) {
      setTitle(session.title || "");
      setSubjectName(session.subject_name || "");
      setThemeId(session.theme_id || null);

      // Get the content for the specific field and parse it
      const rawContent = session[field] as string | null;
      const parsedContent = parseMarkdownContent(rawContent || "");
      setContent(parsedContent);
      contentRef.current = parsedContent;
    }
  }, [session, field]);

  // Stable back navigation handler - use returnPath from URL or navigate to session view
  const handleGoBack = useCallback(() => {
    // returnPath is already set from URL params, defaulting to the session archive view
    navigate(returnPath);
  }, [navigate, returnPath]);

  // Set header content
  useEffect(() => {
    const fieldLabel = t(FIELD_LABELS[field] || 'student.tabs.lectureNotes');
    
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
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: 'hsl(var(--primary) / 0.1)' }}
        >
          <FileEdit className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
            {t('student.editNote.title')}
          </h1>
          <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
            {fieldLabel}
          </p>
        </div>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, handleGoBack, field, isStudent]);

  const handleContentChange = useCallback((value: string) => {
    setContent(value);
    contentRef.current = value;
    setIsSaved(false);
  }, []);

  const handleSave = async () => {
    if (!id) return;

    if (!contentRef.current.trim()) {
      toast({
        title: t('student.error'),
        description: t('student.freeform.emptyNote'),
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Update the specific field with the markdown content
      const { error } = await supabase
        .from("student_sessions")
        .update({
          [field]: contentRef.current,
          title: title || undefined,
          subject_name: subjectName || undefined,
          theme_id: themeId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      setIsSaved(true);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["student-session", id] });
      queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });

      toast({
        title: t('student.freeform.saved'),
        description: t('student.freeform.savedDesc'),
      });

      // Navigate back after short delay
      setTimeout(() => {
        navigate(returnPath);
      }, 800);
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

  if (isLoading) {
    return (
      <VerificationGuard>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </VerificationGuard>
    );
  }

  return (
    <VerificationGuard>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Header with title, subject, theme, and save button */}
        <div className="flex items-center gap-2 p-3 border-b border-border bg-muted/20">
          {/* Subject selector */}
          <SubjectSelector
            value={subjectName}
            onChange={setSubjectName}
            className="w-[140px]"
          />
          
          {/* Theme selector */}
          <ThemeSelector
            subjectId={subjectId}
            value={themeId}
            onChange={setThemeId}
            className="w-[120px]"
          />

          {/* Title input */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("student.session.titlePlaceholder")}
            className="h-8 w-40 md:w-56 bg-background border-border text-sm rounded-sm"
          />

          <div className="flex-1" />

          {/* Save button */}
          <Button
            onClick={handleSave}
            disabled={isSaving || isSaved}
            size="sm"
            className={cn(
              "gap-1.5 rounded-sm",
              isSaved 
                ? "bg-success hover:bg-success/90 text-success-foreground" 
                : buttonStyles.glassyPrimary
            )}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('student.freeform.saving')}
              </>
            ) : isSaved ? (
              <>
                <Check className="h-4 w-4" />
                {t('student.freeform.saved')}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {t('student.freeform.save')}
              </>
            )}
          </Button>
        </div>

        {/* Rich text editor with slides (only for lecture notes) */}
        <div className="flex-1 min-h-0 overflow-auto p-4 bg-background">
          <RichMarkdownEditorWithSlides
            value={content}
            onChange={handleContentChange}
            pdfSlideContext={field === 'lecture_notes' ? pdfSlideContext : null}
            minHeight="calc(100vh - 12rem)"
            placeholder={t("student.freeform.startTyping")}
            className="max-w-4xl mx-auto"
          />
        </div>
      </div>
    </VerificationGuard>
  );
};

export default StudentNoteEditor;
