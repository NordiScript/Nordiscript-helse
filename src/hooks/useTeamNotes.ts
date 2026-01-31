import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export interface TeamNote {
  id: string;
  team_id: string;
  title: string;
  content: string | null;
  created_by: string;
  last_edited_by: string | null;
  created_at: string;
  updated_at: string;
}

export function useTeamNotes(teamId: string | undefined) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch all notes for the team
  const notesQuery = useQuery({
    queryKey: ["team-notes", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data, error } = await supabase
        .from("student_team_notes")
        .select("*")
        .eq("team_id", teamId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return data as TeamNote[];
    },
    enabled: !!teamId,
  });

  // Subscribe to realtime updates for notes
  useEffect(() => {
    if (!teamId) return;

    const channel = supabase
      .channel(`team-notes-sync:${teamId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "student_team_notes",
          filter: `team_id=eq.${teamId}`,
        },
        (payload) => {
          console.log("Note change received:", payload.eventType);
          // Invalidate query to refetch notes
          queryClient.invalidateQueries({ queryKey: ["team-notes", teamId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [teamId, queryClient]);

  // Create a new note
  const createNoteMutation = useMutation({
    mutationFn: async ({ title }: { title?: string }) => {
      if (!teamId) throw new Error("No team ID");

      // For testing without auth, use a placeholder user ID
      const userId = crypto.randomUUID();

      const { data, error } = await supabase
        .from("student_team_notes")
        .insert({
          team_id: teamId,
          title: title || t("studyHub.teams.notes.untitled"),
          content: "",
          created_by: userId,
        })
        .select()
        .single();

      if (error) throw error;
      return data as TeamNote;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-notes", teamId] });
      toast.success(t("studyHub.teams.notes.created"));
    },
    onError: (error) => {
      console.error("Failed to create note:", error);
      toast.error(t("studyHub.teams.notes.createError"));
    },
  });

  // Update note
  const updateNoteMutation = useMutation({
    mutationFn: async ({ noteId, title, content }: { noteId: string; title?: string; content?: string }) => {
      const updates: Partial<TeamNote> = {};
      if (title !== undefined) updates.title = title;
      if (content !== undefined) updates.content = content;

      const { data, error } = await supabase
        .from("student_team_notes")
        .update(updates)
        .eq("id", noteId)
        .select()
        .single();

      if (error) throw error;
      return data as TeamNote;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-notes", teamId] });
    },
    onError: (error) => {
      console.error("Failed to update note:", error);
      toast.error(t("studyHub.teams.notes.updateError"));
    },
  });

  // Delete note
  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      const { error } = await supabase
        .from("student_team_notes")
        .delete()
        .eq("id", noteId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-notes", teamId] });
      toast.success(t("studyHub.teams.notes.deleted"));
    },
    onError: (error) => {
      console.error("Failed to delete note:", error);
      toast.error(t("studyHub.teams.notes.deleteError"));
    },
  });

  return {
    notes: notesQuery.data || [],
    isLoading: notesQuery.isLoading,
    error: notesQuery.error,
    createNote: createNoteMutation.mutateAsync,
    updateNote: updateNoteMutation.mutate,
    deleteNote: deleteNoteMutation.mutate,
    isCreating: createNoteMutation.isPending,
    refetch: notesQuery.refetch,
  };
}
