import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CalendarSubscription {
  id: string;
  user_id: string;
  name: string;
  ical_url: string;
  is_active: boolean;
  last_synced_at: string | null;
  sync_error: string | null;
  created_at: string;
  updated_at: string;
}

export const useCalendarSubscriptions = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['calendar-subscriptions', userId],
    queryFn: async () => {
      if (!userId) return [];

      const { data, error } = await supabase
        .from('calendar_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CalendarSubscription[];
    },
    enabled: !!userId,
  });

  const createSubscription = useMutation({
    mutationFn: async (input: { name: string; ical_url: string }) => {
      if (!userId) throw new Error('Not authenticated');

      // First create the subscription
      const { data, error } = await supabase
        .from('calendar_subscriptions')
        .insert({
          user_id: userId,
          name: input.name,
          ical_url: input.ical_url,
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      // Then trigger initial sync
      const subscription = data as CalendarSubscription;
      try {
        await supabase.functions.invoke('sync-ical', {
          body: { subscriptionId: subscription.id },
        });
      } catch (syncError) {
        console.error('Initial sync failed:', syncError);
        // Don't throw - subscription was created successfully
      }

      return subscription;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-subscriptions', userId] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  const deleteSubscription = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const { error } = await supabase
        .from('calendar_subscriptions')
        .delete()
        .eq('id', subscriptionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-subscriptions', userId] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  const syncSubscription = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const { data, error } = await supabase.functions.invoke('sync-ical', {
        body: { subscriptionId },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-subscriptions', userId] });
      queryClient.invalidateQueries({ queryKey: ['student-calendar-events'] });
    },
  });

  const toggleSubscription = useMutation({
    mutationFn: async ({ subscriptionId, isActive }: { subscriptionId: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('calendar_subscriptions')
        .update({ is_active: isActive })
        .eq('id', subscriptionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-subscriptions', userId] });
    },
  });

  return {
    ...query,
    createSubscription,
    deleteSubscription,
    syncSubscription,
    toggleSubscription,
  };
};
