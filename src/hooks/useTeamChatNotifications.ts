import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface UnreadChatNotification {
  teamId: string;
  teamName: string;
  unreadCount: number;
  latestMessage: {
    id: string;
    message: string;
    senderName: string | null;
    createdAt: string;
  } | null;
}

export function useTeamChatNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch unread chat counts for all user's teams
  const notificationsQuery = useQuery({
    queryKey: ["team-chat-notifications", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // First, get all teams the user is a member of
      const { data: memberships, error: memberError } = await supabase
        .from("student_team_members")
        .select("team_id")
        .eq("user_id", user.id);

      if (memberError) throw memberError;
      if (!memberships?.length) return [];

      const teamIds = memberships.map(m => m.team_id);

      // Get team info
      const { data: teams, error: teamsError } = await supabase
        .from("student_teams")
        .select("id, name")
        .in("id", teamIds);

      if (teamsError) throw teamsError;

      // Get user's read status for each team
      const { data: readStatuses, error: readError } = await supabase
        .from("student_team_chat_read_status")
        .select("team_id, last_read_at")
        .eq("user_id", user.id)
        .in("team_id", teamIds);

      if (readError) throw readError;

      const readStatusMap = new Map(
        readStatuses?.map(rs => [rs.team_id, rs.last_read_at]) || []
      );

      // For each team, count unread messages and get latest
      const notifications: UnreadChatNotification[] = [];

      for (const team of teams || []) {
        const lastReadAt = readStatusMap.get(team.id);
        
        // Count messages after last read (excluding user's own messages)
        let query = supabase
          .from("student_team_chat")
          .select("id, message, user_id, created_at", { count: "exact" })
          .eq("team_id", team.id)
          .neq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1);

        if (lastReadAt) {
          query = query.gt("created_at", lastReadAt);
        }

        const { data: messages, count, error: msgError } = await query;

        if (msgError) {
          console.error("Error fetching messages for team:", team.id, msgError);
          continue;
        }

        if (count && count > 0) {
          const latestMsg = messages?.[0];
          
          // Get sender profile if there's a message
          let senderName: string | null = null;
          if (latestMsg) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("full_name")
              .eq("user_id", latestMsg.user_id)
              .single();
            senderName = profile?.full_name || null;
          }

          notifications.push({
            teamId: team.id,
            teamName: team.name,
            unreadCount: count,
            latestMessage: latestMsg ? {
              id: latestMsg.id,
              message: latestMsg.message,
              senderName,
              createdAt: latestMsg.created_at,
            } : null,
          });
        }
      }

      return notifications;
    },
    enabled: !!user?.id,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Mark team as read
  const markTeamAsReadMutation = useMutation({
    mutationFn: async (teamId: string) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("student_team_chat_read_status")
        .upsert({
          team_id: teamId,
          user_id: user.id,
          last_read_at: new Date().toISOString(),
        }, {
          onConflict: "team_id,user_id",
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-chat-notifications", user?.id] });
    },
  });

  // Subscribe to realtime chat updates
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel("team-chat-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "student_team_chat",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["team-chat-notifications", user?.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);

  const totalUnreadCount = notificationsQuery.data?.reduce(
    (sum, n) => sum + n.unreadCount, 
    0
  ) || 0;

  return {
    notifications: notificationsQuery.data || [],
    totalUnreadCount,
    isLoading: notificationsQuery.isLoading,
    markTeamAsRead: markTeamAsReadMutation.mutate,
  };
}
