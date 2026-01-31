import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface ChatNotification {
  type: "chat";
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

export interface TaskNotification {
  type: "task";
  taskId: string;
  teamId: string;
  teamName: string;
  title: string;
  createdBy: string;
  createdByName: string | null;
  createdAt: string;
}

export interface MentionNotification {
  type: "mention";
  messageId: string;
  teamId: string;
  teamName: string;
  message: string;
  senderName: string | null;
  createdAt: string;
}

export type TeamNotification = ChatNotification | TaskNotification | MentionNotification;

export function useTeamNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all notifications
  const notificationsQuery = useQuery({
    queryKey: ["team-notifications", user?.id],
    queryFn: async () => {
      if (!user?.id) return { chats: [], tasks: [], mentions: [] };

      // Get all teams the user is a member of
      const { data: memberships, error: memberError } = await supabase
        .from("student_team_members")
        .select("team_id")
        .eq("user_id", user.id);

      if (memberError) throw memberError;
      if (!memberships?.length) return { chats: [], tasks: [], mentions: [] };

      const teamIds = memberships.map(m => m.team_id);

      // Get team info
      const { data: teams, error: teamsError } = await supabase
        .from("student_teams")
        .select("id, name")
        .in("id", teamIds);

      if (teamsError) throw teamsError;
      const teamMap = new Map(teams?.map(t => [t.id, t.name]) || []);

      // Parallel fetch all notification types
      const [chatResult, taskResult, mentionResult] = await Promise.all([
        fetchChatNotifications(user.id, teamIds, teamMap),
        fetchTaskNotifications(user.id, teamIds, teamMap),
        fetchMentionNotifications(user.id, teamIds, teamMap),
      ]);

      return {
        chats: chatResult,
        tasks: taskResult,
        mentions: mentionResult,
      };
    },
    enabled: !!user?.id,
    refetchInterval: 30000,
  });

  // Mark chat as read
  const markChatAsReadMutation = useMutation({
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
      queryClient.invalidateQueries({ queryKey: ["team-notifications", user?.id] });
    },
  });

  // Mark tasks as read
  const markTasksAsReadMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("student_team_task_read_status")
        .upsert({
          user_id: user.id,
          last_read_at: new Date().toISOString(),
        }, {
          onConflict: "user_id",
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-notifications", user?.id] });
    },
  });

  // Mark mentions as read
  const markMentionsAsReadMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("student_team_mention_read_status")
        .upsert({
          user_id: user.id,
          last_read_at: new Date().toISOString(),
        }, {
          onConflict: "user_id",
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-notifications", user?.id] });
    },
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user?.id) return;

    const chatChannel = supabase
      .channel("team-chat-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "student_team_chat",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["team-notifications", user?.id] });
        }
      )
      .subscribe();

    const taskChannel = supabase
      .channel("team-task-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "student_team_tasks",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["team-notifications", user?.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatChannel);
      supabase.removeChannel(taskChannel);
    };
  }, [user?.id, queryClient]);

  const data = notificationsQuery.data || { chats: [], tasks: [], mentions: [] };
  const totalChatCount = data.chats.reduce((sum, n) => sum + n.unreadCount, 0);
  const totalTaskCount = data.tasks.length;
  const totalMentionCount = data.mentions.length;
  const totalCount = totalChatCount + totalTaskCount + totalMentionCount;

  return {
    chatNotifications: data.chats,
    taskNotifications: data.tasks,
    mentionNotifications: data.mentions,
    totalChatCount,
    totalTaskCount,
    totalMentionCount,
    totalCount,
    isLoading: notificationsQuery.isLoading,
    markChatAsRead: markChatAsReadMutation.mutate,
    markTasksAsRead: markTasksAsReadMutation.mutate,
    markMentionsAsRead: markMentionsAsReadMutation.mutate,
  };
}

