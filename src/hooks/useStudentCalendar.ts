import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays } from "date-fns";
import { useTranslation } from "react-i18next";
import { useStudentRecommendations, type Recommendation } from "./useStudentRecommendations";

export interface EventCategory {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: string | null;
  is_system: boolean;
  sort_order: number;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string | null;
  is_all_day: boolean;
  is_recommendation: boolean;
  recommendation_type: string | null;
  session_id: string | null;
  is_completed: boolean;
  completed_at: string | null;
  is_important: boolean;
  category?: EventCategory;
}

export interface CreateEventInput {
  category_id?: string;
  title: string;
  description?: string;
  start_time: Date;
  end_time?: Date;
  is_all_day?: boolean;
  is_important?: boolean;
  subject_id?: string | null;
  theme_id?: string | null;
}

export interface UpdateEventInput extends Partial<CreateEventInput> {
  id: string;
  is_completed?: boolean;
}

// Initialize default categories via RPC
async function initDefaultCategories(userId: string): Promise<void> {
  await supabase.rpc('init_student_default_categories', { p_user_id: userId });
}

export const useEventCategories = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['student-event-categories', userId],
    queryFn: async () => {
      if (!userId) return [];

      // First, ensure default categories exist
      await initDefaultCategories(userId);

      const { data, error } = await supabase
        .from('student_event_categories')
        .select('*')
        .eq('user_id', userId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as EventCategory[];
    },
    enabled: !!userId,
  });

  const createCategory = useMutation({
    mutationFn: async (input: { name: string; color: string; icon?: string }) => {
      if (!userId) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('student_event_categories')
        .insert({
          user_id: userId,
          name: input.name,
          color: input.color,
          icon: input.icon,
          is_system: false,
          sort_order: 100,
        })
        .select()
        .single();

      if (error) throw error;
      return data as EventCategory;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-event-categories', userId] });
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (categoryId: string) => {
      const { error } = await supabase
        .from('student_event_categories')
        .delete()
        .eq('id', categoryId)
        .eq('is_system', false);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-event-categories', userId] });
    },
  });

  return {
    ...query,
    createCategory,
    deleteCategory,
  };
};

export const useCalendarEvents = (
  userId: string | undefined,
  viewDate: Date,
  viewMode: 'week' | 'month'
) => {
  const queryClient = useQueryClient();
  
  // Get date range based on view mode
  const getDateRange = () => {
    if (viewMode === 'week') {
      return {
        start: startOfWeek(viewDate, { weekStartsOn: 1 }),
        end: endOfWeek(viewDate, { weekStartsOn: 1 }),
      };
    }
    return {
      start: startOfMonth(viewDate),
      end: endOfMonth(viewDate),
    };
  };

  const { start, end } = getDateRange();

  const query = useQuery({
    queryKey: ['student-calendar-events', userId, start.toISOString(), end.toISOString()],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('student_calendar_events')
        .select(`
          *,
          category:student_event_categories(*)
        `)
        .eq('user_id', userId)
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())
        .order('start_time', { ascending: true });

      if (error) throw error;
      return data as (CalendarEvent & { category: EventCategory | null })[];
    },
    enabled: !!userId,
  });

  const createEvent = useMutation({
    mutationFn: async (input: CreateEventInput) => {
      if (!userId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('student_calendar_events')
        .insert({
          user_id: userId,
          category_id: input.category_id,
          title: input.title,
          description: input.description,
          start_time: input.start_time.toISOString(),
          end_time: input.end_time?.toISOString(),
          is_all_day: input.is_all_day || false,
          is_important: input.is_important || false,
          subject_id: input.subject_id || null,
          theme_id: input.theme_id || null,
        })
        .select(`
          *,
          category:student_event_categories(*)
        `)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
    },
  });

  const updateEvent = useMutation({
    mutationFn: async (input: UpdateEventInput) => {
      const updateData: Record<string, unknown> = {};
      
      if (input.title !== undefined) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.category_id !== undefined) updateData.category_id = input.category_id;
      if (input.start_time !== undefined) updateData.start_time = input.start_time.toISOString();
      if (input.end_time !== undefined) updateData.end_time = input.end_time.toISOString();
      if (input.is_all_day !== undefined) updateData.is_all_day = input.is_all_day;
      if (input.is_important !== undefined) updateData.is_important = input.is_important;
      if (input.subject_id !== undefined) updateData.subject_id = input.subject_id;
      if (input.theme_id !== undefined) updateData.theme_id = input.theme_id;
      if (input.is_completed !== undefined) {
        updateData.is_completed = input.is_completed;
        updateData.completed_at = input.is_completed ? new Date().toISOString() : null;
      }

      const { data, error } = await supabase
        .from('student_calendar_events')
        .update(updateData)
        .eq('id', input.id)
        .select(`
          *,
          category:student_event_categories(*)
        `)
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates'] });
      queryClient.invalidateQueries({ queryKey: ['important-dates-this-week'] });
    },
  });

  const deleteEvent = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('student_calendar_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  return {
    ...query,
    createEvent,
    updateEvent,
    deleteEvent,
    dateRange: { start, end },
  };
};

