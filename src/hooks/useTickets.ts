import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import type { SupportTicket } from "@/components/support/TicketCard";

interface TicketMessage {
  id: string;
  message: string;
  sender_type: string;
  sender_name: string | null;
  created_at: string;
  is_internal_note: boolean;
}

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  organization_id: string | null;
}

export const useTickets = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: profile } = useQuery({
    queryKey: ["user-profile", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, organization_id")
        .eq("user_id", user?.id)
        .single();
      if (error) throw error;
      return data as Profile;
    },
    enabled: !!user,
  });

  // Fetch user's organization tickets
  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["user-support-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_tickets")
        .select("id, ticket_number, subject, status, priority, created_at, updated_at, resolved_at, closed_at, rating, rating_comment, rated_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Filter out resolved/closed tickets older than 4 days
      const fourDaysAgo = new Date();
      fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);
      
      return (data as (SupportTicket & { closed_at: string | null })[])?.filter(ticket => {
        const isResolvedOrClosed = ticket.status === "resolved" || ticket.status === "closed";
        if (!isResolvedOrClosed) return true;
        
        const relevantDate = ticket.closed_at 
          ? new Date(ticket.closed_at) 
          : ticket.resolved_at 
            ? new Date(ticket.resolved_at) 
            : null;
        
        if (!relevantDate) return true;
        return relevantDate > fourDaysAgo;
      }) as SupportTicket[];
    },
    enabled: !!user,
  });

  const openTickets = tickets?.filter(t => 
    t.status === "open" || t.status === "in_progress" || t.status === "waiting_for_customer"
  ) || [];
  
  const resolvedTickets = tickets?.filter(t => 
    t.status === "resolved" || t.status === "closed"
  ) || [];

  return {
    profile,
    tickets,
    ticketsLoading,
    openTickets,
    resolvedTickets,
    refetchTickets: () => queryClient.invalidateQueries({ queryKey: ["user-support-tickets"] }),
  };
};

export const useTicketMessages = (ticketId: string | undefined) => {
  return useQuery({
    queryKey: ["ticket-messages", ticketId],
    queryFn: async () => {
      if (!ticketId) return [];
      
      const { data, error } = await supabase
        .from("ticket_messages")
        .select("id, message, sender_type, sender_name, created_at, is_internal_note")
        .eq("ticket_id", ticketId)
        .eq("is_internal_note", false)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as TicketMessage[];
    },
    enabled: !!ticketId,
  });
};

export const useSendReply = (
  selectedTicketId: string | undefined,
  selectedTicketStatus: string | undefined,
  onSuccess: () => void
) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ticketId, message }: { ticketId: string; message: string }) => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("user_id", user?.id)
        .single();

      const { error } = await supabase
        .from("ticket_messages")
        .insert({
          ticket_id: ticketId,
          message,
          sender_type: "customer",
          sender_name: profile?.full_name || profile?.email || t("support.customer"),
          sender_email: profile?.email,
          sender_id: user?.id,
          is_internal_note: false,
        });

      if (error) throw error;

      if (selectedTicketStatus === "waiting_for_customer") {
        await supabase
          .from("support_tickets")
          .update({ status: "open", updated_at: new Date().toISOString() })
          .eq("id", ticketId);
      }
    },
    onSuccess: () => {
      toast.success(t("support.replySent"));
      onSuccess();
      queryClient.invalidateQueries({ queryKey: ["ticket-messages", selectedTicketId] });
      queryClient.invalidateQueries({ queryKey: ["user-support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["user-open-tickets"] });
    },
    onError: (error) => {
      console.error("Send reply error:", error);
      toast.error(t("support.couldNotSendReply"), { description: t("support.tryAgainLater") });
    },
  });
};

export const useCreateTicket = (
  profile: Profile | undefined,
  onSuccess: () => void
) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ subject, message, category }: { subject: string; message: string; category: string }) => {
      const { data: ticketNumber, error: ticketNumError } = await supabase
        .rpc('generate_ticket_number');
      
      if (ticketNumError) throw ticketNumError;

      const { data: ticket, error: ticketError } = await supabase
        .from("support_tickets")
        .insert({
          ticket_number: ticketNumber,
          subject,
          category,
          status: "open",
          priority: "normal",
          sender_email: profile?.email || user?.email || "",
          sender_name: profile?.full_name || "",
          organization_id: profile?.organization_id,
          profile_id: profile?.id,
        })
        .select()
        .single();

      if (ticketError) throw ticketError;

      const { error: messageError } = await supabase
        .from("ticket_messages")
        .insert({
          ticket_id: ticket.id,
          message,
          sender_type: "customer",
          sender_name: profile?.full_name || profile?.email || t("support.customer"),
          sender_email: profile?.email,
          sender_id: user?.id,
          is_internal_note: false,
        });

      if (messageError) throw messageError;

      return ticket;
    },
    onSuccess: () => {
      toast.success(t("support.ticketCreated"), { description: t("support.ticketCreatedDesc") });
      onSuccess();
      queryClient.invalidateQueries({ queryKey: ["user-support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["user-open-tickets"] });
    },
    onError: (error) => {
      console.error("Create ticket error:", error);
      toast.error(t("support.couldNotCreateTicket"), { description: t("support.tryAgainLater") });
    },
  });
};

export const useUpdateTicketStatus = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: string; status: string }) => {
      const updateData: Record<string, string> = { 
        status, 
        updated_at: new Date().toISOString() 
      };
      
      // Set resolved_at or closed_at timestamps
      if (status === "resolved") {
        updateData.resolved_at = new Date().toISOString();
      } else if (status === "closed") {
        updateData.closed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("support_tickets")
        .update(updateData)
        .eq("id", ticketId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t("support.statusUpdated"));
      queryClient.invalidateQueries({ queryKey: ["user-support-tickets"] });
    },
    onError: (error) => {
      console.error("Update ticket status error:", error);
      toast.error(t("support.couldNotUpdateStatus"));
    },
  });
};
