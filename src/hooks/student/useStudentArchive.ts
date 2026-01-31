import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { isSameDay } from "date-fns";

export type StatusFilter = "all" | "completed" | "pending";

export const useStudentArchive = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const { isSuperAdmin } = useAdminRole();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const { data: sessions, isLoading } = useQuery({
    queryKey: ["student-archive-sessions", isSuperAdmin, user?.id],
    queryFn: async () => {
      let query = supabase
        .from("student_sessions")
        .select("*")
        .order("created_at", { ascending: false });

      if (!isSuperAdmin && user?.id) {
        query = query.eq("user_id", user.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (!data) return [];

      const mainSessions = data.filter((session) => {
        // For transcription sessions, only show main rows (id === session_id)
        // For manual notes (no session_id or different session_id), show if completed/saved
        const isMainRow = session.id === session.session_id || !session.session_id;
        const isManualNote = session.session_id && session.id !== session.session_id;

        // Manual notes that are saved should always be shown
        if (isManualNote && (session.is_completed || session.status === "saved" || session.status === "completed")) {
          return true;
        }

        if (!isMainRow) return false;

        const hasGeneratedContent = 
          (session.lecture_notes && session.lecture_notes.length > 50) ||
          (session.group_work && session.group_work.length > 50) ||
          (session.study_technique && session.study_technique.length > 50) ||
          (session.glossary && session.glossary.length > 50);
        
        const hasCompletedOrSavedStatus = 
          session.is_completed === true || 
          session.status === "saved" || 
          session.status === "completed";

        return hasGeneratedContent || hasCompletedOrSavedStatus;
      });

      return mainSessions;
    },
    enabled: !!user?.id,
  });

  const filteredData = sessions?.filter((item) => {
    if (statusFilter === "completed" && !item.is_completed) return false;
    if (statusFilter === "pending" && item.is_completed) return false;
    
    if (dateFilter) {
      const itemDate = new Date(item.created_at);
      if (!isSameDay(itemDate, dateFilter)) return false;
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        item.lecture_notes?.toLowerCase().includes(query) ||
        item.group_work?.toLowerCase().includes(query) ||
        item.study_technique?.toLowerCase().includes(query) ||
        item.glossary?.toLowerCase().includes(query) ||
        item.transcription?.toLowerCase().includes(query) ||
        item.title?.toLowerCase().includes(query)
      );
    }
    return true;
  }) || [];

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredData.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredData.map(item => item.id)));
    }
  };

  const handleDelete = async (sessionId: string) => {
    setDeletingId(sessionId);
    try {
      const { error } = await supabase
        .from("student_sessions")
        .delete()
        .eq("id", sessionId);

      if (error) throw error;

      toast({
        title: t('student.archive.sessionDeleted'),
        description: t('student.archive.sessionDeletedDesc'),
      });

      queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
    } catch (error) {
      console.error("Error deleting session:", error);
      toast({
        title: t('student.error'),
        description: t('student.archive.couldNotDelete'),
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    
    setIsBulkDeleting(true);
    const idsToDelete = Array.from(selectedIds);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const id of idsToDelete) {
        try {
          const { error } = await supabase
            .from("student_sessions")
            .delete()
            .eq("id", id);

          if (error) throw error;
          successCount++;
        } catch (error) {
          console.error(`Error deleting session ${id}:`, error);
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast({
          title: t('student.archive.sessionsDeleted', { count: successCount }),
          description: errorCount > 0 
            ? t('student.archive.couldNotDeleteAll', { count: errorCount })
            : t('student.archive.allSelectedRemoved'),
          variant: errorCount > 0 ? "destructive" : "default",
        });
      }

      setSelectedIds(new Set());
      queryClient.invalidateQueries({ queryKey: ["student-archive-sessions"] });
    } finally {
      setIsBulkDeleting(false);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    dateFilter,
    setDateFilter,
    deletingId,
    selectedIds,
    isBulkDeleting,
    isLoading,
    sessions,
    filteredData,
    toggleSelection,
    toggleSelectAll,
    handleDelete,
    handleBulkDelete,
    clearSelection,
  };
};
