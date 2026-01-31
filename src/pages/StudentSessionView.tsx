import { useState, useCallback, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Users, Brain, BookText, Loader2, GraduationCap, Layers } from "lucide-react";
import { useHeader } from "@/contexts/HeaderContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerificationGuard } from "@/components/VerificationGuard";
import { LectureNotesTab } from "@/components/student/tabs/LectureNotesTab";
import { GroupWorkTab } from "@/components/student/tabs/GroupWorkTab";
import { StudyGroupTab } from "@/components/student/tabs/StudyGroupTab";
import { StudyTechniqueTab } from "@/components/student/tabs/StudyTechniqueTab";
import { GlossaryTab } from "@/components/student/tabs/GlossaryTab";
import { FlashcardsTab } from "@/components/student/tabs/FlashcardsTab";
import { useArchivedSessionGeneration } from "@/hooks/student/useArchivedSessionGeneration";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";
import { useStudentThemesManagement } from "@/hooks/student/useStudentThemesManagement";
import { useSessionLocalState } from "@/hooks/student/useSessionLocalState";
import { useSessionContentUpdates } from "@/hooks/student/useSessionContentUpdates";
import { format } from "date-fns";
import { getDateLocale } from "@/lib/formatUtils";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

const StudentSessionView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { setLeftContent } = useHeader();
  const [activeTab, setActiveTab] = useState("lectureNotes");
  const [lectureNotesCopied, setLectureNotesCopied] = useState(false);
  const [groupWorkCopied, setGroupWorkCopied] = useState(false);
  const [studyGroupCopied, setStudyGroupCopied] = useState(false);
  const [studyTechniqueCopied, setStudyTechniqueCopied] = useState(false);
  const [glossaryCopied, setGlossaryCopied] = useState(false);

  const dateLocale = getDateLocale(i18n.language);
  const { subjects: managedSubjects } = useStudentSubjectsManagement();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Load session data
  const { data: session, isLoading, error } = useQuery({
    queryKey: ["student-session", id],
    queryFn: async () => {
      if (!id) throw new Error(t("errors.noSessionId"));
      const { data, error } = await supabase.from("student_sessions").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch PDF slide context
  const { data: pdfSlideContext } = useQuery({
    queryKey: ["student-session-pdf-context", id],
    queryFn: async () => {
      if (!id) return null;
      const { data: docs, error } = await supabase
        .from("student_session_documents")
        .select("*")
        .eq("session_id", id)
        .eq("extraction_status", "completed");
      
      if (error || !docs || docs.length === 0) return null;
      
      const pdfDoc = docs.find(doc => 
        doc.file_type === 'application/pdf' && 
        doc.extracted_text?.includes('[LYSBILDE')
      );
      
      if (!pdfDoc) return null;
      
      const { data: signedUrlData, error: signError } = await supabase.storage
        .from("student-documents")
        .createSignedUrl(pdfDoc.file_path, 3600);
      
      if (signError || !signedUrlData?.signedUrl) return null;
      
      const pageMatches = pdfDoc.extracted_text?.match(/\[LYSBILDE \d+\]/g);
      const totalPages = pageMatches ? pageMatches.length : undefined;
      
      return { pdfUrl: signedUrlData.signedUrl, totalPages, fileName: pdfDoc.file_name };
    },
    enabled: !!id,
    staleTime: 30 * 60 * 1000,
  });

  // Local state management
  const localState = useSessionLocalState(session);
  const { 
    lectureNotes, groupWork, studyGroup, studyTechnique, glossary, 
    sessionTitle, subjectName, themeId, noteTypes, flashcards, quiz,
    setLocalLectureNotes, setLocalGroupWork, setLocalStudyGroup, 
    setLocalStudyTechnique, setLocalGlossary, setLocalFlashcards,
    setLocalQuiz, setLocalTitle, setLocalSubjectName, setLocalThemeId, setLocalNoteTypes,
  } = localState;

  // Content update handlers
  const updates = useSessionContentUpdates({
    sessionId: id,
    setLocalLectureNotes, setLocalGroupWork, setLocalStudyGroup,
    setLocalStudyTechnique, setLocalGlossary, setLocalFlashcards,
    setLocalQuiz, setLocalTitle, setLocalSubjectName, setLocalThemeId, setLocalNoteTypes,
  });

  // Generation hook
  const generation = useArchivedSessionGeneration({
    sessionId: id || "",
    targetLanguage: session?.target_language || "no",
    onContentUpdate: updates.handleContentUpdate,
    onFlashcardsUpdate: updates.handleFlashcardsUpdate,
    onQuizUpdate: updates.handleQuizUpdate,
  });

  // Find subject id from subject name
  const subjectId = useMemo(() => {
    if (!subjectName) return undefined;
    return managedSubjects.find(s => s.name === subjectName)?.id;
  }, [subjectName, managedSubjects]);

  // Get theme info
  const { themes } = useStudentThemesManagement(subjectId);
  const currentTheme = useMemo(() => themes.find(t => t.id === themeId), [themes, themeId]);

  // Navigation handler
  const handleGoBack = useCallback(() => {
    if (subjectName) {
      navigate(`/student/dashboard/archive/subject/${encodeURIComponent(subjectName)}`);
    } else {
      navigate('/student/dashboard/archive');
    }
  }, [navigate, subjectName]);

  // Set header content
  useEffect(() => {
    if (!session) return;
    
    const themeColor = currentTheme?.color;
    const themeName = currentTheme?.name;
    const displayTitle = themeName || subjectName || t('student.theme.uncategorized');
    const displaySubtitle = subjectName && themeName ? subjectName : t('student.archive.title');
    
    setLeftContent(
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={handleGoBack}
          className={cn("h-8 w-8 rounded-lg", isStudent && "text-[#A0B8B0] hover:bg-[hsl(168,42%,36%,0.12)] hover:text-[#E8F5F0]")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: themeColor ? `${themeColor}20` : 'hsl(var(--primary) / 0.1)' }}>
          <Layers className="h-4 w-4" style={{ color: themeColor || 'hsl(var(--primary))' }} />
        </div>
        <div>
          <h1 className={cn("text-lg font-semibold", isStudent ? "text-[#E8F5F0]" : "text-foreground")}>{displayTitle}</h1>
          <p className={cn("text-sm", isStudent ? "text-[#A0B8B0]" : "text-muted-foreground")}>{displaySubtitle}</p>
        </div>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, handleGoBack, session, currentTheme?.color, currentTheme?.name, subjectName, isStudent]);

  if (isLoading) {
    return (
      <VerificationGuard>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </VerificationGuard>
    );
  }

  if (error || !session) {
    return (
      <VerificationGuard>
        <div className="space-y-6">
          <Button variant="ghost" onClick={handleGoBack} className={cn("rounded-md", isStudent && "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common.back')}
          </Button>
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('student.archive.sessionNotFound')}</p>
          </div>
        </div>
      </VerificationGuard>
    );
  }

  const hasTranscript = session.transcription && session.transcription.length > 50;

  return (
    <VerificationGuard>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {session.title || `${t('student.archive.session')} #${session.id.slice(0, 8)}`}
          </h1>
          <p className="text-muted-foreground">
            {format(new Date(session.created_at), t("dateFormats.dateTimeLong"), { locale: dateLocale })}
          </p>
        </div>

        <div className="rounded-md bg-card border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
            <TabsList className="grid w-full grid-cols-6 bg-muted/30 border-b border-border rounded-none h-12">
              <TabsTrigger value="lectureNotes" className="gap-2 rounded-none data-[state=active]:bg-background">
                <BookOpen className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.lectureNotes')}</span>
              </TabsTrigger>
              <TabsTrigger value="glossary" className="gap-2 rounded-none data-[state=active]:bg-background">
                <BookText className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.glossary')}</span>
              </TabsTrigger>
              <TabsTrigger value="groupWork" className="gap-2 rounded-none data-[state=active]:bg-background">
                <Users className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.groupWork')}</span>
              </TabsTrigger>
              <TabsTrigger value="studyGroup" className="gap-2 rounded-none data-[state=active]:bg-background">
                <GraduationCap className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.studyGroup')}</span>
              </TabsTrigger>
              <TabsTrigger value="studyTechnique" className="gap-2 rounded-none data-[state=active]:bg-background">
                <Brain className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.studyTechnique')}</span>
              </TabsTrigger>
              <TabsTrigger value="flashcards" className="gap-2 rounded-none data-[state=active]:bg-background">
                <Layers className="h-4 w-4" /><span className="hidden sm:inline">{t('student.tabs.flashcards')}</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="lectureNotes" className="m-0">
              <LectureNotesTab 
                lectureNotes={lectureNotes} isGenerating={generation.isGeneratingLectureNotes} 
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript} 
                notesCopied={lectureNotesCopied} onNotesCopied={() => setLectureNotesCopied(true)} 
                onNotesChange={updates.handleUpdateLectureNotes} onGenerateSummary={generation.generateLectureNotes}
                sessionTitle={sessionTitle} onSessionTitleChange={updates.handleUpdateTitle}
                subjectName={subjectName} subjectId={subjectId} onSubjectNameChange={updates.handleUpdateSubjectName}
                themeId={themeId} onThemeIdChange={updates.handleUpdateThemeId}
                noteTypes={noteTypes} onNoteTypesChange={updates.handleUpdateNoteTypes}
                sessionId={id} pdfSlideContext={pdfSlideContext}
              />
            </TabsContent>

            <TabsContent value="glossary" className="m-0">
              <GlossaryTab 
                glossary={glossary} isGenerating={generation.isGeneratingGlossary} 
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript} 
                glossaryCopied={glossaryCopied} onGlossaryCopied={() => setGlossaryCopied(true)} 
                onGlossaryChange={updates.handleUpdateGlossary} onGenerateGlossary={generation.generateGlossary}
                sessionId={id}
              />
            </TabsContent>

            <TabsContent value="groupWork" className="m-0">
              <GroupWorkTab 
                groupWorkNotes={groupWork} isGenerating={generation.isGeneratingGroupWork} 
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript} 
                notesCopied={groupWorkCopied} onNotesCopied={() => setGroupWorkCopied(true)} 
                onNotesChange={updates.handleUpdateGroupWork} onGenerateSummary={generation.generateGroupWork}
                sessionId={id}
              />
            </TabsContent>

            <TabsContent value="studyGroup" className="m-0">
              <StudyGroupTab 
                studyGroupNotes={studyGroup} isGenerating={generation.isGeneratingStudyGroup} 
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript} 
                notesCopied={studyGroupCopied} onNotesCopied={() => setStudyGroupCopied(true)} 
                onNotesChange={updates.handleUpdateStudyGroup} onGenerateSummary={generation.generateStudyGroup}
                sessionId={id}
              />
            </TabsContent>

            <TabsContent value="studyTechnique" className="m-0">
              <StudyTechniqueTab 
                studyTechnique={studyTechnique} isGenerating={generation.isGeneratingStudyTechnique} 
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript} 
                techniquesCopied={studyTechniqueCopied} onTechniquesCopied={() => setStudyTechniqueCopied(true)} 
                onTechniquesChange={updates.handleUpdateStudyTechnique} onGenerateSummary={generation.generateStudyTechnique} 
              />
            </TabsContent>

            <TabsContent value="flashcards" className="m-0">
              <FlashcardsTab 
                flashcards={flashcards} isGenerating={generation.isGeneratingFlashcards}
                isRecording={false} isPaused={false} isRecordingComplete={true} hasTranscript={hasTranscript}
                onGenerateFlashcards={generation.generateFlashcards}
                quiz={quiz} isGeneratingQuiz={generation.isGeneratingQuiz} onGenerateQuiz={generation.generateQuiz}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </VerificationGuard>
  );
};

export default StudentSessionView;
