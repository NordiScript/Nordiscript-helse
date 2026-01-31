import { useTranslation } from "react-i18next";
import { Mic, FileEdit, BookOpen, Users, GraduationCap, Brain, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

// All available note content types
export type NoteContentType = 
  | "lecture" 
  | "manual" 
  | "glossary" 
  | "groupWork" 
  | "studyGroup" 
  | "studyTechnique" 
  | "interactive";

interface NoteTypeConfig {
  icon: typeof Mic;
  color: string;
}

export const NOTE_TYPE_CONFIG: Record<NoteContentType, NoteTypeConfig> = {
  lecture: { icon: Mic, color: "#6366f1" }, // Indigo - transcription
  manual: { icon: FileEdit, color: "#10b981" }, // Emerald - manual notes
  glossary: { icon: BookOpen, color: "#f59e0b" }, // Amber - glossary
  groupWork: { icon: Users, color: "#ec4899" }, // Pink - group work
  studyGroup: { icon: GraduationCap, color: "#8b5cf6" }, // Violet - study group
  studyTechnique: { icon: Brain, color: "#06b6d4" }, // Cyan - study technique
  interactive: { icon: Sparkles, color: "#ef4444" }, // Red - flashcards/quiz
};

// Keep old type for backwards compatibility
export type NoteType = NoteContentType;

interface NoteTypeSelectorProps {
  value: NoteContentType[];
  onChange: (value: NoteContentType[]) => void;
  className?: string;
  disabled?: boolean;
}

export function NoteTypeSelector({ 
  value = [], 
  onChange, 
  className,
  disabled = false,
}: NoteTypeSelectorProps) {
  const { t } = useTranslation();

  const toggleType = (type: NoteContentType) => {
    if (value.includes(type)) {
      onChange(value.filter(v => v !== type));
    } else {
      onChange([...value, type]);
    }
  };

  const selectedCount = value.length;
  const displayText = selectedCount === 0 
    ? t("student.noteType.select")
    : selectedCount === 1 
      ? t(`student.noteType.${value[0]}`)
      : t("student.noteType.multipleSelected", { count: selectedCount });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={cn(
            "h-8 gap-1.5 text-sm border-border bg-background rounded-sm justify-between",
            className
          )}
        >
          <span className="truncate">{displayText}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2 rounded-sm bg-popover border border-border shadow-md z-50" align="start">
        <div className="space-y-1">
          {Object.entries(NOTE_TYPE_CONFIG).map(([type, { icon: TypeIcon, color }]) => {
            const isSelected = value.includes(type as NoteContentType);
            return (
              <button
                key={type}
                onClick={() => toggleType(type as NoteContentType)}
                className={cn(
                  "flex items-center gap-2 w-full px-2 py-1.5 rounded-sm text-sm transition-colors",
                  isSelected ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <div
                  className="w-5 h-5 rounded-sm flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${color}20` }}
                >
                  <TypeIcon className="h-3 w-3" style={{ color }} />
                </div>
                <span className="flex-1 text-left">{t(`student.noteType.${type}`)}</span>
                {isSelected && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Badge component for displaying note types in archive
interface NoteTypeBadgeProps {
  noteType: string | string[] | null | undefined;
  className?: string;
}

// Parse note types from various formats (string, array, comma-separated)
function parseNoteTypes(noteType: string | string[] | null | undefined): NoteContentType[] {
  if (!noteType) return [];
  if (Array.isArray(noteType)) return noteType as NoteContentType[];
  if (typeof noteType === 'string') {
    // Handle comma-separated values or single value
    const types = noteType.split(',').map(t => t.trim()).filter(Boolean);
    return types as NoteContentType[];
  }
  return [];
}

export function NoteTypeBadge({ noteType, className }: NoteTypeBadgeProps) {
  const { t } = useTranslation();
  
  const types = parseNoteTypes(noteType);
  
  // If no types, show nothing
  if (types.length === 0) return null;
  
  // If more than 3 types, show consolidated badge
  if (types.length > 3) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-xs font-medium",
          className
        )}
        style={{ 
          backgroundColor: "#6366f120",
          color: "#6366f1",
        }}
      >
        <Mic className="h-3 w-3" />
        <span>{t("student.noteType.transcribedNotes")}</span>
      </div>
    );
  }
  
  // Show individual badges (up to 3)
  return (
    <div className={cn("inline-flex items-center gap-1 flex-wrap", className)}>
      {types.map((type) => {
        const config = NOTE_TYPE_CONFIG[type] || NOTE_TYPE_CONFIG.lecture;
        const Icon = config.icon;
        return (
          <div
            key={type}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-xs font-medium"
            style={{ 
              backgroundColor: `${config.color}20`,
              color: config.color,
            }}
          >
            <Icon className="h-3 w-3" />
            <span>{t(`student.noteType.${type}`)}</span>
          </div>
        );
      })}
    </div>
  );
}
