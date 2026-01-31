import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Flame, Trophy, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { FlashcardConfetti } from "@/components/student/tabs/FlashcardConfetti";

interface StudentStreakBadgeProps {
  streak: number;
  isActiveToday: boolean;
  isLoading?: boolean;
  isNewMilestone?: boolean;
  currentMilestone?: number | null;
}

export const StudentStreakBadge = ({ 
  streak, 
  isActiveToday, 
  isLoading,
  isNewMilestone = false,
  currentMilestone = null,
}: StudentStreakBadgeProps) => {
  const { t } = useTranslation();
  const [showConfetti, setShowConfetti] = useState(false);

  // Trigger celebration on milestone
  useEffect(() => {
    if (isNewMilestone && currentMilestone) {
      const celebratedKey = `streak-celebrated-${currentMilestone}`;
      const alreadyCelebrated = sessionStorage.getItem(celebratedKey);
      
      if (!alreadyCelebrated) {
        setShowConfetti(true);
        sessionStorage.setItem(celebratedKey, 'true');
        
        const timer = setTimeout(() => setShowConfetti(false), 4000);
        return () => clearTimeout(timer);
      }
    }
  }, [isNewMilestone, currentMilestone]);

  const getStreakMessage = () => {
    if (streak === 0) return t('studentDashboard.streak.startStreak');
    if (streak === 1) return t('studentDashboard.streak.firstDay');
    if (streak < 7) return t('studentDashboard.streak.keepGoing');
    if (streak < 30) return t('studentDashboard.streak.onFire');
    return t('studentDashboard.streak.legendary');
  };

  const getFlameColor = () => {
    if (streak === 0) return 'text-[#A0B8B0]';
    if (streak < 3) return 'text-[#FFB347]';
    if (streak < 7) return 'text-[#FF8C42]';
    if (streak < 14) return 'text-[#FF6B35]';
    return 'text-[#FF4136]';
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="h-4 w-4 bg-muted/50 rounded animate-pulse" />
        <div className="h-4 w-6 bg-muted/50 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <>
      <FlashcardConfetti isActive={showConfetti} />
      
      <div className="flex flex-col items-end">
        <div className="flex items-center gap-1.5">
          <Flame className={cn(
            "h-4 w-4 transition-all",
            getFlameColor(),
            streak > 0 && "animate-pulse"
          )} />
          <span className="text-lg font-bold text-[#E8F5F0]">
            {streak}
          </span>
          <span className="text-xs text-[#A0B8B0]">
            {streak === 1 ? t('studentDashboard.streak.day') : t('studentDashboard.streak.days')}
          </span>
          {isNewMilestone && currentMilestone && (
            <Trophy className="h-3.5 w-3.5 text-yellow-500" />
          )}
        </div>
        <p className="text-xs text-[#A0B8B0]">
          {getStreakMessage()}
        </p>
      </div>
    </>
  );
};
