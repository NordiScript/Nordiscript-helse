import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfDay, subDays, isSameDay } from "date-fns";

// Milestones that trigger celebration
export const STREAK_MILESTONES = [7, 14, 30, 60, 100, 365];

export interface StreakData {
  streak: number;
  isActiveToday: boolean;
  isNewMilestone: boolean;
  currentMilestone: number | null;
}

export const useStudentStreak = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['student-streak', userId],
    queryFn: async (): Promise<StreakData> => {
      if (!userId) return { streak: 0, isActiveToday: false, isNewMilestone: false, currentMilestone: null };

      // Get all session dates for the user
      const { data } = await supabase
        .from('student_sessions')
        .select('created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!data || data.length === 0) {
        return { streak: 0, isActiveToday: false, isNewMilestone: false, currentMilestone: null };
      }

      // Get unique dates (normalized to start of day)
      const uniqueDates = new Set<string>();
      data.forEach(session => {
        const dateStr = startOfDay(new Date(session.created_at)).toISOString();
        uniqueDates.add(dateStr);
      });

      const sortedDates = Array.from(uniqueDates)
        .map(d => new Date(d))
        .sort((a, b) => b.getTime() - a.getTime());

      const today = startOfDay(new Date());
      const yesterday = startOfDay(subDays(new Date(), 1));

      // Check if active today
      const isActiveToday = sortedDates.length > 0 && isSameDay(sortedDates[0], today);

      // Calculate streak
      let streak = 0;
      let checkDate = isActiveToday ? today : yesterday;

      // If not active today and most recent activity is not yesterday, streak is 0
      if (!isActiveToday && sortedDates.length > 0 && !isSameDay(sortedDates[0], yesterday)) {
        return { streak: 0, isActiveToday: false, isNewMilestone: false, currentMilestone: null };
      }

      // Count consecutive days
      for (const date of sortedDates) {
        if (isSameDay(date, checkDate)) {
          streak++;
          checkDate = subDays(checkDate, 1);
        } else if (date < checkDate) {
          // Gap in streak
          break;
        }
      }

      // Check if current streak is a milestone and if it was just achieved today
      const currentMilestone = STREAK_MILESTONES.includes(streak) ? streak : null;
      const isNewMilestone = currentMilestone !== null && isActiveToday;

      return { streak, isActiveToday, isNewMilestone, currentMilestone };
    },
    enabled: !!userId,
  });
};