// Helper: Fetch chat notifications
async function fetchChatNotifications(
  userId: string,
  teamIds: string[],
  teamMap: Map<string, string>
): Promise<ChatNotification[]> {
  // Get read statuses
  const { data: readStatuses } = await supabase
    .from("student_team_chat_read_status")
    .select("team_id, last_read_at")
    .eq("user_id", userId)
    .in("team_id", teamIds);

  const readStatusMap = new Map(
    readStatuses?.map(rs => [rs.team_id, rs.last_read_at]) || []
  );

  const notifications: ChatNotification[] = [];

  for (const teamId of teamIds) {
    const lastReadAt = readStatusMap.get(teamId);
    
    let query = supabase
      .from("student_team_chat")
      .select("id, message, user_id, created_at", { count: "exact" })
      .eq("team_id", teamId)
      .neq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (lastReadAt) {
      query = query.gt("created_at", lastReadAt);
    }

    const { data: messages, count } = await query;

    if (count && count > 0) {
      const latestMsg = messages?.[0];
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
        type: "chat",
        teamId,
        teamName: teamMap.get(teamId) || "Unknown",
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
}

// Helper: Fetch task notifications (assigned to user)
async function fetchTaskNotifications(
  userId: string,
  teamIds: string[],
  teamMap: Map<string, string>
): Promise<TaskNotification[]> {
  // Get last read status
  const { data: readStatus } = await supabase
    .from("student_team_task_read_status")
    .select("last_read_at")
    .eq("user_id", userId)
    .single();

  const lastReadAt = readStatus?.last_read_at;

  // Get tasks assigned to user after last read
  let query = supabase
    .from("student_team_tasks")
    .select("id, team_id, title, created_by, created_at")
    .eq("assigned_to", userId)
    .neq("created_by", userId) // Don't notify for self-assigned tasks
    .in("team_id", teamIds)
    .order("created_at", { ascending: false })
    .limit(10);

  if (lastReadAt) {
    query = query.gt("created_at", lastReadAt);
  }

  const { data: tasks } = await query;

  if (!tasks?.length) return [];

  // Get creator profiles
  const creatorIds = [...new Set(tasks.map(t => t.created_by))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("user_id, full_name")
    .in("user_id", creatorIds);

  const profileMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);

  return tasks.map(task => ({
    type: "task" as const,
    taskId: task.id,
    teamId: task.team_id,
    teamName: teamMap.get(task.team_id) || "Unknown",
    title: task.title,
    createdBy: task.created_by,
    createdByName: profileMap.get(task.created_by) || null,
    createdAt: task.created_at,
  }));
}

// Helper: Fetch mention notifications
async function fetchMentionNotifications(
  userId: string,
  teamIds: string[],
  teamMap: Map<string, string>
): Promise<MentionNotification[]> {
  // Get last read status
  const { data: readStatus } = await supabase
    .from("student_team_mention_read_status")
    .select("last_read_at")
    .eq("user_id", userId)
    .single();

  const lastReadAt = readStatus?.last_read_at;

  // Get messages where user is mentioned
  let query = supabase
    .from("student_team_chat")
    .select("id, team_id, message, user_id, created_at, mentions")
    .contains("mentions", [userId])
    .neq("user_id", userId) // Don't notify for self-mentions
    .in("team_id", teamIds)
    .order("created_at", { ascending: false })
    .limit(10);

  if (lastReadAt) {
    query = query.gt("created_at", lastReadAt);
  }

  const { data: messages } = await query;

  if (!messages?.length) return [];

  // Get sender profiles
  const senderIds = [...new Set(messages.map(m => m.user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("user_id, full_name")
    .in("user_id", senderIds);

  const profileMap = new Map(profiles?.map(p => [p.user_id, p.full_name]) || []);

  return messages.map(msg => ({
    type: "mention" as const,
    messageId: msg.id,
    teamId: msg.team_id,
    teamName: teamMap.get(msg.team_id) || "Unknown",
    message: msg.message,
    senderName: profileMap.get(msg.user_id) || null,
    createdAt: msg.created_at,
  }));
}
