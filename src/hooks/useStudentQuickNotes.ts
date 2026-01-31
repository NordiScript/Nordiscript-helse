import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface QuickNote {
  id: string;
  user_id: string;
  note_type: 'memo' | 'important';
  content: string;
  updated_at: string;
  created_at: string;
}

export const useStudentQuickNotes = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['student-quick-notes', userId],
    queryFn: async () => {
      if (!userId) return { memo: null, important: null };

      const { data, error } = await supabase
        .from('student_quick_notes')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;

      const notes = data as QuickNote[];
      return {
        memo: notes.find(n => n.note_type === 'memo') || null,
        important: notes.find(n => n.note_type === 'important') || null,
      };
    },
    enabled: !!userId,
  });

  const upsertNote = useMutation({
    mutationFn: async ({ noteType, content }: { noteType: 'memo' | 'important'; content: string }) => {
      if (!userId) throw new Error('Not authenticated');

      // Check if note exists
      const { data: existing } = await supabase
        .from('student_quick_notes')
        .select('id')
        .eq('user_id', userId)
        .eq('note_type', noteType)
        .single();

      if (existing) {
        // Update existing
        const { data, error } = await supabase
          .from('student_quick_notes')
          .update({ content })
          .eq('id', existing.id)
          .select()
          .single();

        if (error) throw error;
        return data as QuickNote;
      } else {
        // Insert new
        const { data, error } = await supabase
          .from('student_quick_notes')
          .insert({
            user_id: userId,
            note_type: noteType,
            content,
          })
          .select()
          .single();

        if (error) throw error;
        return data as QuickNote;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-quick-notes', userId] });
    },
  });

  return {
    ...query,
    upsertNote,
  };
};
