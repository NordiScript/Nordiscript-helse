import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FileText, Share2, FolderOpen } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { useStudentArchive } from "@/hooks/student/useStudentArchive";
import { AddSubjectDialog } from "@/components/student/AddSubjectDialog";
import { SubjectCard } from "@/components/student/SubjectCard";
import { useStudentSubjectsManagement } from "@/hooks/student/useStudentSubjectsManagement";
import { usePersona } from "@/contexts/PersonaContext";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { cn } from "@/lib/utils";

interface SubjectWithCount {
  name: string;
  color?: string;
  notesCount: number;
}

const StudentArchive = () => {
  const { t } = useTranslation();
  const { setLeftContent } = useHeader();
  const [activeTab, setActiveTab] = useState("mine");
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const buttonStyles = useStudentButtonStyles();

  const { sessions, isLoading } = useStudentArchive();
  const { subjects: managedSubjects, isLoading: isLoadingSubjects } = useStudentSubjectsManagement();

  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
          {t('student.archive.title')}
        </h1>
        <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
          {t('student.archive.subtitle')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  // Build subjects with their note counts (excluding uncategorized)
  const subjectsWithCounts = useMemo((): SubjectWithCount[] => {
    const subjectMap: Record<string, { color?: string; count: number }> = {};

    // Add all managed subjects first (ensures they show even if empty)
    managedSubjects.forEach(subject => {
      subjectMap[subject.name] = { color: subject.color, count: 0 };
    });

    // Count notes per subject (excluding those without subject)
    sessions?.forEach(session => {
      if (session.subject_name) {
        if (!subjectMap[session.subject_name]) {
          subjectMap[session.subject_name] = { count: 0 };
        }
        subjectMap[session.subject_name].count++;
      }
    });

    // Sort alphabetically
    const sortedSubjects = Object.entries(subjectMap)
      .map(([name, data]) => ({
        name,
        color: data.color,
        notesCount: data.count,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return sortedSubjects;
  }, [sessions, managedSubjects]);

  // Count notes without a subject
  const uncategorizedNotesCount = useMemo(() => {
    return sessions?.filter(s => !s.subject_name).length || 0;
  }, [sessions]);

  const totalNotes = sessions?.length || 0;

  return (
    <VerificationGuard>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-foreground">{t('student.archive.title')}</h2>
            <AddSubjectDialog />
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
            <TabsList className="rounded-md border border-border">
              <TabsTrigger 
                value="mine" 
                className={cn(
                  "gap-2 rounded-md font-medium",
                  buttonStyles.isStudent 
                    ? "data-[state=inactive]:bg-white data-[state=inactive]:text-[#1A3D2E] data-[state=inactive]:shadow-sm data-[state=active]:!bg-[hsl(168,42%,36%,0.12)] data-[state=active]:!border data-[state=active]:!border-[hsl(168,42%,36%,0.25)] data-[state=active]:text-[#1A3D2E]" 
                    : "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                )}
              >
                <FileText className="h-4 w-4" />
                {t('student.archive.tabs.mine')} ({totalNotes})
              </TabsTrigger>
              <TabsTrigger 
                value="shared" 
                className={cn(
                  "gap-2 rounded-md font-medium",
                  buttonStyles.isStudent 
                    ? "data-[state=inactive]:bg-white data-[state=inactive]:text-[#1A3D2E] data-[state=inactive]:shadow-sm data-[state=active]:!bg-[hsl(168,42%,36%,0.12)] data-[state=active]:!border data-[state=active]:!border-[hsl(168,42%,36%,0.25)] data-[state=active]:text-[#1A3D2E]" 
                    : "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                )}
              >
                <Share2 className="h-4 w-4" />
                {t('student.archive.tabs.sharedWithMe')} (0)
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading || isLoadingSubjects ? (
          <div className="p-8 text-center">
            <p className="text-muted-foreground">{t('student.archive.loading')}</p>
          </div>
        ) : subjectsWithCounts.length === 0 && uncategorizedNotesCount === 0 ? (
          <div className="p-8 text-center rounded-lg border border-border bg-card">
            <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">{t('student.archive.noSessions')}</p>
          </div>
        ) : (
          <>
            {/* Subject cards grid */}
            {subjectsWithCounts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjectsWithCounts.map((subject) => (
                  <SubjectCard
                    key={subject.name}
                    name={subject.name}
                    color={subject.color}
                    notesCount={subject.notesCount}
                  />
                ))}
              </div>
            )}

            {/* Uncategorized notes section */}
            {uncategorizedNotesCount > 0 && (
              <>
                <div className="border-t border-border/50 my-6" />
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">
                    {t('student.subject.uncategorized')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <SubjectCard
                      name={t('student.subject.uncategorized')}
                      notesCount={uncategorizedNotesCount}
                      isUncategorized
                    />
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </VerificationGuard>
  );
};

export default StudentArchive;
