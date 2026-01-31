import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export interface StudentTeam {
  id: string;
  name: string;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface StudentTeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: "admin" | "member";
  joined_at: string;
  profile?: {
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
}

export interface StudentTeamInvite {
  id: string;
  team_id: string;
  email: string;
  token: string;
  status: "pending" | "accepted" | "expired";
  invited_by: string;
  created_at: string;
  expires_at: string;
}

export interface StudentTeamChat {
  id: string;
  team_id: string;
  user_id: string;
  message: string;
  created_at: string;
  profile?: {
    full_name: string | null;
    avatar_url: string | null;
  };
}

export interface StudentTeamDocument {
  id: string;
  team_id: string;
  uploaded_by: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  file_type: string | null;
  description: string | null;
  created_at: string;
  profile?: {
    full_name: string | null;
  };
}

export function useStudentTeams() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch all teams user is a member of
  const teamsQuery = useQuery({
    queryKey: ["student-teams", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data: memberships, error: memberError } = await supabase
        .from("student_team_members")
        .select("team_id")
        .eq("user_id", user.id);

      if (memberError) throw memberError;
      if (!memberships?.length) return [];

      const teamIds = memberships.map(m => m.team_id);
      
      const { data: teams, error: teamsError } = await supabase
        .from("student_teams")
        .select("*")
        .in("id", teamIds)
        .order("created_at", { ascending: false });

      if (teamsError) throw teamsError;
      return teams as StudentTeam[];
    },
    enabled: !!user?.id,
  });

  // Create a new team
  const createTeamMutation = useMutation({
    mutationFn: async ({ name, description }: { name: string; description?: string }) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("student_teams")
        .insert({
          name,
          description: description || null,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data as StudentTeam;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-teams"] });
      toast.success(t("studyHub.teams.created"));
    },
    onError: (error) => {
      console.error("Failed to create team:", error);
      toast.error(t("studyHub.teams.createError"));
    },
  });

  // Update team
  const updateTeamMutation = useMutation({
    mutationFn: async ({ teamId, name, description }: { teamId: string; name: string; description?: string }) => {
      const { data, error } = await supabase
        .from("student_teams")
        .update({ name, description: description || null })
        .eq("id", teamId)
        .select()
        .single();

      if (error) throw error;
      return data as StudentTeam;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-teams"] });
      toast.success(t("studyHub.teams.updated"));
    },
    onError: (error) => {
      console.error("Failed to update team:", error);
      toast.error(t("studyHub.teams.updateError"));
    },
  });

  // Delete team (admin only)
  const deleteTeamMutation = useMutation({
    mutationFn: async (teamId: string) => {
      const { error } = await supabase
        .from("student_teams")
        .delete()
        .eq("id", teamId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-teams"] });
      toast.success(t("studyHub.teams.deleted"));
    },
    onError: (error) => {
      console.error("Failed to delete team:", error);
      toast.error(t("studyHub.teams.deleteError"));
    },
  });

  // Leave team
  const leaveTeamMutation = useMutation({
    mutationFn: async (teamId: string) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("student_team_members")
        .delete()
        .eq("team_id", teamId)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-teams"] });
      toast.success(t("studyHub.teams.left"));
    },
    onError: (error) => {
      console.error("Failed to leave team:", error);
      toast.error(t("studyHub.teams.leaveError"));
    },
  });

  return {
    teams: teamsQuery.data || [],
    isLoading: teamsQuery.isLoading,
    error: teamsQuery.error,
    createTeam: createTeamMutation.mutate,
    updateTeam: updateTeamMutation.mutate,
    deleteTeam: deleteTeamMutation.mutate,
    leaveTeam: leaveTeamMutation.mutate,
    isCreating: createTeamMutation.isPending,
    isUpdating: updateTeamMutation.isPending,
    isDeleting: deleteTeamMutation.isPending,
  };
}

