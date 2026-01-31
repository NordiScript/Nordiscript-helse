import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronRight, Layers, Trash2, ExternalLink, Plus } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { getDateLocale } from "@/lib/formatUtils";
import { cn } from "@/lib/utils";
import { NoteTypeBadge } from "./NoteTypeSelector";
import type { Tables } from "@/integrations/supabase/types";

type StudentSession = Tables<"student_sessions">;

interface ThemeNotesGroupProps {
  themeId: string | null;
  themeName: string;
  themeColor?: string | null;
  sessions: StudentSession[];
  selectedIds: Set<string>;
  deletingId: string | null;
  onToggleSelection: (id: string) => void;
  onDelete: (id: string) => void;
  onAddNote: () => void;
  onDropSession?: (sessionId: string, targetThemeId: string | null) => void;
}

export const ThemeNotesGroup = ({
  themeId,
  themeName,
  themeColor,
  sessions,
  selectedIds,
  deletingId,
  onToggleSelection,
  onDelete,
  onAddNote,
  onDropSession,
}: ThemeNotesGroupProps) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dateLocale = getDateLocale(i18n.language);
  const [isOpen, setIsOpen] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const sessionId = e.dataTransfer.getData("sessionId");
    const sourceThemeId = e.dataTransfer.getData("themeId");
    if (sessionId && sourceThemeId !== (themeId ?? "null") && onDropSession) {
      onDropSession(sessionId, themeId);
    }
  };

  const handleDragStart = (e: React.DragEvent, sessionId: string) => {
    e.dataTransfer.setData("sessionId", sessionId);
    e.dataTransfer.setData("themeId", themeId ?? "null");
    e.dataTransfer.effectAllowed = "move";
  };


  return (
    <Collapsible 
      open={isOpen} 
      onOpenChange={setIsOpen} 
      className={cn(
        "border-b border-border last:border-b-0 transition-colors",
        isDragOver && "bg-primary/5 ring-2 ring-primary/30 ring-inset"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <CollapsibleTrigger className="flex items-center gap-3 w-full px-4 py-3 hover:bg-muted/30 transition-colors">
        <div className="flex items-center gap-2 flex-1">
          {isOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: themeColor ? `${themeColor}20` : 'hsl(var(--muted))' }}
          >
            <Layers
              className="h-3.5 w-3.5"
              style={{ color: themeColor || 'hsl(var(--muted-foreground))' }}
            />
          </div>
          <span className="font-medium text-foreground">{themeName}</span>
          <span className="text-sm text-muted-foreground">
            ({sessions.length})
          </span>
        </div>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="divide-y divide-border/50 ml-6 border-l border-border/50">
          {sessions.map((item) => (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(e, item.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors cursor-grab active:cursor-grabbing",
                selectedIds.has(item.id) && "bg-primary/5"
              )}
              onClick={() => navigate(`/student/dashboard/archive/${item.id}`)}
            >
              <div onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={selectedIds.has(item.id)}
                  onCheckedChange={() => onToggleSelection(item.id)}
                  className="rounded-[5px]"
                />
              </div>


              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-foreground truncate">
                    {item.title || `${t('student.archive.session')} #${item.id.slice(0, 8)}`}
                  </p>
                  <NoteTypeBadge noteType={item.note_type} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(item.created_at), i18n.language === 'no' ? "dd. MMM yyyy, HH:mm" : "MMM dd, yyyy, HH:mm", { locale: dateLocale })}
                </p>
              </div>


              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 rounded-[5px] border-border"
                  onClick={() => navigate(`/student/dashboard/archive/${item.id}`)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('common.open')}</span>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-[5px] text-destructive hover:text-destructive hover:bg-destructive/10"
                      disabled={deletingId === item.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-[5px] border-border">
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('student.archive.deleteConfirmTitle')}</AlertDialogTitle>
                      <AlertDialogDescription>{t('student.archive.deleteConfirmDescription')}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-[5px]">{t('student.archive.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(item.id)}
                        className="rounded-[5px] bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('student.archive.delete')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}

          {/* Add new note row */}
          <button
            onClick={onAddNote}
            className="flex items-center gap-3 w-full px-4 py-3 hover:bg-muted/30 transition-colors text-left group"
          >
            <div className="w-9 h-9 rounded-[5px] flex items-center justify-center shrink-0 border border-dashed border-muted-foreground/30 group-hover:border-primary/50 transition-colors">
              <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
              {t('student.theme.addNewNote')}
            </span>
          </button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
