import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface UserDocument {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  extractedText: string | null;
  extractionStatus: 'pending' | 'processing' | 'completed' | 'failed';
  sessionId: string | null;
  createdAt: string;
  /** Session title if linked to a session */
  sessionTitle?: string | null;
}

/**
 * Fetches all documents uploaded by the current user.
 * This is useful for showing a document library and allowing reuse.
 */
export function useUserDocuments() {
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading, error, refetch } = useQuery({
    queryKey: ['user-documents'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      // Get all documents for this user
      const { data, error } = await supabase
        .from('student_session_documents')
        .select(`
          id,
          file_name,
          file_type,
          file_size,
          file_path,
          extracted_text,
          extraction_status,
          session_id,
          created_at,
          student_sessions (
            title
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user documents:', error);
        throw error;
      }

      return (data || []).map((doc): UserDocument => ({
        id: doc.id,
        fileName: doc.file_name,
        fileType: doc.file_type,
        fileSize: doc.file_size || 0,
        filePath: doc.file_path,
        extractedText: doc.extracted_text,
        extractionStatus: doc.extraction_status as UserDocument['extractionStatus'],
        sessionId: doc.session_id,
        createdAt: doc.created_at,
        sessionTitle: doc.student_sessions?.title,
      }));
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['user-documents'] });
  };

  return {
    documents,
    isLoading,
    error,
    refetch,
    invalidate,
  };
}
