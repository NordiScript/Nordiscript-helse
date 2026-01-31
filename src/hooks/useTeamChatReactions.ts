import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface ChatReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

export interface ReactionGroup {
  emoji: string;
  count: number;
  users: string[];
  hasReacted: boolean;
}

const EMOJI_OPTIONS = ["👍", "❤️", "😂", "😮", "😢", "🎉"];

export function useTeamChatReactions(teamId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all reactions for this team's chat
  const reactionsQuery = useQuery({
    queryKey: ["student-team-chat-reactions", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      // Get all message IDs for this team first
      const { data: messages, error: msgError } = await supabase
        .from("student_team_chat")
        .select("id")
        .eq("team_id", teamId);

      if (msgError) throw msgError;
      if (!messages?.length) return [];

      const messageIds = messages.map(m => m.id);

      const { data: reactions, error: reactionsError } = await supabase
        .from("student_team_chat_reactions")
        .select("*")
        .in("message_id", messageIds);

      if (reactionsError) throw reactionsError;
      return (reactions || []) as ChatReaction[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Add reaction
  const addReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("student_team_chat_reactions")
        .insert({
          message_id: messageId,
          user_id: user.id,
          emoji,
        })
        .select()
        .single();

      if (error) {
        // Ignore duplicate constraint errors (user already reacted with this emoji)
        if (error.code === "23505") return null;
        throw error;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-chat-reactions", teamId] });
    },
  });

  // Remove reaction
  const removeReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("student_team_chat_reactions")
        .delete()
        .eq("message_id", messageId)
        .eq("user_id", user.id)
        .eq("emoji", emoji);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-chat-reactions", teamId] });
    },
  });

  // Toggle reaction (add if not exists, remove if exists)
  const toggleReaction = (messageId: string, emoji: string) => {
    const reactions = reactionsQuery.data || [];
    const existingReaction = reactions.find(
      r => r.message_id === messageId && r.user_id === user?.id && r.emoji === emoji
    );

    if (existingReaction) {
      removeReactionMutation.mutate({ messageId, emoji });
    } else {
      addReactionMutation.mutate({ messageId, emoji });
    }
  };

  // Get grouped reactions for a specific message
  const getReactionsForMessage = (messageId: string): ReactionGroup[] => {
    const reactions = reactionsQuery.data || [];
    const messageReactions = reactions.filter(r => r.message_id === messageId);
    
    const grouped = new Map<string, { count: number; users: string[]; hasReacted: boolean }>();
    
    messageReactions.forEach(reaction => {
      const existing = grouped.get(reaction.emoji);
      if (existing) {
        existing.count++;
        existing.users.push(reaction.user_id);
        if (reaction.user_id === user?.id) existing.hasReacted = true;
      } else {
        grouped.set(reaction.emoji, {
          count: 1,
          users: [reaction.user_id],
          hasReacted: reaction.user_id === user?.id,
        });
      }
    });

    return Array.from(grouped.entries()).map(([emoji, data]) => ({
      emoji,
      ...data,
    }));
  };

  // Subscribe to realtime updates
  useEffect(() => {
    if (!teamId || !user?.id) return;

    const channel = supabase
      .channel(`team-chat-reactions-${teamId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_chat_reactions",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["student-team-chat-reactions", teamId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [teamId, user?.id, queryClient]);

  return {
    reactions: reactionsQuery.data || [],
    isLoading: reactionsQuery.isLoading,
    toggleReaction,
    getReactionsForMessage,
    emojiOptions: EMOJI_OPTIONS,
  };
}
