import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";

export interface StudentTheme {
  id: string;
  user_id: string;
  subject_id: string;
  name: string;
  color: string | null;
  sort_order: number | null;
  created_at: string;
  updated_at: string;
}

export function useStudentThemesManagement(subjectId?: string) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch themes for a specific subject
  const { data: themes = [], isLoading } = useQuery({
    queryKey: ["student-themes", subjectId, user?.id],
    queryFn: async () => {
      if (!user?.id || !subjectId) return [];

      const { data, error } = await supabase
        .from("student_themes")
        .select("*")
        .eq("user_id", user.id)
        .eq("subject_id", subjectId)
        .order("sort_order")
        .order("name");

      if (error) throw error;
      return (data || []) as StudentTheme[];
    },
    enabled: !!user?.id && !!subjectId,
  });

  // Create a new theme
  const createTheme = useMutation({
    mutationFn: async ({ name, color = "#6366f1" }: { name: string; color?: string }) => {
      if (!user?.id || !subjectId) throw new Error("Not authenticated or no subject");

      const { data, error } = await supabase
        .from("student_themes")
        .insert({
          user_id: user.id,
          subject_id: subjectId,
          name: name.trim(),
          color,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          throw new Error("duplicate");
        }
        throw error;
      }
      return data as StudentTheme;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-themes", subjectId] });
      toast({
        title: t("student.theme.created"),
        description: t("student.theme.createdDesc"),
      });
    },
    onError: (error: Error) => {
      if (error.message === "duplicate") {
        toast({
          title: t("student.theme.duplicateError"),
          description: t("student.theme.duplicateErrorDesc"),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("student.error"),
          description: t("student.theme.createError"),
          variant: "destructive",
        });
      }
    },
  });

  // Delete a theme
  const deleteTheme = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("student_themes")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-themes", subjectId] });
      toast({
        title: t("student.theme.deleted"),
        description: t("student.theme.deletedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("student.error"),
        description: t("student.theme.deleteError"),
        variant: "destructive",
      });
    },
  });

  // Update a theme
  const updateTheme = useMutation({
    mutationFn: async ({ id, name, color }: { id: string; name?: string; color?: string }) => {
      const updates: Partial<StudentTheme> = {};
      if (name) updates.name = name.trim();
      if (color) updates.color = color;

      const { data, error } = await supabase
        .from("student_themes")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as StudentTheme;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-themes", subjectId] });
    },
  });

  return {
    themes,
    isLoading,
    createTheme,
    deleteTheme,
    updateTheme,
  };
}

// Hook to fetch all themes for a user (regardless of subject)
export function useAllStudentThemes() {
  const { user } = useAuth();

  const { data: allThemes = [], isLoading } = useQuery({
    queryKey: ["student-themes-all", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("student_themes")
        .select("*")
        .eq("user_id", user.id)
        .order("name");

      if (error) throw error;
      return (data || []) as StudentTheme[];
    },
    enabled: !!user?.id,
  });

  return { allThemes, isLoading };
}
