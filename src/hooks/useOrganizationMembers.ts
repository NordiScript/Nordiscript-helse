import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errorHandler";

export interface Member {
  id: string;
  user_id: string | null;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
  avatar_url: string | null;
  pricing_plan: {
    name: string;
    price: number;
  } | null;
  consultation_count?: number;
}

export interface MemberRole {
  user_id: string;
  role: string;
}

export interface InviteFormData {
  email: string;
  full_name: string;
  job_title: string;
}

export function useOrganizationMembers(organizationId: string | undefined) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Calculate first day of current month for consultation count
  const firstOfMonth = new Date();
  firstOfMonth.setDate(1);
  firstOfMonth.setHours(0, 0, 0, 0);
  const firstOfMonthISO = firstOfMonth.toISOString();

  // Fetch members with pricing plan
  const { data: members, isLoading: membersLoading } = useQuery({
    queryKey: ["organization-members", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      
      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id, 
          user_id, 
          full_name, 
          email, 
          job_title, 
          avatar_url,
          pricing_plan:pricing_plans(name, price)
        `)
        .eq("organization_id", organizationId);

      if (error) throw error;
      return data as Member[];
    },
    enabled: !!organizationId,
  });

  // Fetch session counts for members with user_id
  const memberUserIds = members?.filter(m => m.user_id).map(m => m.user_id) || [];
  
  const { data: consultationCounts } = useQuery({
    queryKey: ["member-session-counts", organizationId, firstOfMonthISO],
    queryFn: async () => {
      if (memberUserIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from("student_sessions")
        .select("user_id")
        .in("user_id", memberUserIds)
        .gte("created_at", firstOfMonthISO)
        .eq("is_completed", true);

      if (error) throw error;
      
      // Count sessions per user
      const counts: Record<string, number> = {};
      data?.forEach(session => {
        if (session.user_id) {
          counts[session.user_id] = (counts[session.user_id] || 0) + 1;
        }
      });
      return counts;
    },
    enabled: memberUserIds.length > 0,
  });

  // Merge consultation counts into members
  const membersWithStats = members?.map(m => ({
    ...m,
    consultation_count: m.user_id ? (consultationCounts?.[m.user_id] || 0) : 0,
  }));

  // Fetch roles for all members with user_ids
  const { data: memberRoles } = useQuery({
    queryKey: ["member-roles-org-settings", organizationId, memberUserIds],
    queryFn: async () => {
      if (memberUserIds.length === 0) return [];
      
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .in("user_id", memberUserIds);

      if (error) throw error;
      return data as MemberRole[];
    },
    enabled: memberUserIds.length > 0,
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from("profiles")
        .update({ organization_id: null })
        .eq("id", memberId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      toast({ title: t('organization.removed'), description: t('organization.memberRemoved') });
    },
    onError: () => {
      toast({ title: t('common.error'), description: t('organization.couldNotRemove'), variant: "destructive" });
    },
  });

  // Invite member mutation - inherits organization's default_persona
  const inviteMemberMutation = useMutation({
    mutationFn: async (data: InviteFormData) => {
      if (!organizationId) throw new Error("No organization");

      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", data.email)
        .maybeSingle();

      if (existing) {
        throw new Error(t('organization.userExists'));
      }

      // Fetch organization's default_persona
      const { data: org } = await supabase
        .from("organizations")
        .select("default_persona")
        .eq("id", organizationId)
        .single();

      const { error } = await supabase.from("profiles").insert({
        organization_id: organizationId,
        email: data.email,
        full_name: data.full_name,
        job_title: data.job_title || null,
        persona: org?.default_persona || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      toast({ title: t('organization.added'), description: t('organization.memberAdded') });
    },
    onError: (error: Error) => {
      console.error("Error adding member:", error);
      toast({ 
        title: t('common.error'), 
        description: t(getErrorMessage(error, "member")), 
        variant: "destructive" 
      });
    },
  });

  // Update member pricing plan mutation
  const updateMemberPricingPlanMutation = useMutation({
    mutationFn: async ({ profileId, pricingPlanId }: { 
      profileId: string; 
      pricingPlanId: string | null;
    }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ pricing_plan_id: pricingPlanId })
        .eq("id", profileId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      toast({ 
        title: t('organization.updated'), 
        description: t('organization.pricingUpdated') 
      });
    },
    onError: () => {
      toast({
        title: t('common.error'),
        description: t('organization.couldNotUpdatePricing'),
        variant: "destructive",
      });
    },
  });

  return {
    members: membersWithStats,
    membersLoading,
    memberRoles,
    removeMemberMutation,
    inviteMemberMutation,
    updateMemberPricingPlanMutation,
  };
}