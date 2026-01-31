import React, { useState, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Color from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import { Extension } from "@tiptap/core";
import { Printer } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TeamNote } from "@/hooks/useTeamNotes";
import { Collaborator } from "@/hooks/useNotePresence";
import { cn } from "@/lib/utils";
import { TeamNoteToolbar } from "./TeamNoteToolbar";
import { printTeamNoteWithIframe } from "@/lib/printUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Custom FontSize extension
const FontSize = Extension.create({
  name: 'fontSize',
  
  addOptions() {
    return {
      types: ['textStyle'],
    };
  },
  
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize?.replace(/['"]+/g, ''),
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },
  
  addCommands() {
    return {
      setFontSize: (fontSize: string) => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize }).run();
      },
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run();
      },
    };
  },
});

// Simple debounce utility
function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timeoutId: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  }) as T;
}

interface TeamNoteRichEditorProps {
  note: TeamNote;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  collaborators?: Collaborator[];
  currentUserPresence?: Collaborator | null;
  onCursorChange?: (position: number) => void;
}

// Component to display collaborator avatars (including current user)
function CollaboratorAvatars({ 
  collaborators, 
  currentUserPresence 
}: { 
  collaborators: Collaborator[];
  currentUserPresence?: Collaborator | null;
}) {
  const { t } = useTranslation();
  
  // Combine current user with other collaborators for display
  const allUsers = currentUserPresence 
    ? [currentUserPresence, ...collaborators]
    : collaborators;

  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {t("studyHub.teams.notes.editing")}:
        </span>
        <div className="flex -space-x-2">
          {allUsers.slice(0, 5).map((collab, index) => {
            const isCurrentUser = currentUserPresence && collab.id === currentUserPresence.id;
            return (
              <Tooltip key={collab.id}>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium text-white border-2 transition-transform hover:scale-110",
                      isCurrentUser ? "border-primary" : "border-background",
                      collab.isTyping && !isCurrentUser && "ring-2 ring-offset-1 animate-pulse"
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
                  <p>
                    {collab.name}
                    {isCurrentUser && ` (${t("studyHub.teams.notes.you")})`}
                  </p>
                  {collab.isTyping && !isCurrentUser && (
                    <p className="text-xs text-muted-foreground">
                      {t("studyHub.teams.notes.typing")}
                    </p>
                  )}
                </TooltipContent>
              </Tooltip>
            );
          })}
          {allUsers.length > 5 && (
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium bg-muted text-muted-foreground border-2 border-background">
              +{allUsers.length - 5}
            </div>
          )}
        </div>
        {allUsers.length === 1 && currentUserPresence && (
          <span className="text-xs text-muted-foreground/70 italic">
            {t("studyHub.teams.notes.onlyYou")}
          </span>
        )}
      </div>
    </TooltipProvider>
  );
}

export function TeamNoteRichEditor({ 
  note, 
  onTitleChange, 
  onContentChange,
  collaborators = [],
  currentUserPresence,
  onCursorChange,
}: TeamNoteRichEditorProps) {
  const { t } = useTranslation();
  const [localTitle, setLocalTitle] = useState(note.title);
  
  // Track if we're updating from external source
  const isExternalUpdate = React.useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: t("studyHub.teams.notes.contentPlaceholder"),
      }),
      Underline,
      Highlight.configure({
        multicolor: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      FontFamily,
      FontSize,
    ],
    content: note.content || '',
    onUpdate: ({ editor }) => {
      if (!isExternalUpdate.current) {
        debouncedContentSave(editor.getHTML());
      }
    },
    onSelectionUpdate: ({ editor }) => {
      if (onCursorChange) {
        const { from } = editor.state.selection;
        onCursorChange(from);
      }
    },
    editorProps: {
      attributes: {
        class: cn(
          "prose dark:prose-invert max-w-none focus:outline-none font-[Arial] text-base min-h-[400px] p-4",
          "prose-headings:font-semibold prose-headings:text-foreground prose-headings:font-[Arial]",
          "prose-h1:text-xl prose-h1:leading-snug prose-h1:mt-4 prose-h1:mb-2",
          "prose-h2:text-lg prose-h2:leading-snug prose-h2:mt-3 prose-h2:mb-1.5",
          "prose-h3:text-base prose-h3:leading-snug prose-h3:mt-2 prose-h3:mb-1 prose-h3:font-medium",
          "prose-p:my-2 prose-p:text-foreground/90 prose-p:font-[Arial] prose-p:text-base prose-p:leading-relaxed",
          "prose-ul:my-2 prose-ul:pl-5 prose-ul:list-disc",
          "prose-ol:my-2 prose-ol:pl-5 prose-ol:list-decimal",
          "prose-li:my-0.5 prose-li:text-foreground/90 prose-li:font-[Arial] prose-li:text-base prose-li:leading-relaxed",
          "prose-strong:font-semibold prose-strong:text-foreground",
          "prose-blockquote:border-l-4 prose-blockquote:border-primary/30 prose-blockquote:pl-4 prose-blockquote:italic",
          "prose-code:bg-muted prose-code:px-1 prose-code:rounded"
        ),
      },
    },
  });

  // Update local state when note changes (from remote updates)
  useEffect(() => {
    setLocalTitle(note.title);
  }, [note.id, note.title]);

  // Update editor content when note changes from external source
  useEffect(() => {
    if (editor && note.content !== undefined) {
      const currentContent = editor.getHTML();
      // Only update if content is different (to avoid cursor jumping)
      if (currentContent !== note.content && note.content !== '') {
        isExternalUpdate.current = true;
        editor.commands.setContent(note.content || '');
        isExternalUpdate.current = false;
      }
    }
  }, [note.id, note.content, editor]);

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

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <TeamNoteToolbar editor={editor} />
      
      {/* Header with collaborators and print button */}
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <CollaboratorAvatars collaborators={collaborators} currentUserPresence={currentUserPresence} />
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
          onClick={() => {
            if (editor) {
              printTeamNoteWithIframe(
                editor.getHTML(),
                localTitle || t("studyHub.teams.notes.untitled"),
                t
              );
            }
          }}
        >
          <Printer className="h-4 w-4" />
          {t("studyHub.teams.notes.print")}
        </Button>
      </div>

      {/* Title input */}
      <div className="px-4 pt-4">
        <Input
          value={localTitle}
          onChange={handleTitleChange}
          placeholder={t("studyHub.teams.notes.titlePlaceholder")}
          className="text-xl font-semibold border-none shadow-none px-0 focus-visible:ring-0"
        />
      </div>

      {/* Content editor */}
      <div className="flex-1 overflow-auto">
        <EditorContent editor={editor} className="h-full" />
      </div>

      {/* Status bar */}
      <div className="px-4 py-2 border-t flex items-center justify-between text-xs text-muted-foreground">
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
          {editor?.storage.characterCount?.characters?.() || 0} {t("studyHub.teams.notes.characters")}
        </span>
      </div>
    </div>
  );
}
