import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface QuizProgress {
  session_id: string;
  last_attempted_at: string;
  best_score: number | null;
  total_questions: number | null;
  attempts_count: number;
}

export const useQuizProgress = (sessionId: string | undefined) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch progress for a session
  const { data: progress, isLoading } = useQuery({
    queryKey: ['quiz-progress', sessionId, user?.id],
    queryFn: async (): Promise<QuizProgress | null> => {
      if (!sessionId || !user?.id) return null;

      const { data, error } = await supabase
        .from('student_quiz_progress')
        .select('session_id, last_attempted_at, best_score, total_questions, attempts_count')
        .eq('user_id', user.id)
        .eq('session_id', sessionId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching quiz progress:', error);
        return null;
      }

      return data;
    },
    enabled: !!sessionId && !!user?.id,
  });

  // Record a quiz attempt
  const recordAttempt = useMutation({
    mutationFn: async ({ score, totalQuestions }: { score: number; totalQuestions: number }) => {
      if (!sessionId || !user?.id) throw new Error('Missing session or user');

      // Try to get existing progress
      const { data: existing } = await supabase
        .from('student_quiz_progress')
        .select('id, best_score, attempts_count')
        .eq('user_id', user.id)
        .eq('session_id', sessionId)
        .maybeSingle();

      if (existing) {
        // Update existing record
        const newBestScore = Math.max(existing.best_score || 0, score);
        const { error } = await supabase
          .from('student_quiz_progress')
          .update({
            last_attempted_at: new Date().toISOString(),
            best_score: newBestScore,
            total_questions: totalQuestions,
            attempts_count: existing.attempts_count + 1,
          })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from('student_quiz_progress')
          .insert({
            user_id: user.id,
            session_id: sessionId,
            last_attempted_at: new Date().toISOString(),
            best_score: score,
            total_questions: totalQuestions,
            attempts_count: 1,
          });

        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz-progress', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['student-recommendations'] });
    },
  });

  return {
    progress,
    isLoading,
    recordAttempt,
    hasAttempted: !!progress,
    bestScore: progress?.best_score,
    attemptsCount: progress?.attempts_count || 0,
  };
};
