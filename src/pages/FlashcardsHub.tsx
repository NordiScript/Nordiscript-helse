import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Brain, ChevronLeft, ChevronRight, RotateCcw, Layers, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHeader } from "@/contexts/HeaderContext";
import { useFlashcardDecks, type FlashcardDeck } from "@/hooks/useStudentStudyHub";
import { cn } from "@/lib/utils";
import { FlashcardConfetti } from "@/components/student/tabs/FlashcardConfetti";
import { getDateLocale } from "@/lib/formatUtils";
import type { Flashcard } from "@/components/student/tabs/FlashcardsTab";

const FlashcardsHub = () => {
  const { t, i18n } = useTranslation();
  const locale = getDateLocale(i18n.language);
  const { setLeftContent } = useHeader();
  const { data: decks, isLoading } = useFlashcardDecks();
  
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);
  const [studyAllMode, setStudyAllMode] = useState(false);
  const [allCards, setAllCards] = useState<Flashcard[]>([]);
  
  // Flashcard study state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [seenCards, setSeenCards] = useState<Set<number>>(new Set([0]));
  const [showConfetti, setShowConfetti] = useState(false);
  const [hasCompletedOnce, setHasCompletedOnce] = useState(false);

  // Set header
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className="text-lg font-semibold text-foreground">{t('studyHub.flashcards.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('studyHub.flashcards.subtitle')}</p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent]);

  // Prepare all cards for study all mode
  useEffect(() => {
    if (decks && studyAllMode) {
      const combined = decks.flatMap(d => d.cards);
      // Shuffle
      const shuffled = [...combined].sort(() => Math.random() - 0.5);
      setAllCards(shuffled);
    }
  }, [decks, studyAllMode]);

  const activeCards = studyAllMode ? allCards : (selectedDeck?.cards || []);
  const totalCards = activeCards.length;

  // Reset when deck changes
  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSeenCards(new Set([0]));
    setHasCompletedOnce(false);
  }, [selectedDeck, studyAllMode]);

  // Track seen cards
  useEffect(() => {
    if (activeCards.length > 0 && currentIndex >= 0) {
      setSeenCards(prev => new Set([...prev, currentIndex]));
    }
  }, [currentIndex, activeCards.length]);

  // Check completion
  useEffect(() => {
    if (activeCards.length > 0 && seenCards.size === totalCards && !hasCompletedOnce) {
      setHasCompletedOnce(true);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }
  }, [seenCards, totalCards, activeCards.length, hasCompletedOnce]);

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  const goToNext = () => {
    if (currentIndex < totalCards - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
    }
  };

  const handleFlip = () => setIsFlipped(prev => !prev);

  const handleReset = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setSeenCards(new Set([0]));
    setHasCompletedOnce(false);
  };

  const handleBack = () => {
    setSelectedDeck(null);
    setStudyAllMode(false);
  };

  const handleStudyAll = () => {
    setStudyAllMode(true);
    setSelectedDeck(null);
  };

  const currentCard = activeCards[currentIndex];

  // Study view
  if (selectedDeck || studyAllMode) {
    return (
      <div className="space-y-6">
        <FlashcardConfetti isActive={showConfetti} />
        
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            {t('studyHub.back')}
          </Button>
          <div className="flex-1">
            <h2 className="font-semibold">
              {studyAllMode ? t('studyHub.flashcards.allCards') : selectedDeck?.title}
            </h2>
            <p className="text-sm text-muted-foreground">
              {totalCards} {t('studyHub.flashcards.cards')}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
            <RotateCcw className="h-4 w-4" />
            {t('student.flashcards.reset')}
          </Button>
        </div>

        <div className="flex flex-col items-center justify-center min-h-[400px]">
          {hasCompletedOnce && (
            <div className="text-center animate-fade-in mb-6">
              <p className="text-lg font-medium text-primary">
                {t("student.flashcards.completed")} 🎉
              </p>
            </div>
          )}

          {currentCard && (
            <>
              <div 
                className="w-full max-w-lg perspective-1000 cursor-pointer"
                onClick={handleFlip}
                role="button"
                tabIndex={0}
              >
                <div 
                  className={cn(
                    "relative w-full min-h-[280px] transition-transform duration-500 transform-style-3d",
                    isFlipped && "rotate-y-180"
                  )}
                >
                  <div className={cn(
                    "absolute inset-0 backface-hidden rounded-md border border-border/60 bg-card shadow-md p-6 flex flex-col items-center justify-center text-center",
                    "hover:shadow-lg transition-shadow"
                  )}>
                    <span className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
                      {t("student.flashcards.question")}
                    </span>
                    <p className="text-xl font-semibold text-foreground leading-relaxed">
                      {currentCard.front}
                    </p>
                    <span className="mt-4 text-xs text-muted-foreground">
                      {t("student.flashcards.clickToFlip")}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "absolute inset-0 backface-hidden rotate-y-180 rounded-md border border-border/60 bg-muted/30 shadow-md p-6 flex flex-col items-center justify-center text-center",
                    "hover:shadow-lg transition-shadow"
                  )}>
                    <span className="text-xs text-muted-foreground uppercase tracking-wide mb-3">
                      {t("student.flashcards.answer")}
                    </span>
                    <p className="text-lg text-foreground/90 leading-relaxed">
                      {currentCard.back}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-6">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToPrevious}
                  disabled={currentIndex === 0}
                  className="h-10 w-10 rounded-sm"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                
                <span className="text-sm text-muted-foreground min-w-[80px] text-center">
                  {currentIndex + 1} / {totalCards}
                </span>
                
                <Button
                  variant="outline"
                  size="icon"
                  onClick={goToNext}
                  disabled={currentIndex === totalCards - 1}
                  className="h-10 w-10 rounded-sm"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              <p className="text-xs text-muted-foreground mt-4">
                {t("student.flashcards.seenCount", { seen: seenCards.size, total: totalCards })}
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  // Deck selection view
  const totalAllCards = decks?.reduce((sum, d) => sum + d.cards.length, 0) || 0;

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

      {/* Study All Card - always show when there are decks */}
      {decks && decks.length >= 1 && (
        <Card 
          className="cursor-pointer hover:shadow-elevated transition-all border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10"
          onClick={handleStudyAll}
        >
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-md bg-primary/20">
              <Shuffle className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground">{t('studyHub.flashcards.studyAll')}</p>
              <p className="text-sm text-muted-foreground">
                {t('studyHub.flashcards.studyAllDesc', { count: totalAllCards, decks: decks.length })}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
      )}

      {/* Deck List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            {t('studyHub.flashcards.yourDecks')}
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
              <Layers className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">{t('studyHub.flashcards.noDecks')}</p>
              <Link to="/student/dashboard/new">
                <Button size="sm">{t('studyHub.flashcards.recordLecture')}</Button>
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
                    <Brain className="h-5 w-5 text-primary" />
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
                    {deck.cards.length} {t('studyHub.flashcards.cards')}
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

export default FlashcardsHub;