export function useStudentTeam(teamId: string | undefined) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  // Fetch single team with members
  const teamQuery = useQuery({
    queryKey: ["student-team", teamId],
    queryFn: async () => {
      if (!teamId) return null;

      const { data: team, error: teamError } = await supabase
        .from("student_teams")
        .select("*")
        .eq("id", teamId)
        .single();

      if (teamError) throw teamError;
      return team as StudentTeam;
    },
    enabled: !!teamId && !!user?.id,
  });

  // Fetch team members
  const membersQuery = useQuery({
    queryKey: ["student-team-members", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data: members, error: membersError } = await supabase
        .from("student_team_members")
        .select("id, team_id, user_id, role, joined_at")
        .eq("team_id", teamId)
        .order("joined_at", { ascending: true });

      if (membersError) throw membersError;
      if (!members?.length) return [];

      // Fetch profiles separately
      const userIds = members.map(m => m.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name, email, avatar_url")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);
      
      return members.map(member => ({
        ...member,
        profile: profileMap.get(member.user_id) || null,
      })) as StudentTeamMember[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Check if current user is admin
  const isAdmin = membersQuery.data?.some(
    m => m.user_id === user?.id && m.role === "admin"
  ) ?? false;

  // Fetch pending invites (admin only)
  const invitesQuery = useQuery({
    queryKey: ["student-team-invites", teamId],
    queryFn: async () => {
      if (!teamId || !isAdmin) return [];

      const { data, error } = await supabase
        .from("student_team_invites")
        .select("*")
        .eq("team_id", teamId)
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as StudentTeamInvite[];
    },
    enabled: !!teamId && isAdmin,
  });

  // Send invite
  const sendInviteMutation = useMutation({
    mutationFn: async (email: string) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Not authenticated");

      const response = await supabase.functions.invoke("team-invite", {
        body: { team_id: teamId, email },
      });

      if (response.error) throw response.error;
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-invites", teamId] });
      toast.success(t("studyHub.teams.inviteSent"));
    },
    onError: (error: unknown) => {
      console.error("Failed to send invite:", error);
      const errorMessage = error instanceof Error ? error.message : t("studyHub.teams.inviteError");
      toast.error(errorMessage);
    },
  });

  // Cancel invite
  const cancelInviteMutation = useMutation({
    mutationFn: async (inviteId: string) => {
      const { error } = await supabase
        .from("student_team_invites")
        .update({ status: "expired" })
        .eq("id", inviteId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-invites", teamId] });
      toast.success(t("studyHub.teams.inviteCancelled"));
    },
    onError: (error) => {
      console.error("Failed to cancel invite:", error);
      toast.error(t("studyHub.teams.cancelError"));
    },
  });

  // Remove member (admin only)
  const removeMemberMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from("student_team_members")
        .delete()
        .eq("team_id", teamId)
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-members", teamId] });
      toast.success(t("studyHub.teams.memberRemoved"));
    },
    onError: (error) => {
      console.error("Failed to remove member:", error);
      toast.error(t("studyHub.teams.removeError"));
    },
  });

  // Change member role
  const changeMemberRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: "admin" | "member" }) => {
      const { error } = await supabase
        .from("student_team_members")
        .update({ role })
        .eq("team_id", teamId)
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-members", teamId] });
      toast.success(t("studyHub.teams.roleChanged"));
    },
    onError: (error) => {
      console.error("Failed to change role:", error);
      toast.error(t("studyHub.teams.roleError"));
    },
  });

  return {
    team: teamQuery.data,
    members: membersQuery.data || [],
    invites: invitesQuery.data || [],
    isLoading: teamQuery.isLoading || membersQuery.isLoading,
    error: teamQuery.error || membersQuery.error,
    isAdmin,
    sendInvite: sendInviteMutation.mutate,
    cancelInvite: cancelInviteMutation.mutate,
    removeMember: removeMemberMutation.mutate,
    changeMemberRole: changeMemberRoleMutation.mutate,
    isSendingInvite: sendInviteMutation.isPending,
  };
}
