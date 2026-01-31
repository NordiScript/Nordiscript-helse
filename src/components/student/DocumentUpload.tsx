import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FileUp, FileText, X, Loader2, Check, AlertCircle, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DocumentPickerDialog } from './DocumentPickerDialog';
import type { UploadedDocument } from '@/hooks/student/useDocumentUpload';
import type { UserDocument } from '@/hooks/student/useUserDocuments';

interface DocumentUploadProps {
  documents: UploadedDocument[];
  isUploading: boolean;
  isExtracting: boolean;
  onUpload: (file: File) => Promise<string | null>;
  onRemove: (documentId: string) => void;
  /** Called when user selects a document from the library */
  onSelectFromLibrary?: (document: UserDocument) => void;
  /** Whether to show the "select from library" option */
  showLibraryPicker?: boolean;
  disabled?: boolean;
  className?: string;
}

export function DocumentUpload({
  documents,
  isUploading,
  isExtracting,
  onUpload,
  onRemove,
  onSelectFromLibrary,
  showLibraryPicker = false,
  disabled = false,
  className,
}: DocumentUploadProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUpload(file);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (disabled) return;
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await onUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getStatusIcon = (status: UploadedDocument['extractionStatus']) => {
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

  const getStatusText = (status: UploadedDocument['extractionStatus']) => {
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

  // Get IDs of already attached documents
  const attachedDocumentIds = documents.map(d => d.id);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-4 transition-colors",
          disabled
            ? "border-muted bg-muted/30 cursor-not-allowed"
            : "border-border hover:border-primary/50 hover:bg-accent/30 cursor-pointer",
          isUploading && "opacity-50 pointer-events-none"
        )}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled}
        />
        
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          {isUploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : (
            <FileUp className="h-8 w-8 text-muted-foreground" />
          )}
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {isUploading
                ? t('document.uploading')
                : t('document.dropOrClick')}
            </p>
            <p className="text-xs text-muted-foreground">
              {t('document.supportedFormats')}
            </p>
          </div>
        </div>
      </div>

      {/* Select from library button */}
      {showLibraryPicker && onSelectFromLibrary && (
        <DocumentPickerDialog
          onSelect={onSelectFromLibrary}
          excludeDocumentIds={attachedDocumentIds}
          disabled={disabled}
          trigger={
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              disabled={disabled}
            >
              <FolderOpen className="h-4 w-4" />
              {t('student.documentPicker.selectFromLibrary')}
            </Button>
          }
        />
      )}

      {/* Uploaded documents list */}
      {documents.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            {t('document.uploadedDocuments')}
          </p>
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 p-2 rounded-md bg-accent/50 border border-border"
              >
                <FileText className="h-5 w-5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{doc.fileName}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatFileSize(doc.fileSize)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      {getStatusIcon(doc.extractionStatus)}
                      {getStatusText(doc.extractionStatus)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(doc.id);
                  }}
                  disabled={disabled}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
