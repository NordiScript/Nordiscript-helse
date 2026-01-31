import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { FileText, Check, Loader2, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useUserDocuments, UserDocument } from '@/hooks/student/useUserDocuments';
import { cn } from '@/lib/utils';
import { getDateLocale } from '@/lib/formatUtils';

interface DocumentPickerDialogProps {
  /** Called when user selects a document */
  onSelect: (document: UserDocument) => void;
  /** Documents that are already attached (to disable them) */
  excludeDocumentIds?: string[];
  /** Trigger button content */
  trigger?: React.ReactNode;
  disabled?: boolean;
}

export function DocumentPickerDialog({
  onSelect,
  excludeDocumentIds = [],
  trigger,
  disabled = false,
}: DocumentPickerDialogProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dateLocale = getDateLocale(i18n.language);
  
  const { documents, isLoading } = useUserDocuments();

  // Filter to only completed extractions and exclude already attached docs
  const availableDocuments = documents.filter(
    doc => doc.extractionStatus === 'completed' && !excludeDocumentIds.includes(doc.id)
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleConfirm = () => {
    const doc = availableDocuments.find(d => d.id === selectedId);
    if (doc) {
      onSelect(doc);
      setOpen(false);
      setSelectedId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild disabled={disabled}>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2" disabled={disabled}>
            <FolderOpen className="h-4 w-4" />
            {t('student.documentPicker.selectFromLibrary')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('student.documentPicker.title')}</DialogTitle>
          <DialogDescription>
            {t('student.documentPicker.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : availableDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-10 w-10 mx-auto text-muted-foreground/50 mb-2" />
              <p className="text-muted-foreground text-sm">
                {documents.length === 0 
                  ? t('student.documentPicker.noDocuments')
                  : t('student.documentPicker.allDocumentsUsed')}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {availableDocuments.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedId(doc.id)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left",
                    selectedId === doc.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-accent/50"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded flex items-center justify-center shrink-0",
                    doc.fileType.includes('pdf') ? "bg-red-100 dark:bg-red-900/20" : "bg-blue-100 dark:bg-blue-900/20"
                  )}>
                    <FileText className={cn(
                      "h-4 w-4",
                      doc.fileType.includes('pdf') ? "text-red-600 dark:text-red-400" : "text-blue-600 dark:text-blue-400"
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{doc.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(doc.fileSize)} • {format(new Date(doc.createdAt), "d. MMM yyyy", { locale: dateLocale })}
                    </p>
                  </div>
                  {selectedId === doc.id && (
                    <Check className="h-5 w-5 text-primary shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedId}>
            {t('student.documentPicker.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
