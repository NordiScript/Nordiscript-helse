import { useState, useEffect, useCallback } from "react";

interface UseEditableContentOptions {
  /** The source content (from props/database) */
  content: string;
  /** Callback to save changes */
  onSave?: (value: string) => void;
  /** Parse function to apply before displaying/editing */
  parseContent?: (value: string) => string;
}

interface UseEditableContentReturn {
  /** Whether currently in edit mode */
  isEditing: boolean;
  /** The content being edited (local state) */
  editedContent: string;
  /** Start editing */
  startEditing: () => void;
  /** Save changes and exit edit mode */
  handleSave: () => void;
  /** Discard changes and exit edit mode */
  handleCancel: () => void;
  /** Update the edited content */
  setEditedContent: (value: string) => void;
}

/**
 * Shared hook for editable content across all persona tabs.
 * Handles edit state, local content state, save/cancel logic.
 */
export function useEditableContent({
  content,
  onSave,
  parseContent = (v) => v,
}: UseEditableContentOptions): UseEditableContentReturn {
  const [isEditing, setIsEditing] = useState(false);
  const parsedContent = parseContent(content);
  const [editedContent, setEditedContent] = useState(parsedContent);

  // Sync edited content with source when not editing
  useEffect(() => {
    if (!isEditing) {
      setEditedContent(parsedContent);
    }
  }, [parsedContent, isEditing]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSave = useCallback(() => {
    onSave?.(editedContent);
    setIsEditing(false);
  }, [editedContent, onSave]);

  const handleCancel = useCallback(() => {
    setEditedContent(parsedContent);
    setIsEditing(false);
  }, [parsedContent]);

  return {
    isEditing,
    editedContent,
    startEditing,
    handleSave,
    handleCancel,
    setEditedContent,
  };
}
