import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { subDays, differenceInHours, format } from "date-fns";

export interface KPIData {
  totalCustomers: number;
  activeCustomers: number;
  totalMRR: number;
  totalUsers: number;
  sessionsLast30Days: number;
  newCustomersThisMonth: number;
}

export interface TicketStats {
  open: number;
  inProgress: number;
  resolved: number;
  avgResponseTime: number;
  urgent: number;
}

export interface EmailStats {
  total: number;
  outgoing: number;
  incoming: number;
  failed: number;
  chartData: Array<{ date: string; outgoing: number; incoming: number }>;
  byType: Record<string, number>;
}

export interface FollowupStats {
  pending: number;
  inProgress: number;
  resolvedThisWeek: number;
}

export interface BadRating {
  id: string;
  ticket_number: string;
  subject: string;
  sender_name: string | null;
  rating: number | null;
  rating_comment: string | null;
  rated_at: string | null;
  assigned_to: string | null;
  profiles: { full_name: string | null } | null;
}

export interface FailedEmail {
  id: string;
  to_email: string | null;
  to_name: string | null;
  from_email: string | null;
  subject: string | null;
  email_type: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
  organization_id: string | null;
  organizations: { name: string | null } | null;
}

export interface RecentTicket {
  id: string;
  ticket_number: string;
  subject: string;
  status: string;
  priority: string;
  sender_name: string | null;
  created_at: string;
}

export interface TopCustomer {
  name: string;
  mrr: number;
}

