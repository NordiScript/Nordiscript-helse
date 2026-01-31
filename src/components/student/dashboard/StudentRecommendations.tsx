import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Lightbulb, Brain, BookOpen, FileText, ChevronRight, BookMarked, PenLine } from "lucide-react";
import { type Recommendation } from "@/hooks/useStudentRecommendations";
import { formatDateLocalized } from "@/lib/formatUtils";

interface StudentRecommendationsProps {
  recommendations: Recommendation[];
  isLoading?: boolean;
}

export const StudentRecommendations = ({ recommendations, isLoading }: StudentRecommendationsProps) => {
  const { t, i18n } = useTranslation();

  // Get display title with i18n fallback
  const getDisplayTitle = (rec: Recommendation): string => {
    if (rec.sessionTitle) return rec.sessionTitle;
    const formattedDate = formatDateLocalized(new Date(rec.sessionDate), i18n.language);
    return t('studentDashboard.recommendations.sessionFallbackTitle', { date: formattedDate });
  };

  const getIcon = (type: Recommendation['type']) => {
    switch (type) {
      case 'flashcards': return Brain;
      case 'quiz': return BookOpen;
      case 'glossary': return BookMarked;
      case 'notes': return FileText;
      case 'manual_notes': return PenLine;
      default: return FileText;
    }
  };

  const getMessage = (rec: Recommendation) => {
    const hasDaysSince = rec.daysSinceLastUse !== undefined && rec.daysSinceLastUse > 0;
    const title = getDisplayTitle(rec);
    
    switch (rec.type) {
      case 'flashcards':
        const countToShow = rec.unseenCount || rec.count;
        if (hasDaysSince && !rec.unseenCount) {
          return t('studentDashboard.recommendations.flashcardsDaysMessage', { 
            days: rec.daysSinceLastUse,
            title 
          });
        }
        return t('studentDashboard.recommendations.flashcardsMessage', { 
          count: countToShow, 
          title 
        });
      case 'quiz':
        if (hasDaysSince && rec.count === undefined) {
          return t('studentDashboard.recommendations.quizDaysMessage', { 
            days: rec.daysSinceLastUse,
            title 
          });
        }
        return t('studentDashboard.recommendations.quizMessage', { 
          count: rec.count, 
          title 
        });
      case 'glossary':
        if (hasDaysSince) {
          return t('studentDashboard.recommendations.glossaryDaysMessage', { 
            days: rec.daysSinceLastUse,
            title 
          });
        }
        return t('studentDashboard.recommendations.glossaryMessage', { title });
      case 'manual_notes':
        if (hasDaysSince) {
          return t('studentDashboard.recommendations.manualNotesDaysMessage', { 
            days: rec.daysSinceLastUse,
            title 
          });
        }
        return t('studentDashboard.recommendations.manualNotesMessage', { title });
      case 'notes':
        if (hasDaysSince) {
          return t('studentDashboard.recommendations.notesDaysMessage', { 
            days: rec.daysSinceLastUse,
            title 
          });
        }
        return t('studentDashboard.recommendations.notesMessage', { title });
      default:
        return t('studentDashboard.recommendations.notesMessage', { title });
    }
  };

  const getActionText = (type: Recommendation['type']) => {
    switch (type) {
      case 'flashcards': return t('studentDashboard.recommendations.reviewFlashcards');
      case 'quiz': return t('studentDashboard.recommendations.takeQuiz');
      case 'glossary': return t('studentDashboard.recommendations.reviewGlossary');
      case 'manual_notes': return t('studentDashboard.recommendations.editManualNotes');
      default: return t('studentDashboard.recommendations.viewNotes');
    }
  };

  const getPriorityStyles = (priority: Recommendation['priority']) => {
    switch (priority) {
      case 'high': return 'border-orange-200 bg-orange-50/50 hover:border-orange-300';
      case 'medium': return 'border-primary/20 bg-primary/5 hover:border-primary/30';
      case 'low': return 'border-border bg-white hover:border-border';
    }
  };

  if (isLoading) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <Lightbulb className="h-4 w-4 text-primary" strokeWidth={1.5} />
          {t('studentDashboard.recommendations.title')}
        </h3>
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-14 bg-muted/20 border border-border rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <Lightbulb className="h-4 w-4 text-primary" strokeWidth={1.5} />
          {t('studentDashboard.recommendations.title')}
        </h3>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="p-3 rounded-full bg-muted/30 mb-3">
            <Lightbulb className="h-6 w-6 text-muted-foreground/50" strokeWidth={1.5} />
          </div>
          <p className="text-sm text-muted-foreground">
            {t('studentDashboard.recommendations.noRecommendations')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
        <Lightbulb className="h-4 w-4 text-primary" strokeWidth={1.5} />
        {t('studentDashboard.recommendations.title')}
      </h3>
      <div className="space-y-2">
        {recommendations.map((rec) => {
          const Icon = getIcon(rec.type);
          return (
            <Link
              key={rec.id}
              to={`/student/dashboard/archive/${rec.sessionId}`}
              className={`flex items-start gap-3 p-3 rounded-lg border transition-all duration-200 group ${getPriorityStyles(rec.priority)}`}
            >
              <div className="p-2 rounded-lg bg-white border border-border/50">
                <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {getMessage(rec)}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {getActionText(rec.type)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0 mt-1" strokeWidth={1.5} />
            </Link>
          );
        })}
      </div>
    </div>
  );
};
