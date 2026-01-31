import { useTranslation } from "react-i18next";
import { Brain, BookOpen, Calendar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface StudyProgressProps {
  stats: {
    totalFlashcards: number;
    totalQuizQuestions: number;
    flashcardDecks: number;
    quizDecks: number;
    sessionsThisWeek: number;
  } | null;
  isLoading?: boolean;
}

export const StudentStudyProgress = ({ stats, isLoading }: StudyProgressProps) => {
  const { t } = useTranslation();

  // Calculate progress percentages (using reasonable weekly goals)
  const flashcardGoal = 50; // Weekly goal: review 50 flashcards
  const quizGoal = 20; // Weekly goal: answer 20 quiz questions
  const sessionGoal = 5; // Weekly goal: 5 sessions

  const flashcardProgress = stats ? Math.min((stats.totalFlashcards / flashcardGoal) * 100, 100) : 0;
  const quizProgress = stats ? Math.min((stats.totalQuizQuestions / quizGoal) * 100, 100) : 0;
  const sessionProgress = stats ? Math.min((stats.sessionsThisWeek / sessionGoal) * 100, 100) : 0;

  const progressItems = [
    {
      icon: Brain,
      label: t('studentDashboard.progress.flashcards'),
      current: stats?.totalFlashcards || 0,
      goal: flashcardGoal,
      progress: flashcardProgress,
      color: 'bg-primary',
    },
    {
      icon: BookOpen,
      label: t('studentDashboard.progress.quizQuestions'),
      current: stats?.totalQuizQuestions || 0,
      goal: quizGoal,
      progress: quizProgress,
      color: 'bg-badge-quiz',
    },
    {
      icon: Calendar,
      label: t('studentDashboard.progress.sessionsThisWeek'),
      current: stats?.sessionsThisWeek || 0,
      goal: sessionGoal,
      progress: sessionProgress,
      color: 'bg-badge-glossary',
    },
  ];

  if (isLoading) {
    return (
      <Card className="border-border/60 shadow-soft">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            {t('studentDashboard.progress.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-muted/50 rounded animate-pulse w-1/3" />
                <div className="h-2 bg-muted/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/60 shadow-soft">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          {t('studentDashboard.progress.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {progressItems.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">{item.label}</span>
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  {item.current} / {item.goal}
                </span>
              </div>
              <Progress value={item.progress} className="h-2" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