export const useHomeData = (locale: Locale) => {
  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: ["superadmin-kpis"],
    queryFn: async () => {
      const [orgsResult, profilesResult, sessionsResult] = await Promise.all([
        supabase.from("organizations").select("id, mrr_value, status, created_at"),
        supabase.from("profiles").select("id"),
        supabase.from("student_sessions").select("id, created_at").gte(
          "created_at",
          subDays(new Date(), 30).toISOString()
        ),
      ]);

      const orgs = orgsResult.data || [];
      const activeOrgs = orgs.filter(o => o.status === "Aktiv");
      const totalMRR = activeOrgs.reduce((sum, o) => sum + (o.mrr_value || 0), 0);
      const newOrgsThisMonth = orgs.filter(o => 
        new Date(o.created_at) >= subDays(new Date(), 30)
      ).length;

      return {
        totalCustomers: orgs.length,
        activeCustomers: activeOrgs.length,
        totalMRR,
        totalUsers: profilesResult.data?.length || 0,
        sessionsLast30Days: sessionsResult.data?.length || 0,
        newCustomersThisMonth: newOrgsThisMonth,
      } as KPIData;
    },
  });

  const { data: ticketStats, isLoading: ticketsLoading } = useQuery({
    queryKey: ["superadmin-ticket-stats"],
    queryFn: async () => {
      const { data: tickets } = await supabase
        .from("support_tickets")
        .select("id, status, priority, created_at, resolved_at");

      if (!tickets) return { open: 0, inProgress: 0, resolved: 0, avgResponseTime: 0, urgent: 0 };

      const open = tickets.filter(t => t.status === "open").length;
      const inProgress = tickets.filter(t => t.status === "in_progress" || t.status === "waiting_for_customer").length;
      const resolved = tickets.filter(t => t.status === "resolved" || t.status === "closed").length;
      const urgent = tickets.filter(t => t.priority === "urgent" && t.status === "open").length;

      const resolvedTickets = tickets.filter(t => t.resolved_at);
      let avgResponseTime = 0;
      if (resolvedTickets.length > 0) {
        const totalHours = resolvedTickets.reduce((sum, t) => {
          return sum + differenceInHours(new Date(t.resolved_at!), new Date(t.created_at));
        }, 0);
        avgResponseTime = Math.round(totalHours / resolvedTickets.length);
      }

      return { open, inProgress, resolved, avgResponseTime, urgent } as TicketStats;
    },
  });

  const { data: recentTickets, isLoading: recentTicketsLoading } = useQuery({
    queryKey: ["superadmin-recent-tickets"],
    queryFn: async () => {
      const { data } = await supabase
        .from("support_tickets")
        .select("id, ticket_number, subject, status, priority, sender_name, created_at")
        .order("created_at", { ascending: false })
        .limit(5);
      
      return (data || []) as RecentTicket[];
    },
  });

  const { data: badRatings } = useQuery({
    queryKey: ["superadmin-bad-ratings"],
    queryFn: async () => {
      const { data } = await supabase
        .from("support_tickets")
        .select(`
          id,
          ticket_number,
          subject,
          sender_name,
          rating,
          rating_comment,
          rated_at,
          assigned_to
        `)
        .in("rating", [1, 2])
        .gte("rated_at", subDays(new Date(), 7).toISOString())
        .order("rated_at", { ascending: false })
        .limit(5);
      
      // Fetch profiles separately to avoid embedding issues
      const assignedIds = (data || []).map(t => t.assigned_to).filter(Boolean) as string[];
      const { data: profiles } = assignedIds.length > 0 
        ? await supabase.from("profiles").select("id, full_name").in("id", assignedIds)
        : { data: [] };
      
      const profileMap = new Map((profiles || []).map(p => [p.id, p.full_name]));
      
      return (data || []).map(ticket => ({
        ...ticket,
        profiles: ticket.assigned_to ? { full_name: profileMap.get(ticket.assigned_to) || null } : null
      })) as BadRating[];
    },
  });

  const { data: failedEmails } = useQuery({
    queryKey: ["superadmin-failed-emails"],
    queryFn: async () => {
      const { data } = await supabase
        .from("email_logs")
        .select(`
          id,
          to_email,
          to_name,
          from_email,
          subject,
          email_type,
          status,
          error_message,
          created_at,
          organization_id,
          organizations:organization_id (name)
        `)
        .in("status", ["failed", "bounced"])
        .gte("created_at", subDays(new Date(), 7).toISOString())
        .order("created_at", { ascending: false })
        .limit(5);
      
      return (data || []) as FailedEmail[];
    },
  });

  const { data: followupStats } = useQuery({
    queryKey: ["superadmin-followup-stats"],
    queryFn: async () => {
      const { data } = await supabase
        .from("rating_followups")
        .select("id, status, resolved_at");

      if (!data) return { pending: 0, inProgress: 0, resolvedThisWeek: 0 };

      const pending = data.filter(f => f.status === "pending").length;
      const inProgress = data.filter(f => f.status === "in_progress").length;
      const resolvedThisWeek = data.filter(f => 
        f.status === "resolved" && 
        f.resolved_at && 
        new Date(f.resolved_at) >= subDays(new Date(), 7)
      ).length;

      return { pending, inProgress, resolvedThisWeek } as FollowupStats;
    },
  });

  const { data: topCustomers, isLoading: topLoading } = useQuery({
    queryKey: ["superadmin-top-customers"],
    queryFn: async () => {
      const { data } = await supabase
        .from("organizations")
        .select("id, name, mrr_value")
        .order("mrr_value", { ascending: false })
        .limit(10);
      
      return (data?.map(org => ({
        name: org.name?.substring(0, 15) + (org.name && org.name.length > 15 ? "..." : ""),
        mrr: org.mrr_value || 0,
      })) || []) as TopCustomer[];
    },
  });

  const { data: emailStats, isLoading: emailStatsLoading } = useQuery({
    queryKey: ["superadmin-email-stats"],
    queryFn: async () => {
      const { data: emails } = await supabase
        .from("email_logs")
        .select("id, direction, status, email_type, created_at")
        .gte("created_at", subDays(new Date(), 30).toISOString());

      if (!emails) return { 
        total: 0, 
        outgoing: 0, 
        incoming: 0, 
        failed: 0, 
        chartData: [],
        byType: {}
      } as EmailStats;

      const total = emails.length;
      const outgoing = emails.filter(e => e.direction === "outgoing").length;
      const incoming = emails.filter(e => e.direction === "incoming").length;
      const failed = emails.filter(e => e.status === "failed" || e.status === "bounced").length;

      const byType: Record<string, number> = {};
      emails.forEach(e => {
        if (e.email_type) byType[e.email_type] = (byType[e.email_type] || 0) + 1;
      });

      const last14Days = Array.from({ length: 14 }, (_, i) => {
        const date = subDays(new Date(), 13 - i);
        return format(date, "yyyy-MM-dd");
      });

      const chartData = last14Days.map(date => {
        const dayEmails = emails.filter(e => 
          format(new Date(e.created_at), "yyyy-MM-dd") === date
        );
        return {
          date: format(new Date(date), "d. MMM", { locale }),
          outgoing: dayEmails.filter(e => e.direction === "outgoing").length,
          incoming: dayEmails.filter(e => e.direction === "incoming").length,
        };
      });

      return { total, outgoing, incoming, failed, chartData, byType } as EmailStats;
    },
  });

  return {
    kpis,
    kpisLoading,
    ticketStats,
    ticketsLoading,
    recentTickets,
    recentTicketsLoading,
    badRatings,
    failedEmails,
    followupStats,
    topCustomers,
    topLoading,
    emailStats,
    emailStatsLoading,
  };
};

import type { Locale } from "date-fns";
