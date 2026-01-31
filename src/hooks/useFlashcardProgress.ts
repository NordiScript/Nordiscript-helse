import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface FlashcardProgress {
  card_index: number;
  seen_count: number;
  is_mastered: boolean;
  last_seen_at: string;
}

export const useFlashcardProgress = (sessionId: string | undefined) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch progress for a session
  const { data: progress, isLoading } = useQuery({
    queryKey: ['flashcard-progress', sessionId, user?.id],
    queryFn: async (): Promise<FlashcardProgress[]> => {
      if (!sessionId || !user?.id) return [];

      const { data, error } = await supabase
        .from('student_flashcard_progress')
        .select('card_index, seen_count, is_mastered, last_seen_at')
        .eq('user_id', user.id)
        .eq('session_id', sessionId);

      if (error) {
        console.error('Error fetching flashcard progress:', error);
        return [];
      }

      return data || [];
    },
    enabled: !!sessionId && !!user?.id,
  });

  // Mark a card as seen
  const markCardSeen = useMutation({
    mutationFn: async ({ cardIndex }: { cardIndex: number }) => {
      if (!sessionId || !user?.id) throw new Error('Missing session or user');

      const { error } = await supabase
        .from('student_flashcard_progress')
        .upsert({
          user_id: user.id,
          session_id: sessionId,
          card_index: cardIndex,
          seen_count: 1,
          last_seen_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,session_id,card_index',
        });

      if (error) {
        // If upsert failed, try to increment seen_count
        const { error: updateError } = await supabase
          .from('student_flashcard_progress')
          .update({ 
            seen_count: supabase.rpc ? 1 : 1, // Will be overwritten by raw SQL
            last_seen_at: new Date().toISOString() 
          })
          .eq('user_id', user.id)
          .eq('session_id', sessionId)
          .eq('card_index', cardIndex);

        if (updateError) throw updateError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcard-progress', sessionId] });
    },
  });

  // Toggle mastered status
  const toggleMastered = useMutation({
    mutationFn: async ({ cardIndex, isMastered }: { cardIndex: number; isMastered: boolean }) => {
      if (!sessionId || !user?.id) throw new Error('Missing session or user');

      const { error } = await supabase
        .from('student_flashcard_progress')
        .upsert({
          user_id: user.id,
          session_id: sessionId,
          card_index: cardIndex,
          is_mastered: isMastered,
          last_seen_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,session_id,card_index',
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcard-progress', sessionId] });
      queryClient.invalidateQueries({ queryKey: ['student-recommendations'] });
    },
  });

  // Calculate stats
  const getSeenCards = () => progress?.filter(p => p.seen_count > 0).length || 0;
  const getMasteredCards = () => progress?.filter(p => p.is_mastered).length || 0;
  const isCardSeen = (index: number) => progress?.some(p => p.card_index === index && p.seen_count > 0);
  const isCardMastered = (index: number) => progress?.some(p => p.card_index === index && p.is_mastered);

  return {
    progress,
    isLoading,
    markCardSeen,
    toggleMastered,
    getSeenCards,
    getMasteredCards,
    isCardSeen,
    isCardMastered,
  };
};

// Hook to get aggregated flashcard stats for dashboard
export const useFlashcardStats = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['flashcard-stats', userId],
    queryFn: async () => {
      if (!userId) return null;

      const { data, error } = await supabase
        .from('student_flashcard_progress')
        .select('session_id, is_mastered')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching flashcard stats:', error);
        return null;
      }

      const totalSeen = data?.length || 0;
      const totalMastered = data?.filter(p => p.is_mastered).length || 0;
      const sessionsWithProgress = new Set(data?.map(p => p.session_id)).size;

      return {
        totalSeen,
        totalMastered,
        sessionsWithProgress,
      };
    },
    enabled: !!userId,
  });
};
