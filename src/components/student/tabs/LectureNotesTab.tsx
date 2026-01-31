import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Loader2, Pencil, Check, X, Sparkles, BookOpen, Printer, Clock, MoreHorizontal, FileText, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichMarkdownEditor } from "@/components/ui/rich-markdown-editor";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { AIDisclaimer } from "@/components/ui/ai-disclaimer";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { toast } from "@/hooks/use-toast";
import { printWithIframe } from "@/lib/printUtils";
import { cn } from "@/lib/utils";
import { useGenerationProgress, getProgressStageKey } from "@/hooks/useGenerationProgress";
import { parseMarkdownContent, markdownToPlainText } from "@/lib/markdownUtils";
import { useEditableContent } from "@/hooks/useEditableContent";
import { useStudentButtonStyles } from "@/hooks/useStudentButtonStyles";
import { SessionMetaToolbar } from "../SessionMetaToolbar";
import { DocumentUpload } from "../DocumentUpload";
import { LectureNotesContent } from "./LectureNotesContent";
import type { NoteContentType } from "../NoteTypeSelector";
import type { UploadedDocument } from "@/hooks/student/useDocumentUpload";
import type { UserDocument } from "@/hooks/student/useUserDocuments";

/** PDF slide context for rendering slide embeds */
export interface PdfSlideContext {
  pdfUrl: string;
  totalPages?: number;
  fileName?: string;
}

interface LectureNotesTabProps {
  lectureNotes: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  notesCopied: boolean;
  onNotesCopied: () => void;
  onNotesPrinted?: () => void;
  onNotesChange?: (value: string) => void;
  onGenerateSummary: () => void;
  sessionTitle?: string;
  onSessionTitleChange?: (value: string) => void;
  subjectName?: string;
  subjectId?: string;
  onSubjectNameChange?: (value: string) => void;
  themeId?: string | null;
  onThemeIdChange?: (themeId: string | null) => void;
  noteTypes?: NoteContentType[];
  onNoteTypesChange?: (noteTypes: NoteContentType[]) => void;
  countdownSeconds?: number;
  isCountingDown?: boolean;
  previewText?: string;
  speedMode?: boolean;
  sessionId?: string;
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  /** Called when user selects a document from the library */
  onSelectFromLibrary?: (document: UserDocument) => void;
  /** PDF slide context for rendering embedded slides in notes */
  pdfSlideContext?: PdfSlideContext | null;
  // Save button props (always visible, disabled when no content)
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export function LectureNotesTab({
  lectureNotes,
  isGenerating,
  isRecording,
  isPaused,
  isRecordingComplete,
  hasTranscript,
  notesCopied,
  onNotesCopied,
  onNotesPrinted,
  onNotesChange,
  onGenerateSummary,
  sessionTitle,
  onSessionTitleChange,
  subjectName,
  subjectId,
  onSubjectNameChange,
  themeId,
  onThemeIdChange,
  noteTypes = [],
  onNoteTypesChange,
  countdownSeconds = 0,
  isCountingDown = false,
  previewText = "",
  speedMode = true,
  sessionId,
  documents = [],
  isUploading = false,
  isExtracting = false,
  onUploadDocument,
  onRemoveDocument,
  onSelectFromLibrary,
  pdfSlideContext,
  onSave,
  isSaving = false,
  isSaved = false,
}: LectureNotesTabProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isPrinted, setIsPrinted] = useState(false);
  const progress = useGenerationProgress(isGenerating);
  const buttonStyles = useStudentButtonStyles();
  
  // Track compact mode (tablet)
  const [isCompact, setIsCompact] = useState(false);
  
