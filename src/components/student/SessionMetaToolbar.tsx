import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SubjectSelector } from "@/components/student/SubjectSelector";
import { ThemeSelector } from "@/components/student/ThemeSelector";
import { NoteTypeSelector, type NoteContentType } from "@/components/student/NoteTypeSelector";

interface SessionMetaToolbarProps {
  sessionTitle?: string;
  onSessionTitleChange?: (value: string) => void;
  subjectName?: string;
  subjectId?: string;
  onSubjectNameChange?: (value: string) => void;
  themeId?: string | null;
  onThemeIdChange?: (themeId: string | null) => void;
  noteTypes?: NoteContentType[];
  onNoteTypesChange?: (noteTypes: NoteContentType[]) => void;
  className?: string;
}

export function SessionMetaToolbar({
  sessionTitle,
  onSessionTitleChange,
  subjectName,
  subjectId,
  onSubjectNameChange,
  themeId,
  onThemeIdChange,
  noteTypes = [],
  onNoteTypesChange,
  className,
}: SessionMetaToolbarProps) {
  const { t } = useTranslation();
  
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

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {/* Subject selector */}
      <SubjectSelector
        value={subjectName || ""}
        onChange={(value) => onSubjectNameChange?.(value)}
        className="w-auto min-w-[70px]"
      />
      {/* Theme selector */}
      <ThemeSelector
        subjectId={subjectId}
        value={themeId ?? null}
        onChange={(id) => onThemeIdChange?.(id)}
        className="w-auto min-w-[70px]"
      />
      {/* Note type selector */}
      <NoteTypeSelector
        value={noteTypes}
        onChange={(types) => onNoteTypesChange?.(types)}
        className="w-auto min-w-[80px]"
      />
      {/* Title input */}
      <Input
        value={sessionTitle || ""}
        onChange={(e) => onSessionTitleChange?.(e.target.value)}
        placeholder={isCompact ? t("student.session.titleShort") : t("student.session.titlePlaceholder")}
        className={cn(
          "h-8 bg-background border-border text-sm rounded-sm",
          isCompact ? "w-24 flex-1" : "w-40 md:w-56"
        )}
      />
      {/* Save button is rendered externally by the parent component now */}
    </div>
  );
}
