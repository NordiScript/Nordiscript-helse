import { useEffect, useMemo, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookMarked, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { useStudentArchive } from "@/hooks/student/useStudentArchive";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";
import { useStudentThemesManagement } from "@/hooks/student/useStudentThemesManagement";
import { AddThemeDialog } from "@/components/student/AddThemeDialog";
import { ThemeNotesGroup } from "@/components/student/ThemeNotesGroup";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { usePersona } from "@/contexts/PersonaContext";

const StudentSubjectView = () => {
  const { subjectName } = useParams<{ subjectName: string }>();
  const decodedSubjectName = subjectName ? decodeURIComponent(subjectName) : "";
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setLeftContent } = useHeader();
  const queryClient = useQueryClient();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  const {
    deletingId,
    selectedIds,
    isLoading,
    sessions,
    toggleSelection,
    handleDelete,
  } = useStudentArchive();

  const { subjects: managedSubjects } = useStudentSubjectsManagement();

  // Find subject
  const subject = useMemo(() => {
    return managedSubjects.find(s => s.name === decodedSubjectName);
  }, [managedSubjects, decodedSubjectName]);

  const { themes, isLoading: isLoadingThemes } = useStudentThemesManagement(subject?.id);

  // Filter sessions for this subject
  const subjectSessions = useMemo(() => {
    if (!sessions) return [];

    const uncategorizedKey = t('student.subject.uncategorized');

    return sessions.filter(session => {
      const sessionSubject = session.subject_name || uncategorizedKey;
      return sessionSubject === decodedSubjectName;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [sessions, decodedSubjectName, t]);

  // Group sessions by theme
  const groupedByTheme = useMemo(() => {
    const groups: { themeId: string | null; themeName: string; themeColor: string | null; sessions: typeof subjectSessions }[] = [];

    // Add all managed themes (even if empty)
    themes.forEach(theme => {
      groups.push({
        themeId: theme.id,
        themeName: theme.name,
        themeColor: theme.color,
        sessions: [],
      });
    });

    // Sessions without a theme
    const unthemedSessions: typeof subjectSessions = [];

    // Distribute sessions to their themes
    subjectSessions.forEach(session => {
      if (session.theme_id) {
        const group = groups.find(g => g.themeId === session.theme_id);
        if (group) {
          group.sessions.push(session);
        } else {
          unthemedSessions.push(session);
        }
      } else {
        unthemedSessions.push(session);
      }
    });

    // Add "uncategorized" theme for sessions without theme
    if (unthemedSessions.length > 0 || groups.length === 0) {
      groups.push({
        themeId: null,
        themeName: t('student.theme.uncategorized'),
        themeColor: null,
        sessions: unthemedSessions,
      });
    }

    return groups;
  }, [subjectSessions, themes, t]);

  const handleAddNote = (themeId: string | null) => {
    // Navigate to manual note page with subject and theme context
    const params = new URLSearchParams();
    if (decodedSubjectName) params.set('subject', decodedSubjectName);
    if (themeId) params.set('theme', themeId);
    navigate(`/student/dashboard/note/new?${params.toString()}`);
  };

  const handleDropSession = useCallback(async (sessionId: string, targetThemeId: string | null) => {
    const { error } = await supabase
      .from("student_sessions")
      .update({ theme_id: targetThemeId, updated_at: new Date().toISOString() })
      .eq("id", sessionId);

    if (error) {
      toast({
        title: t('student.error'),
        description: t('student.couldNotSave'),
        variant: "destructive",
      });
    } else {
      // Invalidate queries to refetch sessions
      queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
      toast({
        title: t('student.theme.moved'),
        description: t('student.theme.movedDesc'),
      });
    }
  }, [t, queryClient]);

  // Stable back navigation handler
  const handleGoBack = useCallback(() => {
    navigate('/student/dashboard/archive');
  }, [navigate]);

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
        <div>
          <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
            {t('sidebar.lectureArchive')}
          </h1>
        </div>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, handleGoBack, isStudent]);

  return (
    <VerificationGuard>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h2 className="text-xl font-semibold text-foreground">{decodedSubjectName}</h2>
          {subject && <AddThemeDialog subjectId={subject.id} />}
        </div>

        <div className="rounded-lg bg-card border border-border overflow-hidden">
          {isLoading || isLoadingThemes ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">{t('student.archive.loading')}</p>
            </div>
          ) : groupedByTheme.length === 0 ? (
            <div className="p-8 text-center">
              <Layers className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">{t('student.theme.noThemes')}</p>
            </div>
          ) : (
            <div>
              {groupedByTheme.map((group) => (
                <ThemeNotesGroup
                  key={group.themeId || 'uncategorized'}
                  themeId={group.themeId}
                  themeName={group.themeName}
                  themeColor={group.themeColor}
                  sessions={group.sessions}
                  selectedIds={selectedIds}
                  deletingId={deletingId}
                  onToggleSelection={toggleSelection}
                  onDelete={handleDelete}
                  onAddNote={() => handleAddNote(group.themeId)}
                  onDropSession={handleDropSession}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </VerificationGuard>
  );
};

export default StudentSubjectView;
