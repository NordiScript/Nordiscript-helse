import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { HelpCircle, ChevronLeft, ChevronRight, FileQuestion, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHeader } from "@/contexts/HeaderContext";
import { useQuizDecks, type QuizDeck } from "@/hooks/useStudentStudyHub";
import { InteractiveQuiz, type QuizQuestion } from "@/components/student/tabs/InteractiveQuiz";
import { getDateLocale } from "@/lib/formatUtils";

const QuizHub = () => {
  const { t, i18n } = useTranslation();
  const locale = getDateLocale(i18n.language);
  const { setLeftContent } = useHeader();
  const { data: decks, isLoading } = useQuizDecks();
  
  const [selectedDeck, setSelectedDeck] = useState<QuizDeck | null>(null);
  const [megaQuizMode, setMegaQuizMode] = useState(false);
  const [allQuestions, setAllQuestions] = useState<QuizQuestion[]>([]);

  // Set header
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className="text-lg font-semibold text-foreground">{t('studyHub.quiz.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('studyHub.quiz.subtitle')}</p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent]);

  // Prepare all questions for mega quiz mode
  useEffect(() => {
    if (decks && megaQuizMode) {
      const combined = decks.flatMap(d => d.questions);
      // Shuffle
      const shuffled = [...combined].sort(() => Math.random() - 0.5);
      setAllQuestions(shuffled);
    }
  }, [decks, megaQuizMode]);

  const activeQuestions = megaQuizMode ? allQuestions : (selectedDeck?.questions || []);

  const handleBack = () => {
    setSelectedDeck(null);
    setMegaQuizMode(false);
  };

  const handleMegaQuiz = () => {
    setMegaQuizMode(true);
    setSelectedDeck(null);
  };

  // Quiz view
  if (selectedDeck || megaQuizMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            {t('studyHub.back')}
          </Button>
          <div className="flex-1">
            <h2 className="font-semibold">
              {megaQuizMode ? t('studyHub.quiz.megaQuiz') : selectedDeck?.title}
            </h2>
            <p className="text-sm text-muted-foreground">
              {activeQuestions.length} {t('studyHub.quiz.questions')}
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            {activeQuestions.length > 0 ? (
              <InteractiveQuiz questions={activeQuestions} />
            ) : (
              <div className="text-center py-12">
                <FileQuestion className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">{t('student.quiz.noQuestions')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Deck selection view
  const totalAllQuestions = decks?.reduce((sum, d) => sum + d.questions.length, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div className="flex items-center gap-2">
        <Link to="/student/dashboard">
          <Button variant="ghost" size="sm" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            {t('studyHub.back')}
          </Button>
        </Link>
      </div>

      {/* Mega Quiz Card - always show when there are quizzes */}
      {decks && decks.length >= 1 && (
        <Card 
          className="cursor-pointer hover:shadow-elevated transition-all border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10"
          onClick={handleMegaQuiz}
        >
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-md bg-primary/20">
              <Shuffle className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground">{t('studyHub.quiz.megaQuiz')}</p>
              <p className="text-sm text-muted-foreground">
                {t('studyHub.quiz.megaQuizDesc', { count: totalAllQuestions, decks: decks.length })}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
      )}

      {/* Quiz List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            {t('studyHub.quiz.yourQuizzes')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-muted/50 rounded-md animate-pulse" />
              ))}
            </div>
          ) : !decks || decks.length === 0 ? (
            <div className="text-center py-12">
              <FileQuestion className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">{t('studyHub.quiz.noQuizzes')}</p>
              <Link to="/student/dashboard/new">
                <Button size="sm">{t('studyHub.quiz.recordLecture')}</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {decks.map(deck => (
                <div
                  key={deck.sessionId}
                  onClick={() => setSelectedDeck(deck)}
                  className="p-4 rounded-md border border-border/50 bg-card/50 hover:bg-card/80 hover:border-border cursor-pointer transition-all group flex items-center gap-4"
                >
                  <div className="p-2 rounded-md bg-primary/10 group-hover:bg-primary/15 transition-colors">
                    <HelpCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                      {deck.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(deck.createdAt), 'EEEE, d. MMMM yyyy', { locale })}
                    </p>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {deck.questions.length} {t('studyHub.quiz.questions')}
                  </Badge>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default QuizHub;