  useEffect(() => {
    const checkSize = () => {
      setIsCompact(window.innerWidth < 1024);
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);

  const {
    isEditing,
    editedContent,
    startEditing,
    handleSave,
    handleCancel,
    setEditedContent,
  } = useEditableContent({
    content: lectureNotes,
    onSave: onNotesChange,
    parseContent: parseMarkdownContent,
  });

  const parsedNotes = parseMarkdownContent(lectureNotes);
  const isSessionActive = isRecording || isPaused;
  const canGenerate = isRecordingComplete && !isGenerating && !isCountingDown;

  const handlePrint = () => {
    if (!parsedNotes) return;
    printWithIframe(parsedNotes, t("student.lectureNotes.title"));
    setIsPrinted(true);
    onNotesPrinted?.();
    toast({
      title: t("student.lectureNotes.printOpened"),
      description: t("student.lectureNotes.printOpenedDesc"),
    });
  };

  const handleEdit = () => {
    // If we have a sessionId (archive mode), navigate to freeform editor
    if (sessionId) {
      const returnPath = encodeURIComponent(location.pathname);
      navigate(`/student/dashboard/note/edit/${sessionId}?field=lecture_notes&return=${returnPath}`);
    } else {
      // Otherwise use inline editing
      startEditing();
    }
  };

  // Toolbar actions for compact mode dropdown
  const toolbarActions = (
    <>
      <DropdownMenuItem onClick={handleEdit} disabled={!lectureNotes || isGenerating}>
        <Pencil className="h-4 w-4 mr-2" />
        {t("student.lectureNotes.edit")}
      </DropdownMenuItem>
      <DropdownMenuItem onClick={handlePrint} disabled={!lectureNotes || isGenerating}>
        <Printer className="h-4 w-4 mr-2" />
        {isPrinted ? t("student.lectureNotes.printed") : t("student.lectureNotes.print")}
      </DropdownMenuItem>
    </>
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Desktop toolbar */}
      <div className={cn(
        "flex items-center gap-2 p-3 border-b border-border bg-muted/20",
        isCompact && "flex-wrap"
      )}>
        {/* Session metadata toolbar */}
        <SessionMetaToolbar
          sessionTitle={sessionTitle}
          onSessionTitleChange={onSessionTitleChange}
          subjectName={subjectName}
          subjectId={subjectId}
          onSubjectNameChange={onSubjectNameChange}
          themeId={themeId}
          onThemeIdChange={onThemeIdChange}
          noteTypes={noteTypes}
          onNoteTypesChange={onNoteTypesChange}
        />
        
        <div className="flex-1" />
        
        {notesCopied && (
          <span className="px-2 py-0.5 text-xs rounded-sm bg-success/10 text-success border border-success/20 flex items-center gap-1">
            <Check className="h-3 w-3" />
            {t("student.lectureNotes.copied")}
          </span>
        )}
        
        {/* Desktop: Show full buttons */}
        {!isCompact && (
          isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={handleCancel} className={cn("rounded-sm", buttonStyles.outline)}>
                <X className="h-4 w-4" />
              </Button>
              <Button variant="default" size="sm" onClick={handleSave} className={cn("rounded-sm", buttonStyles.default)}>
                <Check className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleEdit}
                disabled={!lectureNotes || isGenerating}
                className={cn("gap-1.5 rounded-sm", buttonStyles.outline)}
              >
                <Pencil className="h-4 w-4" />
                {t("student.lectureNotes.edit")}
              </Button>
              <Button 
                variant={isPrinted ? "default" : "outline"} 
                size="sm" 
                onClick={handlePrint}
                disabled={!lectureNotes || isGenerating}
                className={cn(
                  "gap-1.5 rounded-sm",
                  isPrinted ? "bg-success hover:bg-success/90 text-success-foreground" : buttonStyles.outline
                )}
              >
                {isPrinted ? <Check className="h-4 w-4" /> : <Printer className="h-4 w-4" />}
                {isPrinted ? t("student.lectureNotes.printed") : t("student.lectureNotes.print")}
              </Button>
              {/* Save button - always visible, disabled when no content */}
              {onSave && (
                <Button
                  onClick={onSave}
                  disabled={isSaving || isSaved || !lectureNotes}
                  size="sm"
                  variant={buttonStyles.isStudent && !isSaved ? "ghost" : "default"}
                  className={cn(
                    "gap-1.5 rounded-sm",
                    isSaved 
                      ? "bg-success hover:bg-success/90 text-success-foreground" 
                      : buttonStyles.isStudent
                        ? "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
                        : ""
                  )}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('student.freeform.saving')}
                    </>
                  ) : isSaved ? (
                    <>
                      <Check className="h-4 w-4" />
                      {t('student.freeform.saved')}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      {t('student.freeform.save')}
                    </>
                  )}
                </Button>
              )}
            </>
          )
        )}
        
        {/* Compact: Show kebab menu */}
        {isCompact && !isEditing && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover border-border z-50">
              {toolbarActions}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        
        {/* Compact editing buttons */}
        {isCompact && isEditing && (
          <>
            <Button variant="outline" size="icon" onClick={handleCancel} className="h-8 w-8 rounded-sm">
              <X className="h-4 w-4" />
            </Button>
            <Button variant="default" size="icon" onClick={handleSave} className="h-8 w-8 rounded-sm">
              <Check className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      <div className="flex-1 p-4 bg-card" style={{ minHeight: 0 }}>
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-muted-foreground">{t("student.lectureNotes.generating")}</p>
            <div className="w-full max-w-md space-y-2">
              <Progress value={progress} className="h-2 rounded-sm" />
              <p className="text-xs text-muted-foreground text-center">
                {t(getProgressStageKey(progress))}
              </p>
            </div>
          </div>
        ) : isEditing ? (
          <RichMarkdownEditor
            value={editedContent}
            onChange={setEditedContent}
            minHeight="300px"
          />
        ) : parsedNotes ? (
          <LectureNotesContent 
            content={parsedNotes}
            pdfSlideContext={pdfSlideContext}
          />
        ) : isSessionActive ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/30" />
            <p className="text-muted-foreground">{t("student.tabs.recordingInProgress")}</p>
            {/* Show attached documents during recording (read-only) */}
            {documents.length > 0 && (
              <div className="w-full max-w-md mt-4 opacity-75">
                <div className="flex items-center gap-2 mb-2 justify-center">
                  <FileText className="h-4 w-4 text-success" />
                  <span className="text-sm font-medium text-success">
                    {t("document.attachedDocuments", { count: documents.length })}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {documents.map((doc) => (
                    <div 
                      key={doc.id}
                      className="px-3 py-1.5 text-xs rounded-md bg-success/10 text-success border border-success/20 flex items-center gap-1.5"
                    >
                      <FileText className="h-3 w-3" />
                      <span className="max-w-[150px] truncate">{doc.fileName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : isCountingDown ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Clock className="h-12 w-12 text-muted-foreground/30" />
            <div>
              <p className="text-muted-foreground mb-2">{t("student.countdown.processing")}</p>
              <div className="flex items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-full border-4 border-primary/20 flex items-center justify-center">
                  <span className="text-xl font-bold text-primary">{countdownSeconds}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{t("student.countdown.waitingForTranscription")}</p>
            </div>
          </div>
        ) : canGenerate ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/30" />
            <div>
              <p className="text-muted-foreground mb-4">{t("student.lectureNotes.placeholder")}</p>
              <Button onClick={onGenerateSummary} variant="hero" className={cn("gap-2 rounded-sm", buttonStyles.hero)}>
                <Sparkles className="h-4 w-4" />
                {t("student.generateNotes")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-6 py-8">
            <div className="text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground">{t("student.tabs.startRecordingToGenerate")}</p>
            </div>
            
            {/* Document upload section - shown before recording starts */}
            {onUploadDocument && onRemoveDocument && (
              <div className="w-full max-w-md">
              <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {t("document.optionalUpload")}
                  </span>
                </div>
                <DocumentUpload
                  documents={documents}
                  isUploading={isUploading}
                  isExtracting={isExtracting}
                  onUpload={onUploadDocument}
                  onRemove={onRemoveDocument}
                  onSelectFromLibrary={onSelectFromLibrary}
                  showLibraryPicker={!!onSelectFromLibrary}
                  disabled={isRecording || isPaused}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {parsedNotes && !isEditing && (
        <div className="shrink-0 p-4 bg-muted/20 border-t border-border">
          <AIDisclaimer variant="student" />
        </div>
      )}
      
    </div>
  );
}
