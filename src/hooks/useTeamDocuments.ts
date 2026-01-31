import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import type { StudentTeamDocument } from "@/hooks/useStudentTeams";

export function useTeamDocuments(teamId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch documents
  const documentsQuery = useQuery({
    queryKey: ["student-team-documents", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data: docs, error: docsError } = await supabase
        .from("student_team_documents")
        .select("id, team_id, uploaded_by, file_name, file_path, file_size, file_type, description, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      if (docsError) throw docsError;
      if (!docs?.length) return [];

      // Fetch profiles separately
      const userIds = [...new Set(docs.map(d => d.uploaded_by))];
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      return docs.map(doc => ({
        ...doc,
        profile: profileMap.get(doc.uploaded_by) || null,
      })) as StudentTeamDocument[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Upload document
  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ file, description }: { file: File; description?: string }) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      // Upload to storage
      const filePath = `${teamId}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("student-team-documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Create database record
      const { data, error: dbError } = await supabase
        .from("student_team_documents")
        .insert({
          team_id: teamId,
          uploaded_by: user.id,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          file_type: file.type || null,
          description: description || null,
        })
        .select()
        .single();

      if (dbError) throw dbError;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-documents", teamId] });
      toast.success(t("studyHub.teams.documents.uploaded"));
    },
    onError: (error) => {
      console.error("Failed to upload document:", error);
      toast.error(t("studyHub.teams.documents.uploadError"));
    },
  });

  // Delete document
  const deleteDocumentMutation = useMutation({
    mutationFn: async (document: StudentTeamDocument) => {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("student-team-documents")
        .remove([document.file_path]);

      if (storageError) console.warn("Storage delete failed:", storageError);

      // Delete database record
      const { error: dbError } = await supabase
        .from("student_team_documents")
        .delete()
        .eq("id", document.id);

      if (dbError) throw dbError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-team-documents", teamId] });
      toast.success(t("studyHub.teams.documents.deleted"));
    },
    onError: (error) => {
      console.error("Failed to delete document:", error);
      toast.error(t("studyHub.teams.documents.deleteError"));
    },
  });

  // Get download URL
  const getDownloadUrl = async (filePath: string) => {
    const { data, error } = await supabase.storage
      .from("student-team-documents")
      .createSignedUrl(filePath, 3600); // 1 hour

    if (error) {
      toast.error(t("studyHub.teams.documents.downloadError"));
      return null;
    }
    return data.signedUrl;
  };

  return {
    documents: documentsQuery.data || [],
    isLoading: documentsQuery.isLoading,
    error: documentsQuery.error,
    uploadDocument: uploadDocumentMutation.mutate,
    deleteDocument: deleteDocumentMutation.mutate,
    getDownloadUrl,
    isUploading: uploadDocumentMutation.isPending,
  };
}
