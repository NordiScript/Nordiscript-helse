import { useIsMobile } from "@/hooks/use-mobile";
import { StudentSessionTabs } from "./StudentSessionTabs";
import { StudentSessionAccordion } from "./StudentSessionAccordion";
import { Flashcard } from "./tabs/FlashcardsTab";
import type { NoteContentType } from "./NoteTypeSelector";
import type { UploadedDocument } from "@/hooks/student/useDocumentUpload";

// Props for tab content components
export interface LectureNotesTabProps {
  lectureNotes: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  notesCopied: boolean;
  onNotesCopied: () => void;
  onNotesPrinted: () => void;
  onNotesChange: (value: string) => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  /** Called when user selects a document from the library */
  onSelectFromLibrary?: (document: import("@/hooks/student/useUserDocuments").UserDocument) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface GroupWorkTabProps {
  groupWorkNotes: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  notesCopied: boolean;
  onNotesCopied: () => void;
  onNotesPrinted: () => void;
  onNotesChange: (value: string) => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface StudyGroupTabProps {
  studyGroupNotes: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  notesCopied: boolean;
  onNotesCopied: () => void;
  onNotesPrinted: () => void;
  onNotesChange: (value: string) => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface StudyTechniqueTabProps {
  studyTechnique: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  techniquesCopied: boolean;
  onTechniquesCopied: () => void;
  onTechniquesPrinted: () => void;
  onTechniquesChange: (value: string) => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface GlossaryTabProps {
  glossary: string;
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  glossaryCopied: boolean;
  onGlossaryCopied: () => void;
  onGlossaryPrinted: () => void;
  onGlossaryChange: (value: string) => void;
  onGenerateGlossary: () => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface FlashcardsTabProps {
  flashcards: Flashcard[];
  isGenerating: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isRecordingComplete: boolean;
  hasTranscript: boolean;
  onGenerateFlashcards: () => void;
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
  // Document upload props
  documents?: UploadedDocument[];
  isUploading?: boolean;
  isExtracting?: boolean;
  onUploadDocument?: (file: File) => Promise<string | null>;
  onRemoveDocument?: (documentId: string) => void;
  // Save button props
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export interface CompletionTabProps {
  hasLectureNotes: boolean;
  hasGroupWork: boolean;
  hasStudyGroup: boolean;
  hasStudyTechnique: boolean;
  hasGlossary: boolean;
  hasFlashcards: boolean;
  lectureNotesCopied: boolean;
  lectureNotesPrinted: boolean;
  lectureNotesEdited: boolean;
  groupWorkCopied: boolean;
  groupWorkPrinted: boolean;
  groupWorkEdited: boolean;
  studyGroupCopied: boolean;
  studyGroupPrinted: boolean;
  studyGroupEdited: boolean;
  studyTechniqueCopied: boolean;
  studyTechniquePrinted: boolean;
  studyTechniqueEdited: boolean;
  glossaryCopied: boolean;
  glossaryPrinted: boolean;
  glossaryEdited: boolean;
  isCompleting: boolean;
  isSaving: boolean;
  onEndSession: () => void;
  onSaveForLater: () => void;
}

export interface StudentSessionNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  areTabsDisabled: boolean;
  hasLectureNotesContent: boolean;
  hasGroupWorkContent: boolean;
  hasStudyGroupContent: boolean;
  hasStudyTechniqueContent: boolean;
  hasGlossaryContent: boolean;
  hasFlashcardsContent: boolean;
  lectureNotesProps: LectureNotesTabProps;
  groupWorkProps: GroupWorkTabProps;
  studyGroupProps: StudyGroupTabProps;
  studyTechniqueProps: StudyTechniqueTabProps;
  glossaryProps: GlossaryTabProps;
  flashcardsProps: FlashcardsTabProps;
  completionProps: CompletionTabProps;
  // For fly banner
  isTranscribing?: boolean;
}

export const StudentSessionNavigation = (props: StudentSessionNavigationProps) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return <StudentSessionAccordion {...props} />;
  }

  return <StudentSessionTabs {...props} />;
};
