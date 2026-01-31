import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";

export interface TeamTask {
  id: string;
  team_id: string;
  created_by: string;
  assigned_to: string | null;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  completed_at: string | null;
  completed_by: string | null;
  created_at: string;
  updated_at: string;
  creator_profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
  assignee_profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export function useTeamTasks(teamId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch tasks
  const tasksQuery = useQuery({
    queryKey: ["student-team-tasks", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data: tasks, error } = await supabase
        .from("student_team_tasks")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!tasks?.length) return [];

      // Fetch creator and assignee profiles
      const userIds = [...new Set([
        ...tasks.map(t => t.created_by),
        ...tasks.filter(t => t.assigned_to).map(t => t.assigned_to as string)
      ])];

      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      return tasks.map(task => ({
        ...task,
        creator_profile: profileMap.get(task.created_by) || null,
        assignee_profile: task.assigned_to ? profileMap.get(task.assigned_to) || null : null,
      })) as TeamTask[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!teamId) return;

    const channel = supabase
      .channel(`team-tasks-${teamId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_tasks",
          filter: `team_id=eq.${teamId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["student-team-tasks", teamId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [teamId, queryClient]);

  // Create task
  const createTaskMutation = useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      assigned_to?: string;
      due_date?: string;
      priority?: "low" | "medium" | "high";
    }) => {
      if (!user?.id || !teamId) throw new Error("Not authenticated");

      const { data: task, error } = await supabase
        .from("student_team_tasks")
        .insert({
          team_id: teamId,
          created_by: user.id,
          title: data.title,
          description: data.description || null,
          assigned_to: data.assigned_to || null,
          due_date: data.due_date || null,
          priority: data.priority || "medium",
        })
        .select()
        .single();

      if (error) throw error;
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-tasks", teamId] });
      toast.success(t("studyHub.teams.tasks.created"));
    },
    onError: (error) => {
      console.error("Failed to create task:", error);
      toast.error(t("studyHub.teams.tasks.createError"));
    },
  });

  // Update task
  const updateTaskMutation = useMutation({
    mutationFn: async (data: {
      taskId: string;
      title?: string;
      description?: string;
      assigned_to?: string | null;
      due_date?: string | null;
      priority?: "low" | "medium" | "high";
      status?: "todo" | "in_progress" | "done";
    }) => {
      const updates: Record<string, unknown> = {};
      if (data.title !== undefined) updates.title = data.title;
      if (data.description !== undefined) updates.description = data.description;
      if (data.assigned_to !== undefined) updates.assigned_to = data.assigned_to;
      if (data.due_date !== undefined) updates.due_date = data.due_date;
      if (data.priority !== undefined) updates.priority = data.priority;
      if (data.status !== undefined) {
        updates.status = data.status;
        if (data.status === "done") {
          updates.completed_at = new Date().toISOString();
          updates.completed_by = user?.id;
        } else {
          updates.completed_at = null;
          updates.completed_by = null;
        }
      }

      const { error } = await supabase
        .from("student_team_tasks")
        .update(updates)
        .eq("id", data.taskId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-tasks", teamId] });
    },
    onError: (error) => {
      console.error("Failed to update task:", error);
      toast.error(t("studyHub.teams.tasks.updateError"));
    },
  });

  // Delete task
  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase
        .from("student_team_tasks")
        .delete()
        .eq("id", taskId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-tasks", teamId] });
      toast.success(t("studyHub.teams.tasks.deleted"));
    },
    onError: (error) => {
      console.error("Failed to delete task:", error);
      toast.error(t("studyHub.teams.tasks.deleteError"));
    },
  });

  return {
    tasks: tasksQuery.data || [],
    isLoading: tasksQuery.isLoading,
    error: tasksQuery.error,
    createTask: createTaskMutation.mutate,
    updateTask: updateTaskMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
    isCreating: createTaskMutation.isPending,
  };
}
