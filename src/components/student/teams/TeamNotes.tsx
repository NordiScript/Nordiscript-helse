import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Plus, FileText, Trash2, Clock } from "lucide-react";
import { useTeamNotes, TeamNote } from "@/hooks/useTeamNotes";
import { useNotePresence } from "@/hooks/useNotePresence";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { getDateLocale } from "@/lib/formatUtils";
import { TeamNoteRichEditor } from "./TeamNoteRichEditor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface TeamNotesProps {
  teamId: string;
}

export function TeamNotes({ teamId }: TeamNotesProps) {
  const { t, i18n } = useTranslation();
  const { notes, isLoading, createNote, updateNote, deleteNote, isCreating, refetch } = useTeamNotes(teamId);
  const { displayName } = useUserProfile();
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<TeamNote | null>(null);

  // Use presence tracking for collaboration
  const { collaborators, currentUserPresence, updateCursor } = useNotePresence(teamId, selectedNoteId, displayName);

  // Select first note when notes load
  useEffect(() => {
    if (notes.length > 0 && !selectedNoteId) {
      setSelectedNoteId(notes[0].id);
    }
  }, [notes, selectedNoteId]);

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  const handleCreateNote = async () => {
    const newNote = await createNote({});
    if (newNote) {
      setSelectedNoteId(newNote.id);
    }
  };

  const handleDeleteNote = () => {
    if (noteToDelete) {
      deleteNote(noteToDelete.id);
      if (selectedNoteId === noteToDelete.id) {
        const remaining = notes.filter((n) => n.id !== noteToDelete.id);
        setSelectedNoteId(remaining.length > 0 ? remaining[0].id : null);
      }
      setNoteToDelete(null);
    }
  };

  const handleTitleChange = (noteId: string, title: string) => {
    updateNote({ noteId, title });
  };

  const handleContentChange = (noteId: string, content: string) => {
    updateNote({ noteId, content });
  };

  const handleCursorChange = (position: number) => {
    updateCursor(position);
  };

  if (isLoading) {
    return (
      <div className="flex gap-4 h-[600px]">
        <div className="w-64 space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="flex-1" />
      </div>
    );
  }

  return (
    <div className="flex gap-4 h-[600px] bg-background rounded-lg border">
      {/* Sidebar with notes list */}
      <div className="w-64 border-r flex flex-col">
        <div className="p-3 border-b">
          <Button
            onClick={handleCreateNote}
            disabled={isCreating}
            variant="ghost"
            className="w-full gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            size="sm"
          >
            <Plus className="h-4 w-4" />
            {t("studyHub.teams.notes.newNote")}
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {notes.length === 0 ? (
              <div className="text-center py-8 px-4">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/50 mb-2" />
                <p className="text-sm text-muted-foreground">
                  {t("studyHub.teams.notes.noNotes")}
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  {t("studyHub.teams.notes.createFirst")}
                </p>
              </div>
            ) : (
              notes.map((note) => {
                // Show collaborator indicators on notes
                const noteCollabs = collaborators.filter(c => c.noteId === note.id);
                
                return (
                  <div
                    key={note.id}
                    className={cn(
                      "group flex items-start gap-2 p-2 rounded-md cursor-pointer transition-colors",
                      selectedNoteId === note.id
                        ? "bg-primary/10 border border-primary/20"
                        : "hover:bg-muted/50"
                    )}
                    onClick={() => setSelectedNoteId(note.id)}
                  >
                    <FileText className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {note.title || t("studyHub.teams.notes.untitled")}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(note.updated_at), "d. MMM HH:mm", { locale: getDateLocale(i18n.language) })}
                        {/* Show collaborator dots */}
                        {noteCollabs.length > 0 && (
                          <div className="flex -space-x-1 ml-1">
                            {noteCollabs.slice(0, 3).map((collab) => (
                              <div
                                key={collab.id}
                                className="w-3 h-3 rounded-full border border-background"
                                style={{ backgroundColor: collab.color }}
                                title={collab.name}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        setNoteToDelete(note);
                      }}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main editor area */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedNote ? (
          <TeamNoteRichEditor
            note={selectedNote}
            onTitleChange={(title) => handleTitleChange(selectedNote.id, title)}
            onContentChange={(content) => handleContentChange(selectedNote.id, content)}
            collaborators={collaborators.filter(c => c.noteId === selectedNoteId)}
            currentUserPresence={currentUserPresence}
            onCursorChange={handleCursorChange}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                {notes.length === 0
                  ? t("studyHub.teams.notes.createToStart")
                  : t("studyHub.teams.notes.selectNote")}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!noteToDelete} onOpenChange={() => setNoteToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("studyHub.teams.notes.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("studyHub.teams.notes.deleteConfirmDescription", { 
                title: noteToDelete?.title || t("studyHub.teams.notes.untitled") 
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteNote} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
