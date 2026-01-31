import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import { toast } from "@/hooks/use-toast";

export interface StudentSubject {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export function useStudentSubjectsManagement() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch all user-created subjects from the dedicated table
  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ["student-subjects-managed", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("student_subjects")
        .select("*")
        .eq("user_id", user.id)
        .order("name");
      
      if (error) throw error;
      return (data || []) as StudentSubject[];
    },
    enabled: !!user?.id,
  });

  // Create a new subject
  const createSubject = useMutation({
    mutationFn: async ({ name, color = "#6366f1" }: { name: string; color?: string }) => {
      if (!user?.id) throw new Error("Not authenticated");
      
      const { data, error } = await supabase
        .from("student_subjects")
        .insert({
          user_id: user.id,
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
      return data as StudentSubject;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-subjects-managed"] });
      queryClient.invalidateQueries({ queryKey: ["student-subjects"] });
      toast({
        title: t("student.subject.created"),
        description: t("student.subject.createdDesc"),
      });
    },
    onError: (error: Error) => {
      if (error.message === "duplicate") {
        toast({
          title: t("student.subject.duplicateError"),
          description: t("student.subject.duplicateErrorDesc"),
          variant: "destructive",
        });
      } else {
        toast({
          title: t("student.error"),
          description: t("student.subject.createError"),
          variant: "destructive",
        });
      }
    },
  });

  // Delete a subject
  const deleteSubject = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("student_subjects")
        .delete()
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-subjects-managed"] });
      queryClient.invalidateQueries({ queryKey: ["student-subjects"] });
      toast({
        title: t("student.subject.deleted"),
        description: t("student.subject.deletedDesc"),
      });
    },
    onError: () => {
      toast({
        title: t("student.error"),
        description: t("student.subject.deleteError"),
        variant: "destructive",
      });
    },
  });

  // Update a subject
  const updateSubject = useMutation({
    mutationFn: async ({ id, name, color }: { id: string; name?: string; color?: string }) => {
      const updates: Partial<StudentSubject> = {};
      if (name) updates.name = name.trim();
      if (color) updates.color = color;
      
      const { data, error } = await supabase
        .from("student_subjects")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data as StudentSubject;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-subjects-managed"] });
      queryClient.invalidateQueries({ queryKey: ["student-subjects"] });
    },
  });

  return {
    subjects,
    isLoading,
    createSubject,
    deleteSubject,
    updateSubject,
  };
}
