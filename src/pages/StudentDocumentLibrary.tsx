import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { FileText, Upload, Loader2, Check, AlertCircle, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VerificationGuard } from "@/components/VerificationGuard";
import { useHeader } from "@/contexts/HeaderContext";
import { useUserDocuments, UserDocument } from "@/hooks/student/useUserDocuments";
import { useDocumentUpload } from "@/hooks/student/useDocumentUpload";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";
import { getDateLocale } from "@/lib/formatUtils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const StudentDocumentLibrary = () => {
  const { t, i18n } = useTranslation();
  const { setLeftContent } = useHeader();
  const { persona } = usePersona();
  const navigate = useNavigate();
  const isStudent = persona === 'student';
  const dateLocale = getDateLocale(i18n.language);
  
  const { documents, isLoading, invalidate } = useUserDocuments();
  const { uploadDocument, isUploading } = useDocumentUpload({ 
    sessionId: null, 
    onDocumentReady: () => invalidate() 
  });
  
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
          {t('student.documentLibrary.title')}
        </h1>
        <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
          {t('student.documentLibrary.subtitle')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadDocument(file);
      invalidate();
      e.target.value = '';
    }
  }, [uploadDocument, invalidate]);

  const handleDelete = async (docId: string) => {
    setDeletingId(docId);
    try {
      const { error } = await supabase
        .from('student_session_documents')
        .delete()
        .eq('id', docId);
      
      if (error) throw error;
      
      toast({
        title: t('student.documentLibrary.deleted'),
      });
      invalidate();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: t('common.error'),
        description: t('student.documentLibrary.deleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusIcon = (status: UserDocument['extractionStatus']) => {
    switch (status) {
      case 'pending':
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
      case 'completed':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusText = (status: UserDocument['extractionStatus']) => {
    switch (status) {
      case 'pending':
        return t('document.statusPending');
      case 'processing':
        return t('document.statusProcessing');
      case 'completed':
        return t('document.statusCompleted');
      case 'failed':
        return t('document.statusFailed');
    }
  };

  return (
    <VerificationGuard>
      <div className="space-y-6">
        {/* Header with upload button */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">{t('student.documentLibrary.title')}</h2>
            <p className="text-sm text-muted-foreground">{t('student.documentLibrary.description')}</p>
          </div>
          <label>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleUpload}
              className="hidden"
              disabled={isUploading}
            />
            <Button
              variant="default"
              className={cn(
                "gap-2 cursor-pointer",
                isStudent && "bg-[#2A5A4A] hover:bg-[#1A3D2E] text-white"
              )}
              disabled={isUploading}
              asChild
            >
              <span>
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {t('student.documentLibrary.uploadNew')}
              </span>
            </Button>
          </label>
        </div>

        {/* Documents list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-12 rounded-lg border border-dashed border-border bg-muted/20">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">{t('student.documentLibrary.empty')}</p>
            <p className="text-sm text-muted-foreground mt-1">{t('student.documentLibrary.emptyHint')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-accent/30 transition-colors cursor-pointer"
                onClick={() => navigate(`/student/dashboard/document/${doc.id}`)}
              >
                <div className="shrink-0">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    doc.fileType.includes('pdf') ? "bg-red-100 dark:bg-red-900/20" : "bg-blue-100 dark:bg-blue-900/20"
                  )}>
                    <FileText className={cn(
                      "h-5 w-5",
                      doc.fileType.includes('pdf') ? "text-red-600 dark:text-red-400" : "text-blue-600 dark:text-blue-400"
                    )} />
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{doc.fileName}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span>{formatFileSize(doc.fileSize)}</span>
                    <span>•</span>
                    <span>{format(new Date(doc.createdAt), "d. MMM yyyy", { locale: dateLocale })}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      {getStatusIcon(doc.extractionStatus)}
                      {getStatusText(doc.extractionStatus)}
                    </span>
                  </div>
                  {doc.sessionTitle && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />
                      {t('student.documentLibrary.usedIn')}: {doc.sessionTitle}
                    </p>
                  )}
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      disabled={deletingId === doc.id}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {deletingId === doc.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('student.documentLibrary.deleteConfirmTitle')}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('student.documentLibrary.deleteConfirmDescription', { fileName: doc.fileName })}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(doc.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('common.delete')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </div>
    </VerificationGuard>
  );
};

export default StudentDocumentLibrary;
