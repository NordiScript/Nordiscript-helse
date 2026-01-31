import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

export interface SharedDocument {
  id: string;
  team_id: string;
  document_id: string;
  shared_by: string;
  created_at: string;
  document: {
    id: string;
    file_name: string;
    file_path: string;
    file_size: number | null;
    file_type: string | null;
    user_id: string;
    created_at: string;
  };
  sharer_profile?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export interface PersonalDocument {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  file_type: string | null;
  user_id: string;
  created_at: string;
  isSharedWithTeam?: boolean;
}

export function useTeamSharedDocuments(teamId: string | undefined) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Fetch all shared documents for this team
  const sharedDocsQuery = useQuery({
    queryKey: ["team-shared-documents", teamId],
    queryFn: async () => {
      if (!teamId) return [];

      // Get all shared document links for this team
      const { data: shares, error: sharesError } = await supabase
        .from("student_team_document_shares")
        .select("id, team_id, document_id, shared_by, created_at")
        .eq("team_id", teamId)
        .order("created_at", { ascending: false });

      if (sharesError) throw sharesError;
      if (!shares?.length) return [];

      // Get the actual documents
      const documentIds = shares.map(s => s.document_id);
      const { data: documents, error: docsError } = await supabase
        .from("student_session_documents")
        .select("id, file_name, file_path, file_size, file_type, user_id, created_at")
        .in("id", documentIds);

      if (docsError) throw docsError;

      // Get sharer profiles
      const sharerIds = [...new Set(shares.map(s => s.shared_by))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, avatar_url")
        .in("user_id", sharerIds);

      const docsMap = new Map(documents?.map(d => [d.id, d]) || []);
      const profilesMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      return shares
        .filter(share => docsMap.has(share.document_id))
        .map(share => ({
          ...share,
          document: docsMap.get(share.document_id)!,
          sharer_profile: profilesMap.get(share.shared_by) || null,
        })) as SharedDocument[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Fetch user's personal documents with share status for this team
  const personalDocsQuery = useQuery({
    queryKey: ["personal-documents-for-team", teamId, user?.id],
    queryFn: async () => {
      if (!teamId || !user?.id) return [];

      // Get user's documents
      const { data: docs, error: docsError } = await supabase
        .from("student_session_documents")
        .select("id, file_name, file_path, file_size, file_type, user_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (docsError) throw docsError;
      if (!docs?.length) return [];

      // Get which ones are already shared with this team
      const { data: shares } = await supabase
        .from("student_team_document_shares")
        .select("document_id")
        .eq("team_id", teamId)
        .eq("shared_by", user.id);

      const sharedIds = new Set(shares?.map(s => s.document_id) || []);

      return docs.map(doc => ({
        ...doc,
        isSharedWithTeam: sharedIds.has(doc.id),
      })) as PersonalDocument[];
    },
    enabled: !!teamId && !!user?.id,
  });

  // Share a document with the team
  const shareDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      const { data, error } = await supabase
        .from("student_team_document_shares")
        .insert({
          team_id: teamId,
          document_id: documentId,
          shared_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-shared-documents", teamId] });
      queryClient.invalidateQueries({ queryKey: ["personal-documents-for-team", teamId] });
      toast.success(t("studyHub.teams.sharedFiles.shared"));
    },
    onError: (error) => {
      console.error("Failed to share document:", error);
      toast.error(t("studyHub.teams.sharedFiles.shareError"));
    },
  });

  // Unshare a document from the team
  const unshareDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      const { error } = await supabase
        .from("student_team_document_shares")
        .delete()
        .eq("team_id", teamId)
        .eq("document_id", documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-shared-documents", teamId] });
      queryClient.invalidateQueries({ queryKey: ["personal-documents-for-team", teamId] });
      toast.success(t("studyHub.teams.sharedFiles.unshared"));
    },
    onError: (error) => {
      console.error("Failed to unshare document:", error);
      toast.error(t("studyHub.teams.sharedFiles.unshareError"));
    },
  });

  // Upload new document to team (creates personal copy + shares it)
  const uploadAndShareMutation = useMutation({
    mutationFn: async ({ file }: { file: File }) => {
      if (!teamId || !user?.id) throw new Error("Not ready");

      // Upload to personal storage bucket
      const filePath = `${user.id}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("student-documents")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Create personal document record
      const { data: docData, error: dbError } = await supabase
        .from("student_session_documents")
        .insert({
          user_id: user.id,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          file_type: file.type || "application/octet-stream",
          extraction_status: "pending",
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Share with team
      const { error: shareError } = await supabase
        .from("student_team_document_shares")
        .insert({
          team_id: teamId,
          document_id: docData.id,
          shared_by: user.id,
        });

      if (shareError) throw shareError;

      return docData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team-shared-documents", teamId] });
      queryClient.invalidateQueries({ queryKey: ["personal-documents-for-team", teamId] });
      queryClient.invalidateQueries({ queryKey: ["student-documents"] });
      toast.success(t("studyHub.teams.sharedFiles.uploadedAndShared"));
    },
    onError: (error) => {
      console.error("Failed to upload and share:", error);
      toast.error(t("studyHub.teams.sharedFiles.uploadError"));
    },
  });

  // Get download URL for a shared document
  const getDownloadUrl = async (filePath: string) => {
    const { data, error } = await supabase.storage
      .from("student-documents")
      .createSignedUrl(filePath, 3600);

    if (error) {
      toast.error(t("studyHub.teams.documents.downloadError"));
      return null;
    }
    return data.signedUrl;
  };

  return {
    sharedDocuments: sharedDocsQuery.data || [],
    personalDocuments: personalDocsQuery.data || [],
    isLoading: sharedDocsQuery.isLoading || personalDocsQuery.isLoading,
    shareDocument: shareDocumentMutation.mutate,
    unshareDocument: unshareDocumentMutation.mutate,
    uploadAndShare: uploadAndShareMutation.mutate,
    isUploading: uploadAndShareMutation.isPending,
    isSharing: shareDocumentMutation.isPending,
    getDownloadUrl,
  };
}
