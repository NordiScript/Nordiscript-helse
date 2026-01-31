import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import type { StudentTeamChat } from "@/hooks/useStudentTeams";

export function useTeamChat(teamId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch chat messages
  const messagesQuery = useQuery({
    queryKey: ["student-team-chat", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data: messages, error: messagesError } = await supabase
        .from("student_team_chat")
        .select("id, team_id, user_id, message, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: true })
        .limit(100);

      if (messagesError) throw messagesError;
      if (!messages?.length) return [];

      // Fetch profiles separately
      const userIds = [...new Set(messages.map(m => m.user_id))];
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      return messages.map(msg => ({
        ...msg,
        profile: profileMap.get(msg.user_id) || null,
      })) as StudentTeamChat[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Send message with optional mentions
  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, mentions = [] }: { message: string; mentions?: string[] }) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      const { data, error } = await supabase
        .from("student_team_chat")
        .insert({
          team_id: teamId,
          user_id: user.id,
          message,
          mentions,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
      toast.error(t("studyHub.teams.chat.sendError"));
    },
  });

  // Delete message (own messages only)
  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: string) => {
      const { error } = await supabase
        .from("student_team_chat")
        .delete()
        .eq("id", messageId)
        .eq("user_id", user?.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-chat", teamId] });
    },
    onError: (error) => {
      console.error("Failed to delete message:", error);
      toast.error(t("studyHub.teams.chat.deleteError"));
    },
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!teamId || !user?.id) return;

    const channel = supabase
      .channel(`team-chat-${teamId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_chat",
          filter: `team_id=eq.${teamId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["student-team-chat", teamId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [teamId, user?.id, queryClient]);

  return {
    messages: messagesQuery.data || [],
    isLoading: messagesQuery.isLoading,
    error: messagesQuery.error,
    sendMessage: sendMessageMutation.mutate,
    deleteMessage: deleteMessageMutation.mutate,
    isSending: sendMessageMutation.isPending,
  };
}
