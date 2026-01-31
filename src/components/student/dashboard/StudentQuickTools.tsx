import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Mic, Archive, Brain, BookOpen, Sparkles, ArrowRight, ChevronRight, FileText, HelpCircle, PenLine, Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDateLocale } from "@/lib/formatUtils";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { cn } from "@/lib/utils";
import { CreateTeamDialog } from "@/components/student/teams/CreateTeamDialog";

interface ContentSummary {
  totalFlashcards: number;
  totalQuizQuestions: number;
  flashcardDecks: number;
  quizDecks: number;
  sessionsWithContent: number;
}

interface Session {
  id: string;
  title: string | null;
  lecture_notes: string | null;
  flashcards: unknown;
  quiz: string | null;
  glossary: string | null;
  created_at: string;
  is_completed: boolean | null;
}

interface StudentQuickToolsProps {
  contentSummary: ContentSummary | null | undefined;
  recentSessions?: Session[];
  isLoadingSessions?: boolean;
}

export const StudentQuickTools = ({ contentSummary, recentSessions, isLoadingSessions }: StudentQuickToolsProps) => {
  const { t, i18n } = useTranslation();
  const locale = getDateLocale(i18n.language);
  const buttonStyles = useStudentButtonStyles();
  const [createTeamDialogOpen, setCreateTeamDialogOpen] = useState(false);

  const getContentBadges = (session: Session) => {
    const badges = [];
    if (session.lecture_notes && session.lecture_notes.length > 50) {
      badges.push({ key: 'notes', icon: FileText, label: t('studentDashboard.notes'), color: 'bg-primary/10 text-primary' });
    }
    if (session.flashcards) {
      badges.push({ key: 'flashcards', icon: Brain, label: t('studentDashboard.flashcards'), color: 'bg-badge-flashcards/10 text-badge-flashcards' });
    }
    if (session.quiz && session.quiz.length > 50) {
      badges.push({ key: 'quiz', icon: HelpCircle, label: t('studentDashboard.quiz'), color: 'bg-badge-quiz/10 text-badge-quiz' });
    }
    if (session.glossary && session.glossary.length > 50) {
      badges.push({ key: 'glossary', icon: BookOpen, label: t('studentDashboard.glossary'), color: 'bg-badge-glossary/10 text-badge-glossary' });
    }
    return badges;
  };

  const getSessionTitle = (session: Session) => {
    if (session.title) return session.title;
    return `${t('studentDashboard.lecture')} ${format(new Date(session.created_at), 'dd.MM.yyyy', { locale })}`;
  };

  return (
    <div className="flex gap-8">
      {/* Left Column - Action Rows */}
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <Plus className="h-4 w-4 text-primary" />
          {t('studentDashboard.createNew')}
        </h3>
        <div className="space-y-3">
          {/* Primary CTA - New Transcription */}
          <Link to="/student/dashboard/new" className="group block">
          <div className={cn(
            "flex items-center justify-between px-5 py-4 rounded-lg transition-all duration-200",
            buttonStyles.isStudent 
              ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]" 
              : "bg-white border border-border hover:border-primary/40 hover:bg-primary/5"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-2.5 rounded-lg transition-colors",
                buttonStyles.isStudent ? buttonStyles.iconBadge : "bg-primary/10 group-hover:bg-primary/15"
              )}>
                <Mic className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{t('studentDashboard.recordLecture')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.recordLectureDesc')}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
          </div>
        </Link>

        {/* Secondary CTA - New Note */}
        <Link to="/student/dashboard/notes/new" className="group block">
          <div className={cn(
            "flex items-center justify-between px-5 py-4 rounded-lg transition-all duration-200",
            buttonStyles.isStudent 
              ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]" 
              : "bg-white border border-border hover:border-primary/40 hover:bg-primary/5"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-2.5 rounded-lg transition-colors",
                buttonStyles.isStudent ? buttonStyles.iconBadge : "bg-primary/10 group-hover:bg-primary/15"
              )}>
                <PenLine className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{t('studentDashboard.newNote')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.newNoteDesc')}
                </p>
            </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
          </div>
        </Link>

        {/* Tertiary CTA - New Study Team */}
        <button 
          onClick={() => setCreateTeamDialogOpen(true)} 
          className="group block w-full text-left"
        >
          <div className={cn(
            "flex items-center justify-between px-5 py-4 rounded-lg transition-all duration-200",
            buttonStyles.isStudent 
              ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]" 
              : "bg-white border border-border hover:border-primary/40 hover:bg-primary/5"
          )}>
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-2.5 rounded-lg transition-colors",
                buttonStyles.isStudent ? buttonStyles.iconBadge : "bg-primary/10 group-hover:bg-primary/15"
              )}>
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{t('studentDashboard.newTeam')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('studentDashboard.newTeamDesc')}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 transition-all" strokeWidth={1.5} />
          </div>
        </button>
        </div>
      </div>

      <CreateTeamDialog open={createTeamDialogOpen} onOpenChange={setCreateTeamDialogOpen} />

      {/* Vertical Divider */}
      <div className="w-px bg-border" />

      {/* Right Column - My Archive */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Archive className="h-4 w-4 text-primary" />
            {t('studentDashboard.myArchive')}
          </h3>
          <Link to="/student/dashboard/archive">
            <Button 
              variant="ghost" 
              size="sm" 
              className={cn(
                "text-xs gap-1 text-muted-foreground h-auto py-1 px-2",
                buttonStyles.isStudent 
                  ? "hover:text-[#1A3D2E] hover:!bg-[hsl(168,42%,36%,0.12)]" 
                  : "hover:text-primary"
              )}
            >
              {t('studentDashboard.seeAll')}
              <ChevronRight className="h-3 w-3" strokeWidth={1.5} />
            </Button>
          </Link>
        </div>
        
        {isLoadingSessions ? (
          <div className="space-y-3">
            {[1, 2].map(i => (
              <div key={i} className="h-20 bg-muted/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : !recentSessions || recentSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-4 rounded-full bg-muted/30 mb-3">
              <Archive className="h-8 w-8 text-muted-foreground/40" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">{t('studentDashboard.noSessionsYet')}</p>
            <p className="text-sm text-muted-foreground/60 mt-1 max-w-[240px]">
              {t('studentDashboard.startRecordingToSee')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentSessions.slice(0, 2).map((session, index) => (
              <Link
                key={session.id}
                to={`/student/dashboard/archive/${session.id}`}
                className={cn(
                  "block p-4 rounded-lg transition-all duration-200 group",
                  buttonStyles.isStudent 
                    ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]" 
                    : "bg-white border border-border hover:border-primary/30"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <p className={cn(
                  "font-medium text-sm text-foreground truncate transition-colors",
                  !buttonStyles.isStudent && "group-hover:text-primary"
                )}>
                  {getSessionTitle(session)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {format(new Date(session.created_at), 'd. MMM yyyy', { locale })}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {getContentBadges(session).slice(0, 3).map(badge => (
                    <Badge 
                      key={badge.key} 
                      variant="outline" 
                      className={`text-xs py-0 px-1.5 ${badge.color} border-0`}
                    >
                      <badge.icon className="h-3 w-3" />
                    </Badge>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Separate Study Tools component for flexible layout
interface StudentStudyToolsProps {
  contentSummary: ContentSummary | null | undefined;
}

export const StudentStudyTools = ({ contentSummary }: StudentStudyToolsProps) => {
  const { t } = useTranslation();
  const buttonStyles = useStudentButtonStyles();

  const studyTools = [
    {
      icon: Brain,
      title: t('studentDashboard.flashcardsTool'),
      stat: contentSummary?.flashcardDecks || 0,
      label: t('studentDashboard.decksAvailable'),
      path: "/student/dashboard/flashcards",
    },
    {
      icon: BookOpen,
      title: t('studentDashboard.quizTool'),
      stat: contentSummary?.quizDecks || 0,
      label: t('studentDashboard.quizzesAvailable'),
      path: "/student/dashboard/quiz",
    },
  ];

  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-primary" />
        {t('studentDashboard.studyTools')}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {studyTools.map((tool, index) => (
          <Link
            key={index}
            to={tool.path}
            className={cn(
              "flex items-center gap-3 p-4 rounded-lg transition-all duration-200 group",
              buttonStyles.isStudent 
                ? "bg-white shadow-sm hover:bg-[hsl(168,42%,36%,0.08)]" 
                : "bg-white border border-border hover:border-primary/30"
            )}
          >
            <div className={cn(
              "p-2 rounded-lg transition-colors",
              buttonStyles.isStudent ? buttonStyles.iconBadge : "bg-primary/10 group-hover:bg-primary/15"
            )}>
              <tool.icon className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className={cn(
                "font-medium text-sm text-foreground transition-colors",
                !buttonStyles.isStudent && "group-hover:text-primary"
              )}>
                {tool.title}
              </p>
              <p className="text-xs text-muted-foreground">{tool.label}</p>
            </div>
            <span className="text-xl font-semibold text-primary">{tool.stat}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};
