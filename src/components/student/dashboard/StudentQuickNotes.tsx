import { useState, useEffect, useCallback, KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { StickyNote, AlertCircle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useStudentQuickNotes } from "@/hooks/useStudentQuickNotes";
import { useDebounce } from "@/hooks/useDebounce";

export const StudentQuickNotes = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: notes, isLoading, upsertNote } = useStudentQuickNotes(user?.id);

  const [memoContent, setMemoContent] = useState("");
  const [importantContent, setImportantContent] = useState("");

  // Track if initial load is done
  const [initialized, setInitialized] = useState(false);

  // Initialize content from database
  useEffect(() => {
    if (notes && !initialized) {
      setMemoContent(notes.memo?.content || "");
      setImportantContent(notes.important?.content || "");
      setInitialized(true);
    }
  }, [notes, initialized]);

  // Debounced values for auto-save
  const debouncedMemo = useDebounce(memoContent, 1000);
  const debouncedImportant = useDebounce(importantContent, 1000);

  // Auto-save memo
  useEffect(() => {
    if (!initialized || !user?.id) return;
    if (debouncedMemo === (notes?.memo?.content || "")) return;
    
    upsertNote.mutate({ noteType: 'memo', content: debouncedMemo });
  }, [debouncedMemo, initialized, user?.id]);

  // Auto-save important
  useEffect(() => {
    if (!initialized || !user?.id) return;
    if (debouncedImportant === (notes?.important?.content || "")) return;
    
    upsertNote.mutate({ noteType: 'important', content: debouncedImportant });
  }, [debouncedImportant, initialized, user?.id]);

  // Handle Enter key to add bullet points
  const handleKeyDown = useCallback((
    e: KeyboardEvent<HTMLTextAreaElement>,
    content: string,
    setContent: (value: string) => void
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const cursorPos = textarea.selectionStart;
      const textBefore = content.substring(0, cursorPos);
      const textAfter = content.substring(cursorPos);
      
      // Check if the current line starts with a bullet
      const lines = textBefore.split('\n');
      const currentLine = lines[lines.length - 1];
      const bulletMatch = currentLine.match(/^(\s*)(•|-|\*)\s*/);
      
      if (bulletMatch) {
        // If line only has bullet (empty item), remove the bullet
        if (currentLine.trim() === bulletMatch[2]) {
          const newText = lines.slice(0, -1).join('\n') + '\n' + textAfter;
          setContent(newText);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = newText.length - textAfter.length;
          }, 0);
        } else {
          // Continue with same bullet style
          const indent = bulletMatch[1];
          const bullet = bulletMatch[2];
          const newText = textBefore + '\n' + indent + bullet + ' ' + textAfter;
          setContent(newText);
          setTimeout(() => {
            const newPos = cursorPos + indent.length + bullet.length + 3;
            textarea.selectionStart = textarea.selectionEnd = newPos;
          }, 0);
        }
      } else {
        // Start a new bullet point
        const newText = textBefore + '\n• ' + textAfter;
        setContent(newText);
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = cursorPos + 3;
        }, 0);
      }
    }
  }, []);

  // Auto-add initial bullet when focusing empty textarea
  const handleFocus = useCallback((
    content: string,
    setContent: (value: string) => void
  ) => {
    if (!content.trim()) {
      setContent('• ');
    }
  }, []);

  if (isLoading) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
          <StickyNote className="h-4 w-4 text-primary" strokeWidth={1.5} />
          {t('studentDashboard.quickNotes.title')}
        </h3>
        <div className="h-32 animate-pulse bg-muted/20 border border-border rounded-lg" />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
        <StickyNote className="h-4 w-4 text-primary" strokeWidth={1.5} />
        {t('studentDashboard.quickNotes.title')}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Memo / Quick notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
            <StickyNote className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t('studentDashboard.quickNotes.memo')}
          </label>
          <Textarea
            value={memoContent}
            onChange={(e) => setMemoContent(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, memoContent, setMemoContent)}
            onFocus={() => handleFocus(memoContent, setMemoContent)}
            placeholder={t('studentDashboard.quickNotes.memoPlaceholder')}
            className="min-h-[180px] resize-none text-sm bg-white border-border focus:border-primary/50"
          />
        </div>

        {/* Important messages */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} />
            {t('studentDashboard.quickNotes.important')}
          </label>
          <Textarea
            value={importantContent}
            onChange={(e) => setImportantContent(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, importantContent, setImportantContent)}
            onFocus={() => handleFocus(importantContent, setImportantContent)}
            placeholder={t('studentDashboard.quickNotes.importantPlaceholder')}
            className="min-h-[180px] resize-none text-sm bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-800/30 focus:border-amber-400/50"
          />
        </div>
      </div>
    </div>
  );
};
