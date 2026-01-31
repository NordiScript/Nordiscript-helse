import React, { useState, useCallback, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { TeamNote } from "@/hooks/useTeamNotes";
import { Collaborator } from "@/hooks/useNotePresence";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Simple debounce utility
function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timeoutId: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  }) as T;
}

interface TeamNoteEditorProps {
  note: TeamNote;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  collaborators?: Collaborator[];
  onCursorChange?: (position: number) => void;
}

// Component to display collaborator avatars
function CollaboratorAvatars({ collaborators }: { collaborators: Collaborator[] }) {
  const { t } = useTranslation();
  
  if (collaborators.length === 0) return null;

  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground mr-1">
          {t("studyHub.teams.notes.editing")}:
        </span>
        <div className="flex -space-x-2">
          {collaborators.slice(0, 5).map((collab) => (
            <Tooltip key={collab.id}>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white border-2 border-background transition-transform hover:scale-110",
                    collab.isTyping && "ring-2 ring-offset-1 animate-pulse"
                  )}
                  style={{ 
                    backgroundColor: collab.color,
                    // @ts-ignore - ring color via CSS variable
                    "--tw-ring-color": collab.color,
                  }}
                >
                  {collab.initials}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{collab.name}</p>
                {collab.isTyping && (
                  <p className="text-xs text-muted-foreground">
                    {t("studyHub.teams.notes.typing")}
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
          {collaborators.length > 5 && (
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium bg-muted text-muted-foreground border-2 border-background">
              +{collaborators.length - 5}
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// Component to show inline cursor indicators
function CollaboratorCursors({ 
  collaborators, 
  content 
}: { 
  collaborators: Collaborator[]; 
  content: string;
}) {
  // Find collaborators with cursor positions
  const activeCursors = collaborators.filter(c => c.cursorPosition !== null && c.isTyping);
  
  if (activeCursors.length === 0) return null;

  // Calculate line numbers for each cursor
  return (
    <div className="absolute left-0 top-0 pointer-events-none w-full h-full overflow-hidden">
      {activeCursors.map((collab) => {
        if (collab.cursorPosition === null) return null;
        
        // Calculate approximate line based on cursor position
        const textBeforeCursor = content.slice(0, collab.cursorPosition);
        const lines = textBeforeCursor.split("\n");
        const lineNumber = lines.length - 1;
        const lineHeight = 24; // Approximate line height in pixels
        const top = lineNumber * lineHeight;
        
        return (
          <div
            key={collab.id}
            className="absolute flex items-center gap-1 transition-all duration-150"
            style={{ 
              top: `${top}px`,
              left: 0,
            }}
          >
            <div 
              className="w-0.5 h-5 animate-pulse" 
              style={{ backgroundColor: collab.color }}
            />
            <span 
              className="text-[10px] px-1 py-0.5 rounded text-white font-medium whitespace-nowrap"
              style={{ backgroundColor: collab.color }}
            >
              {collab.initials}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function TeamNoteEditor({ 
  note, 
  onTitleChange, 
  onContentChange,
  collaborators = [],
  onCursorChange,
}: TeamNoteEditorProps) {
  const { t } = useTranslation();
  const [localTitle, setLocalTitle] = useState(note.title);
  const [localContent, setLocalContent] = useState(note.content || "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update local state when note changes (from remote updates)
  useEffect(() => {
    setLocalTitle(note.title);
    setLocalContent(note.content || "");
  }, [note.id, note.title, note.content]);

  // Debounced save functions
  const debouncedTitleSave = useCallback(
    debounce((title: string) => {
      onTitleChange(title);
    }, 500),
    [onTitleChange]
  );

  const debouncedContentSave = useCallback(
    debounce((content: string) => {
      onContentChange(content);
    }, 500),
    [onContentChange]
  );

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalTitle(value);
    debouncedTitleSave(value);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setLocalContent(value);
    debouncedContentSave(value);
    
    // Report cursor position
    if (onCursorChange && textareaRef.current) {
      onCursorChange(textareaRef.current.selectionStart);
    }
  };

  const handleSelectionChange = () => {
    if (onCursorChange && textareaRef.current) {
      onCursorChange(textareaRef.current.selectionStart);
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [localContent]);

  return (
    <div className="flex-1 flex flex-col p-4 overflow-hidden">
      {/* Header with collaborators */}
      <div className="flex items-center justify-between mb-2">
        <CollaboratorAvatars collaborators={collaborators} />
      </div>

      {/* Title input */}
      <Input
        value={localTitle}
        onChange={handleTitleChange}
        placeholder={t("studyHub.teams.notes.titlePlaceholder")}
        className="text-xl font-semibold border-none shadow-none px-0 focus-visible:ring-0 mb-4"
      />

      {/* Content textarea with cursor indicators */}
      <div className="flex-1 overflow-auto relative">
        <CollaboratorCursors collaborators={collaborators} content={localContent} />
        <textarea
          ref={textareaRef}
          value={localContent}
          onChange={handleContentChange}
          onSelect={handleSelectionChange}
          onKeyUp={handleSelectionChange}
          onClick={handleSelectionChange}
          placeholder={t("studyHub.teams.notes.contentPlaceholder")}
          className="w-full min-h-[400px] resize-none bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/50 leading-relaxed relative z-10"
        />
      </div>

      {/* Status bar */}
      <div className="pt-2 border-t mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{t("studyHub.teams.notes.autoSaved")}</span>
          {collaborators.length > 0 && (
            <span className="text-primary">
              • {collaborators.length} {collaborators.length === 1 
                ? t("studyHub.teams.notes.collaborator") 
                : t("studyHub.teams.notes.collaborators")}
            </span>
          )}
        </div>
        <span>
          {localContent.length} {t("studyHub.teams.notes.characters")}
        </span>
      </div>
    </div>
  );
}
