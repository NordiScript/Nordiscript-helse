import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface UploadedDocument {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  extractedText: string | null;
  extractionStatus: 'pending' | 'processing' | 'completed' | 'failed';
  /** Total pages in PDF (only for PDF files) */
  totalPages?: number;
  /** Whether extracted text has [LYSBILDE X] markers */
  hasPageMarkers?: boolean;
  /** Public URL for PDF file (generated after upload) */
  pdfUrl?: string;
}

interface UseDocumentUploadOptions {
  sessionId: string | null;
  onDocumentReady?: (documentId: string, extractedText: string) => void;
}

export function useDocumentUpload({ sessionId, onDocumentReady }: UseDocumentUploadOptions) {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const previousSessionIdRef = useRef<string | null>(null);

  // When sessionId changes from null to a value, update all documents that were uploaded
  // with null session_id to now point to the new session
  useEffect(() => {
    const updateDocumentsWithNewSessionId = async () => {
      // Only run when sessionId transitions from null to a valid value
      if (previousSessionIdRef.current === null && sessionId !== null && documents.length > 0) {
        console.log(`📄 Updating ${documents.length} documents with new sessionId: ${sessionId}`);
        
        const documentIds = documents.map(d => d.id);
        
        const { error } = await supabase
          .from('student_session_documents')
          .update({ session_id: sessionId })
          .in('id', documentIds);
        
        if (error) {
          console.error('Failed to update documents with session_id:', error);
        } else {
          console.log('✅ Documents linked to session successfully');
        }
      }
      
      previousSessionIdRef.current = sessionId;
    };

    updateDocumentsWithNewSessionId();
  }, [sessionId, documents]);

  const uploadDocument = useCallback(async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: t('common.error'),
        description: t('student.document.notAuthenticated'),
        variant: 'destructive',
      });
      return null;
    }

    // Validate file type
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validTypes.includes(file.type)) {
      toast({
        title: t('student.document.invalidType'),
        description: t('student.document.supportedFormats'),
        variant: 'destructive',
      });
      return null;
    }

    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: t('student.document.fileTooLarge'),
        description: t('student.document.maxSize'),
        variant: 'destructive',
      });
      return null;
    }

    setIsUploading(true);

    try {
      // Upload file to storage
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('student-documents')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error(uploadError.message);
      }

      // Create document record in database
      const { data: docRecord, error: dbError } = await supabase
        .from('student_session_documents')
        .insert({
          user_id: user.id,
          session_id: sessionId,
          file_name: file.name,
          file_path: filePath,
          file_type: file.type,
          file_size: file.size,
          extraction_status: 'pending',
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        throw new Error(dbError.message);
      }

      // Generate public URL for the PDF (for slide rendering)
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let pdfUrl: string | undefined;
      
      if (isPdf) {
        const { data: urlData } = supabase.storage
          .from('student-documents')
          .getPublicUrl(filePath);
        pdfUrl = urlData?.publicUrl;
      }

      const newDoc: UploadedDocument = {
        id: docRecord.id,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        filePath: filePath,
        extractedText: null,
        extractionStatus: 'pending',
        pdfUrl,
      };

      setDocuments(prev => [...prev, newDoc]);

      toast({
        title: t('student.document.uploadSuccess'),
        description: t('student.document.extracting'),
      });

      // Start text extraction
      extractText(docRecord.id, filePath);

      return docRecord.id;
    } catch (error) {
      console.error('Document upload error:', error);
      toast({
        title: t('common.error'),
        description: t('student.document.uploadFailed'),
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [sessionId, t]);

  const extractText = useCallback(async (documentId: string, filePath?: string) => {
    setIsExtracting(true);

    // Update status to processing
    setDocuments(prev =>
      prev.map(doc =>
        doc.id === documentId
          ? { ...doc, extractionStatus: 'processing' as const }
          : doc
      )
    );

    try {
      const { data, error } = await supabase.functions.invoke('parse-document', {
        body: { documentId, action: 'extract' },
      });

      if (error) {
        console.error('Extraction error:', error);
        throw new Error(error.message);
      }

      if (data?.success && data?.extractedText) {
        // Generate PDF URL if we have a file path and it's a PDF
        let pdfUrl: string | undefined;
        const docFilePath = filePath || data.filePath;
        
        if (docFilePath && (docFilePath.endsWith('.pdf') || data.hasPageMarkers)) {
          const { data: urlData } = supabase.storage
            .from('student-documents')
            .getPublicUrl(docFilePath);
          pdfUrl = urlData?.publicUrl;
        }

        setDocuments(prev =>
          prev.map(doc =>
            doc.id === documentId
              ? {
                  ...doc,
                  extractedText: data.extractedText,
                  extractionStatus: 'completed' as const,
                  totalPages: data.totalPages,
                  hasPageMarkers: data.hasPageMarkers,
                  pdfUrl: pdfUrl || doc.pdfUrl,
                }
              : doc
          )
        );

        toast({
          title: t('student.document.extractionComplete'),
          description: t('student.document.textReady', { chars: data.characterCount }),
        });

        onDocumentReady?.(documentId, data.extractedText);
      } else {
        throw new Error('Extraction failed');
      }
    } catch (error) {
      console.error('Text extraction error:', error);
      setDocuments(prev =>
        prev.map(doc =>
          doc.id === documentId
            ? { ...doc, extractionStatus: 'failed' as const }
            : doc
        )
      );

      toast({
        title: t('common.error'),
        description: t('student.document.extractionFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsExtracting(false);
    }
  }, [t, onDocumentReady]);

  const removeDocument = useCallback(async (documentId: string) => {
    const doc = documents.find(d => d.id === documentId);
    if (!doc) return;

    try {
      // Delete from database (cascade will handle cleanup)
      const { error } = await supabase
        .from('student_session_documents')
        .delete()
        .eq('id', documentId);

      if (error) {
        console.error('Delete error:', error);
        throw new Error(error.message);
      }

      setDocuments(prev => prev.filter(d => d.id !== documentId));

      toast({
        title: t('student.document.removed'),
      });
    } catch (error) {
      console.error('Remove document error:', error);
      toast({
        title: t('common.error'),
        description: t('student.document.removeFailed'),
        variant: 'destructive',
      });
    }
  }, [documents, t]);

  const getExtractedTexts = useCallback(() => {
    return documents
      .filter(doc => doc.extractionStatus === 'completed' && doc.extractedText)
      .map(doc => ({
        fileName: doc.fileName,
        text: doc.extractedText!,
      }));
  }, [documents]);

  /**
   * Get PDF context for slide reference rendering.
   * Returns the first PDF document that has page markers, if any.
   */
  const getPdfSlideContext = useCallback(() => {
    const pdfDoc = documents.find(
      doc => doc.hasPageMarkers && doc.pdfUrl && doc.extractionStatus === 'completed'
    );
    
    if (!pdfDoc) return null;
    
    return {
      pdfUrl: pdfDoc.pdfUrl!,
      totalPages: pdfDoc.totalPages,
      fileName: pdfDoc.fileName,
    };
  }, [documents]);

  const clearDocuments = useCallback(() => {
    setDocuments([]);
  }, []);

  /**
   * Add an existing document from the user's library to the current session.
   * This is used when selecting from the document picker dialog.
   */
  const addExistingDocument = useCallback(async (doc: {
    id: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    filePath: string;
    extractedText: string | null;
  }) => {
    // Check if document is already in the list
    if (documents.find(d => d.id === doc.id)) {
      toast({
        title: t('student.document.alreadyAttached'),
        variant: 'destructive',
      });
      return;
    }

    // Generate PDF URL if it's a PDF
    const isPdf = doc.fileType.includes('pdf') || doc.filePath.endsWith('.pdf');
    let pdfUrl: string | undefined;
    
    if (isPdf) {
      // Create a signed URL for private bucket
      const { data: signedUrlData } = await supabase.storage
        .from('student-documents')
        .createSignedUrl(doc.filePath, 3600);
      pdfUrl = signedUrlData?.signedUrl;
    }

    // Check for page markers in extracted text
    const hasPageMarkers = doc.extractedText?.includes('[LYSBILDE') || false;

    const newDoc: UploadedDocument = {
      id: doc.id,
      fileName: doc.fileName,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      filePath: doc.filePath,
      extractedText: doc.extractedText,
      extractionStatus: doc.extractedText ? 'completed' : 'pending',
      hasPageMarkers,
      pdfUrl,
    };

    setDocuments(prev => [...prev, newDoc]);

    // Update session_id in database if we have a session
    if (sessionId) {
      await supabase
        .from('student_session_documents')
        .update({ session_id: sessionId })
        .eq('id', doc.id);
    }

    toast({
      title: t('student.document.documentAdded'),
    });

    // Notify that document is ready
    if (doc.extractedText) {
      onDocumentReady?.(doc.id, doc.extractedText);
    }
  }, [documents, sessionId, t, onDocumentReady]);

  return {
    documents,
    isUploading,
    isExtracting,
    uploadDocument,
    removeDocument,
    addExistingDocument,
    getExtractedTexts,
    getPdfSlideContext,
    clearDocuments,
  };
}