// Hook to sync recommendations to calendar
export const useSyncRecommendationsToCalendar = (userId: string | undefined) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { data: recommendations } = useStudentRecommendations(userId);
  const { data: categories } = useEventCategories(userId);

  // Helper to get localized recommendation title
  const getRecommendationTitle = (rec: Recommendation): string => {
    const typeKey = rec.type as 'flashcards' | 'quiz' | 'notes' | 'glossary' | 'manual_notes';
    const prefix = t(`recommendations.types.${typeKey}`);
    const title = rec.sessionTitle || t('recommendations.sessionFallback');
    return `${prefix}: ${title}`;
  };

  // Helper to get localized description
  const getRecommendationDescription = (rec: Recommendation): string => {
    const days = rec.daysSinceLastUse || 0;
    return t('recommendations.description', { days });
  };

  const syncRecommendations = useMutation({
    mutationFn: async () => {
      if (!userId || !recommendations || !categories) return;

      // Find the "Recommended" category by checking for system category with sort_order 10
      const recommendedCategory = categories.find(c => c.is_system && c.sort_order === 10);
      if (!recommendedCategory) return;

      // Get existing recommendation events for this week
      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

      const { data: existingEvents } = await supabase
        .from('student_calendar_events')
        .select('session_id, recommendation_type')
        .eq('user_id', userId)
        .eq('is_recommendation', true)
        .gte('start_time', weekStart.toISOString())
        .lte('start_time', weekEnd.toISOString());

      const existingKeys = new Set(
        existingEvents?.map((e) => 
          `${e.session_id}-${e.recommendation_type}`
        ) || []
      );

      // Filter recommendations that aren't already in calendar
      const newRecommendations = recommendations.filter(
        rec => !existingKeys.has(`${rec.sessionId}-${rec.type}`)
      );

      if (newRecommendations.length === 0) return;

      // Distribute recommendations across the week
      const today = new Date();
      const eventsToCreate = newRecommendations.map((rec, index) => {
        // Spread recommendations across remaining days of the week
        const dayOffset = Math.min(index, 6);
        const eventDate = addDays(today, dayOffset);
        eventDate.setHours(9 + (index % 8), 0, 0, 0); // Distribute between 9:00-17:00

        return {
          user_id: userId,
          category_id: recommendedCategory.id,
          title: getRecommendationTitle(rec),
          description: getRecommendationDescription(rec),
          start_time: eventDate.toISOString(),
          end_time: new Date(eventDate.getTime() + 30 * 60 * 1000).toISOString(), // 30 min
          is_all_day: false,
          is_recommendation: true,
          recommendation_type: rec.type,
          session_id: rec.sessionId,
        };
      });

      const { error } = await supabase
        .from('student_calendar_events')
        .insert(eventsToCreate);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  return syncRecommendations;
};
