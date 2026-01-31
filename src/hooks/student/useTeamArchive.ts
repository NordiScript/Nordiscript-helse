import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { useStudentTeam } from "@/hooks/useStudentTeams";

export const useTeamArchive = (teamId: string) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { isAdmin } = useStudentTeam(teamId);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: sessions, isLoading } = useQuery({
    queryKey: ["team-archive-sessions", teamId],
    queryFn: async () => {
      // First get team sessions
      const { data: sessionsData, error: sessionsError } = await supabase
        .from("student_team_sessions")
        .select("*")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      if (sessionsError) throw sessionsError;
      if (!sessionsData || sessionsData.length === 0) return [];

      // Get unique creator IDs
      const creatorIds = [...new Set(sessionsData.map(s => s.created_by).filter(Boolean))];
      
      // Fetch profiles for creators
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url, user_id")
        .in("user_id", creatorIds);

      const profilesMap = new Map(profilesData?.map(p => [p.user_id, p]) || []);

      // Merge sessions with creator profiles
      return sessionsData.map(session => ({
        ...session,
        creator: profilesMap.get(session.created_by) || null,
      }));
    },
    enabled: !!teamId && !!user?.id,
  });

  const filteredSessions = sessions?.filter((session) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      session.title?.toLowerCase().includes(query) ||
      session.transcription?.toLowerCase().includes(query) ||
      session.lecture_notes?.toLowerCase().includes(query) ||
      session.creator?.full_name?.toLowerCase().includes(query)
    );
  }) || [];

  const handleDelete = async (sessionId: string) => {
    setDeletingId(sessionId);
    try {
      const { error } = await supabase
        .from("student_team_sessions")
        .delete()
        .eq("id", sessionId);

      if (error) throw error;

      toast({
        title: t("studyHub.teams.archive.sessionDeleted"),
        description: t("studyHub.teams.archive.sessionDeletedDesc"),
      });

      queryClient.invalidateQueries({ queryKey: ["team-archive-sessions", teamId] });
    } catch (error) {
      console.error("Error deleting session:", error);
      toast({
        title: t("common.error"),
        description: t("studyHub.teams.archive.deleteError"),
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return {
    sessions: filteredSessions,
    isLoading,
    deletingId,
    searchQuery,
    setSearchQuery,
    handleDelete,
    isAdmin,
    currentUserId: user?.id,
  };
};
