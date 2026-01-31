import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { isWithinInterval, startOfDay, endOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { 
  Organization, 
  Session, 
  SupportTicket, 
  StaffProfile, 
  Profile, 
  LanguagePackageSubscription 
} from "./types";
import { LANGUAGE_PACKAGE_ADDON_ID } from "./types";

export const useReportsData = () => {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  // Fetch organizations
  const { data: organizations = [] } = useQuery({
    queryKey: ["reports-organizations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organizations")
        .select("*, pricing_plan:pricing_plans!organizations_pricing_plan_id_fkey(id, name)")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as Organization[];
    },
  });

  // Fetch student sessions
  const { data: sessions = [] } = useQuery({
    queryKey: ["reports-sessions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_sessions")
        .select("id, user_id, session_date, is_completed, created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as Session[];
    },
  });

  // Fetch support tickets
  const { data: supportTickets = [] } = useQuery({
    queryKey: ["reports-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("support_tickets")
        .select("id, rating, rating_comment, rated_at, status, assigned_to, created_at, resolved_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as SupportTicket[];
    },
  });

  // Fetch staff profiles
  const { data: staffProfiles = [] } = useQuery({
    queryKey: ["reports-staff-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email");
      if (error) throw error;
      return data as StaffProfile[];
    },
  });

  // Fetch profiles
  const { data: profiles = [] } = useQuery({
    queryKey: ["reports-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, user_id, full_name, organization_id, created_at");
      if (error) throw error;
      return data as Profile[];
    },
  });

  // Fetch language package subscriptions
  const { data: languagePackageSubscriptions = [] } = useQuery({
    queryKey: ["reports-language-package-subscriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("customer_subscriptions")
        .select(`
          id,
          organization_id,
          activated_at,
          locked_price,
          billing_status,
          organization:organizations!customer_subscriptions_organization_id_fkey (
            id,
            name,
            customer_number
          )
        `)
        .eq("addon_package_id", LANGUAGE_PACKAGE_ADDON_ID)
        .eq("status", "active")
        .order("activated_at", { ascending: false });

      if (error) throw error;
      return data as LanguagePackageSubscription[];
    },
  });

  // Fetch language package addon
  const { data: languagePackageAddon } = useQuery({
    queryKey: ["reports-language-package-addon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addon_packages")
        .select("base_price, name")
        .eq("id", LANGUAGE_PACKAGE_ADDON_ID)
        .single();

      if (error) throw error;
      return data;
    },
  });

  // Filter functions
  const filterByDateRange = <T extends { created_at: string }>(
    items: T[],
    range: DateRange | undefined
  ): T[] => {
    if (!range?.from) return items;
    return items.filter((item) => {
      const createdAt = new Date(item.created_at);
      return isWithinInterval(createdAt, {
        start: startOfDay(range.from!),
        end: endOfDay(range.to || range.from!),
      });
    });
  };

  const filteredOrganizations = useMemo(
    () => filterByDateRange(organizations, dateRange),
    [organizations, dateRange]
  );

  const filteredSessions = useMemo(
    () => filterByDateRange(sessions, dateRange),
    [sessions, dateRange]
  );

  const filteredProfiles = useMemo(
    () => filterByDateRange(profiles, dateRange),
    [profiles, dateRange]
  );

  const filteredChurnedOrgs = useMemo(() => {
    if (!dateRange?.from) return organizations.filter((o) => o.status === "Churned");
    return organizations.filter((o) => {
      if (o.status !== "Churned") return false;
      if (!o.churn_date) return false;
      const churnDate = new Date(o.churn_date);
      return isWithinInterval(churnDate, {
        start: startOfDay(dateRange.from!),
        end: endOfDay(dateRange.to || dateRange.from!),
      });
    });
  }, [organizations, dateRange]);

  const filteredRatedTickets = useMemo(() => {
    const ratedTickets = supportTickets.filter((t) => t.rating !== null);
    if (!dateRange?.from) return ratedTickets;
    return ratedTickets.filter((t) => {
      const ratedAt = t.rated_at ? new Date(t.rated_at) : null;
      if (!ratedAt) return false;
      return isWithinInterval(ratedAt, {
        start: startOfDay(dateRange.from!),
        end: endOfDay(dateRange.to || dateRange.from!),
      });
    });
  }, [supportTickets, dateRange]);

  return {
    // Raw data
    organizations,
    sessions,
    supportTickets,
    staffProfiles,
    profiles,
    languagePackageSubscriptions,
    languagePackageAddon: languagePackageAddon ?? null,
    
    // Date range
    dateRange,
    setDateRange,
    
    // Filtered data
    filteredOrganizations,
    filteredSessions,
    filteredProfiles,
    filteredChurnedOrgs,
    filteredRatedTickets,
  };
};
