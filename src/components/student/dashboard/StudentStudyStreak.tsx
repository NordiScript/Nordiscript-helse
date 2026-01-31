import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Flame, Trophy, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { FlashcardConfetti } from "@/components/student/tabs/FlashcardConfetti";

interface StudyStreakProps {
  streak: number;
  isActiveToday: boolean;
  isLoading?: boolean;
  isNewMilestone?: boolean;
  currentMilestone?: number | null;
}

export const StudentStudyStreak = ({ 
  streak, 
  isActiveToday, 
  isLoading,
  isNewMilestone = false,
  currentMilestone = null,
}: StudyStreakProps) => {
  const { t } = useTranslation();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Trigger celebration on milestone
  useEffect(() => {
    if (isNewMilestone && currentMilestone) {
      // Check if we've already celebrated this milestone in this session
      const celebratedKey = `streak-celebrated-${currentMilestone}`;
      const alreadyCelebrated = sessionStorage.getItem(celebratedKey);
      
      if (!alreadyCelebrated) {
        setShowConfetti(true);
        setShowCelebration(true);
        sessionStorage.setItem(celebratedKey, 'true');
        
        // Auto-hide confetti after 4 seconds
        const confettiTimer = setTimeout(() => setShowConfetti(false), 4000);
        // Auto-hide celebration after 6 seconds
        const celebrationTimer = setTimeout(() => setShowCelebration(false), 6000);
        
        return () => {
          clearTimeout(confettiTimer);
          clearTimeout(celebrationTimer);
        };
      }
    }
  }, [isNewMilestone, currentMilestone]);

  if (isLoading) {
    return (
      <Card className="border-border/60 shadow-soft">
        <CardContent className="py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-muted/50 rounded-md animate-pulse" />
            <div className="space-y-1">
              <div className="h-4 w-20 bg-muted/50 rounded animate-pulse" />
              <div className="h-3 w-32 bg-muted/50 rounded animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStreakMessage = () => {
    if (streak === 0) return t('studentDashboard.streak.startStreak');
    if (streak === 1) return t('studentDashboard.streak.firstDay');
    if (streak < 7) return t('studentDashboard.streak.keepGoing');
    if (streak < 30) return t('studentDashboard.streak.onFire');
    return t('studentDashboard.streak.legendary');
  };

  const getMilestoneMessage = () => {
    if (!currentMilestone) return '';
    if (currentMilestone === 7) return t('studentDashboard.streak.milestone7');
    if (currentMilestone === 14) return t('studentDashboard.streak.milestone14');
    if (currentMilestone === 30) return t('studentDashboard.streak.milestone30');
    if (currentMilestone === 60) return t('studentDashboard.streak.milestone60');
    if (currentMilestone === 100) return t('studentDashboard.streak.milestone100');
    return t('studentDashboard.streak.milestoneLegendary');
  };

  const getFlameColor = () => {
    if (streak === 0) return 'text-muted-foreground/50';
    if (streak < 3) return 'text-orange-400';
    if (streak < 7) return 'text-orange-500';
    if (streak < 14) return 'text-orange-600';
    return 'text-red-500';
  };

  const getBackgroundGlow = () => {
    if (streak === 0) return 'bg-muted/30';
    if (streak < 7) return 'bg-orange-500/10';
    return 'bg-orange-500/20';
  };

  return (
    <>
      <FlashcardConfetti isActive={showConfetti} />
      
      <Card className={cn(
        "border-border/60 shadow-soft overflow-hidden relative transition-all duration-500",
        showCelebration && "ring-2 ring-primary/50 border-primary/30"
      )}>
        {/* Celebration overlay */}
        {showCelebration && currentMilestone && (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 animate-pulse z-0" />
        )}
        
        <CardContent className="py-4 relative z-10">
          {/* Celebration banner */}
          {showCelebration && currentMilestone && (
            <div className="absolute -top-1 -right-1 flex items-center gap-1 px-2 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-bl-md rounded-tr-md animate-scale-in">
              <Trophy className="h-3 w-3" />
              {t('studentDashboard.streak.newMilestone')}
            </div>
          )}
          
          <div className="flex items-center gap-4">
            <div className={cn(
              "p-2.5 rounded-md transition-all duration-500",
              getBackgroundGlow(),
              showCelebration && "animate-bounce"
            )}>
              <Flame className={cn(
                "h-6 w-6 transition-all",
                getFlameColor(),
                streak > 0 && "animate-pulse",
                showCelebration && "scale-125"
              )} />
            </div>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className={cn(
                  "text-2xl font-bold text-foreground transition-all",
                  showCelebration && "text-primary animate-scale-in"
                )}>
                  {streak}
                </span>
                <span className="text-sm text-muted-foreground">
                  {streak === 1 ? t('studentDashboard.streak.day') : t('studentDashboard.streak.days')}
                </span>
                {showCelebration && (
                  <div className="flex gap-0.5 animate-fade-in">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  </div>
                )}
              </div>
              <p className={cn(
                "text-xs transition-all",
                showCelebration ? "text-primary font-medium" : "text-muted-foreground"
              )}>
                {showCelebration ? getMilestoneMessage() : getStreakMessage()}
              </p>
            </div>
            {isActiveToday && streak > 0 && !showCelebration && (
              <div className="px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                {t('studentDashboard.streak.activeToday')}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
};
