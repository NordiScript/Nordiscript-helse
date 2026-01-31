import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfWeek, endOfWeek, startOfDay } from "date-fns";

export interface ImportantDate {
  id: string;
  title: string;
  start_time: string;
  end_time: string | null;
  is_completed: boolean;
  is_all_day: boolean;
  description: string | null;
  subject_id: string | null;
  theme_id: string | null;
  category_id: string | null;
  subject?: {
    id: string;
    name: string;
    color: string;
  } | null;
  theme?: {
    id: string;
    name: string;
    color: string | null;
  } | null;
  category?: {
    id: string;
    name: string;
    color: string;
  } | null;
}

export const useImportantDates = (userId: string | undefined) => {
  const queryClient = useQueryClient();
  const today = startOfDay(new Date());
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

  // Fetch all important dates (upcoming only) with subject/theme/category
  const query = useQuery({
    queryKey: ['important-dates', userId],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('student_calendar_events')
        .select(`
          id, 
          title, 
          start_time,
          end_time,
          is_completed,
          is_all_day,
          description,
          subject_id,
          theme_id,
          category_id,
          subject:student_subjects(id, name, color),
          theme:student_themes(id, name, color),
          category:student_event_categories(id, name, color)
        `)
        .eq('user_id', userId)
        .eq('is_important', true)
        .gte('start_time', today.toISOString())
        .order('start_time', { ascending: true })
        .limit(20);

      if (error) throw error;
      return data as ImportantDate[];
    },
    enabled: !!userId,
  });

  // Fetch this week's important dates with subject/theme/category
  const thisWeekQuery = useQuery({
    queryKey: ['important-dates-this-week', userId],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('student_calendar_events')
        .select(`
          id, 
          title, 
          start_time,
          end_time,
          is_completed,
          is_all_day,
          description,
          subject_id,
          theme_id,
          category_id,
          subject:student_subjects(id, name, color),
          theme:student_themes(id, name, color),
          category:student_event_categories(id, name, color)
        `)
        .eq('user_id', userId)
        .eq('is_important', true)
        .gte('start_time', weekStart.toISOString())
        .lte('start_time', weekEnd.toISOString())
        .order('start_time', { ascending: true });

      if (error) throw error;
      return data as ImportantDate[];
    },
    enabled: !!userId,
  });

  // Create new important date
  const createImportantDate = useMutation({
    mutationFn: async (input: { 
      title: string; 
      date: Date; 
      subject_id?: string | null;
      theme_id?: string | null;
      category_id?: string | null;
      description?: string | null;
      is_all_day?: boolean;
      start_time?: string; // HH:mm format
      end_time?: string; // HH:mm format
    }) => {
      if (!userId) throw new Error('Not authenticated');

      const isAllDay = input.is_all_day ?? true;
      let startTime = new Date(input.date);
      let endTime = new Date(input.date);

      if (!isAllDay && input.start_time) {
        const [hours, minutes] = input.start_time.split(':').map(Number);
        startTime.setHours(hours, minutes, 0, 0);
      } else {
        startTime.setHours(23, 59, 0, 0); // Set to end of day (deadline)
      }

      if (!isAllDay && input.end_time) {
        const [hours, minutes] = input.end_time.split(':').map(Number);
        endTime.setHours(hours, minutes, 0, 0);
      } else {
        endTime = new Date(startTime);
      }

      const { data, error } = await supabase
        .from('student_calendar_events')
        .insert({
          user_id: userId,
          title: input.title,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          is_all_day: isAllDay,
          is_important: true,
          subject_id: input.subject_id || null,
          theme_id: input.theme_id || null,
          category_id: input.category_id || null,
          description: input.description || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  // Update important date (including date, subject, theme, category, description, time)
  const updateImportantDate = useMutation({
    mutationFn: async (input: { 
      id: string;
      title?: string; 
      subject_id?: string | null;
      theme_id?: string | null;
      category_id?: string | null;
      description?: string | null;
      date?: Date;
      start_time?: string; // HH:mm format
      end_time?: string; // HH:mm format
      is_all_day?: boolean;
    }) => {
      const updates: Record<string, unknown> = {};
      if (input.title !== undefined) updates.title = input.title;
      if (input.subject_id !== undefined) updates.subject_id = input.subject_id;
      if (input.theme_id !== undefined) updates.theme_id = input.theme_id;
      if (input.category_id !== undefined) updates.category_id = input.category_id;
      if (input.description !== undefined) updates.description = input.description;
      if (input.is_all_day !== undefined) updates.is_all_day = input.is_all_day;
      
      if (input.date !== undefined) {
        const newDate = new Date(input.date);
        if (input.is_all_day === false && input.start_time) {
          const [hours, minutes] = input.start_time.split(':').map(Number);
          newDate.setHours(hours, minutes, 0, 0);
        } else {
          newDate.setHours(23, 59, 0, 0);
        }
        updates.start_time = newDate.toISOString();
        
        if (input.is_all_day === false && input.end_time) {
          const endDate = new Date(input.date);
          const [hours, minutes] = input.end_time.split(':').map(Number);
          endDate.setHours(hours, minutes, 0, 0);
          updates.end_time = endDate.toISOString();
        } else {
          updates.end_time = newDate.toISOString();
        }
      }
      
      // Handle time-only updates (without date change)
      if (input.start_time !== undefined && input.date === undefined) {
        updates.start_time = input.start_time;
      }
      if (input.end_time !== undefined && input.date === undefined) {
        updates.end_time = input.end_time;
      }

      const { error } = await supabase
        .from('student_calendar_events')
        .update(updates)
        .eq('id', input.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  // Delete important date
  const deleteImportantDate = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('student_calendar_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  // Toggle complete status
  const toggleComplete = useMutation({
    mutationFn: async ({ eventId, isCompleted }: { eventId: string; isCompleted: boolean }) => {
      const { error } = await supabase
        .from('student_calendar_events')
        .update({ 
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null,
        })
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  return {
    importantDates: query.data || [],
    thisWeekDates: thisWeekQuery.data || [],
    isLoading: query.isLoading,
    createImportantDate,
    updateImportantDate,
    deleteImportantDate,
    toggleComplete,
  };
};
