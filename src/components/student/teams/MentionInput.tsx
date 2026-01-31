import React, { useState, useRef, useEffect, KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";
import { StudentTeamMember } from "@/hooks/useStudentTeams";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface MentionInputProps {
  members: StudentTeamMember[];
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}

// Convert raw value with @[Name](userId) to display format with styled mentions
function valueToDisplayParts(value: string): { type: "text" | "mention"; content: string; userId?: string }[] {
  const parts: { type: "text" | "mention"; content: string; userId?: string }[] = [];
  const regex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(value)) !== null) {
    // Add text before the mention
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: value.slice(lastIndex, match.index) });
    }
    // Add the mention
    parts.push({ type: "mention", content: match[1], userId: match[2] });
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < value.length) {
    parts.push({ type: "text", content: value.slice(lastIndex) });
  }

  return parts;
}

export function MentionInput({
  members,
  value,
  onChange,
  onSend,
  disabled,
  placeholder,
}: MentionInputProps) {
  const { t } = useTranslation();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionStart, setMentionStart] = useState(-1);
  const [localText, setLocalText] = useState("");
  const inputRef = useRef<HTMLDivElement>(null);

  // Sync local text with value for non-mention parts
  useEffect(() => {
    // Only sync if the value changes externally (like after send clears it)
    if (value === "" && localText !== "") {
      setLocalText("");
      if (inputRef.current) {
        inputRef.current.textContent = "";
      }
    }
  }, [value]);

  const filteredMembers = members.filter((member) => {
    const name = member.profile?.full_name?.toLowerCase() || "";
    const email = member.profile?.email?.toLowerCase() || "";
    const query = mentionQuery.toLowerCase();
    return name.includes(query) || email.includes(query);
  });

  const getCurrentCursorPosition = (): number => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !inputRef.current) return 0;
    
    const range = selection.getRangeAt(0);
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(inputRef.current);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    return preCaretRange.toString().length;
  };

  const handleInput = () => {
    if (!inputRef.current) return;
    
    const text = inputRef.current.textContent || "";
    const cursorPos = getCurrentCursorPosition();
    
    setLocalText(text);
    
    // Build the actual value - replace display mentions back to @[Name](userId) format
    // For now, we track mentions separately and rebuild the value
    // Simple approach: just pass the plain text, mentions are inserted via insertMention
    onChange(text);

    // Check for @ trigger
    const textBeforeCursor = text.slice(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf("@");

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1);
      // Only show suggestions if no space after @
      if (!textAfterAt.includes(" ")) {
        setMentionStart(lastAtIndex);
        setMentionQuery(textAfterAt);
        setShowSuggestions(true);
        setSuggestionIndex(0);
        return;
      }
    }

    setShowSuggestions(false);
    setMentionQuery("");
    setMentionStart(-1);
  };

  const insertMention = (member: StudentTeamMember) => {
    if (mentionStart === -1 || !inputRef.current) return;

    const name = member.profile?.full_name || member.profile?.email || "user";
    const userId = member.user_id;
    const currentText = inputRef.current.textContent || "";
    
    const beforeMention = currentText.slice(0, mentionStart);
    const afterMention = currentText.slice(mentionStart + mentionQuery.length + 1);
    
    // Format: @[Name](userId) - this allows extracting the user ID for notifications
    const mentionTag = `@[${name}](${userId})`;
    const newValue = `${beforeMention}${mentionTag} ${afterMention}`;

    onChange(newValue);
    
    // Update the display to show just @Name visually
    const displayText = `${beforeMention}@${name} ${afterMention}`;
    inputRef.current.textContent = displayText;
    setLocalText(displayText);
    
    // Move cursor to end of inserted mention
    const selection = window.getSelection();
    if (selection && inputRef.current.firstChild) {
      const range = document.createRange();
      const cursorPosition = beforeMention.length + name.length + 2; // +2 for @ and space
      
      try {
        range.setStart(inputRef.current.firstChild, Math.min(cursorPosition, displayText.length));
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } catch (e) {
        // Fallback: place cursor at end
        range.selectNodeContents(inputRef.current);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }

    setShowSuggestions(false);
    setMentionQuery("");
    setMentionStart(-1);
    inputRef.current.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (showSuggestions && filteredMembers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSuggestionIndex((prev) => (prev + 1) % filteredMembers.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSuggestionIndex((prev) => (prev - 1 + filteredMembers.length) % filteredMembers.length);
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(filteredMembers[suggestionIndex]);
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleSend = () => {
    onSend();
    // Clear the display after sending
    if (inputRef.current) {
      inputRef.current.textContent = "";
    }
    setLocalText("");
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowSuggestions(false);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const isEmpty = !value.trim();

  return (
    <div className="relative flex gap-2">
      <div className="relative flex-1">
        <div
          ref={inputRef}
          contentEditable={!disabled}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          data-placeholder={placeholder || t("studyHub.teams.chat.placeholder")}
          className={cn(
            "min-h-10 w-full rounded-md border border-border/50 bg-muted/30 px-3 py-2 text-sm ring-offset-background",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-0 focus-visible:border-primary/40",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground",
            "whitespace-pre-wrap break-words",
            disabled && "cursor-not-allowed opacity-50"
          )}
          role="textbox"
          aria-multiline="false"
        />

        {/* Mention suggestions dropdown */}
        {showSuggestions && filteredMembers.length > 0 && (
          <div
            className="absolute bottom-full left-0 mb-1 w-64 bg-popover border rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {filteredMembers.map((member, index) => {
              const initials = member.profile?.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "?";

              return (
                <button
                  key={member.id}
                  type="button"
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-accent transition-colors",
                    index === suggestionIndex && "bg-accent"
                  )}
                  onClick={() => insertMention(member)}
                >
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={member.profile?.avatar_url || undefined} />
                    <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {member.profile?.full_name || t("common.anonymous")}
                    </p>
                    {member.profile?.email && (
                      <p className="text-xs text-muted-foreground truncate">
                        {member.profile.email}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Button 
        onClick={handleSend} 
        disabled={isEmpty || disabled} 
        size="icon"
        variant="ghost"
        className="!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)] disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  );
}

// Helper to parse and highlight mentions in message text
// Supports both @[Name](userId) format and legacy @Name format
export function parseMentions(text: string, members: StudentTeamMember[]): React.ReactNode {
  // First, handle new format: @[Name](userId)
  const newFormatRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const processedRanges: { start: number; end: number; node: React.ReactNode }[] = [];

  let match;
  while ((match = newFormatRegex.exec(text)) !== null) {
    processedRanges.push({
      start: match.index,
      end: match.index + match[0].length,
      node: (
        <span key={`new-${match.index}`} className="bg-primary/20 text-primary px-1 rounded font-medium">
          @{match[1]}
        </span>
      ),
    });
  }

  // Also handle legacy @Name format for backward compatibility
  const legacyRegex = /@(\S+)/g;
  while ((match = legacyRegex.exec(text)) !== null) {
    // Skip if this range was already processed by new format
    const isAlreadyProcessed = processedRanges.some(
      (r) => match!.index >= r.start && match!.index < r.end
    );
    if (isAlreadyProcessed) continue;

    const mentionName = match[1];
    const isMember = members.some(
      (m) =>
        m.profile?.full_name?.toLowerCase() === mentionName.toLowerCase() ||
        m.profile?.email?.split("@")[0].toLowerCase() === mentionName.toLowerCase()
    );

    if (isMember) {
      processedRanges.push({
        start: match.index,
        end: match.index + match[0].length,
        node: (
          <span key={`legacy-${match.index}`} className="bg-primary/20 text-primary px-1 rounded font-medium">
            @{mentionName}
          </span>
        ),
      });
    }
  }

  // Sort by start position
  processedRanges.sort((a, b) => a.start - b.start);

  // Build final output
  for (const range of processedRanges) {
    if (range.start > lastIndex) {
      parts.push(text.slice(lastIndex, range.start));
    }
    parts.push(range.node);
    lastIndex = range.end;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}
