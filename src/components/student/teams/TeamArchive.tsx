import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { Search, Archive, FileText, Trash2, ExternalLink, Clock } from "lucide-react";
import { useTeamArchive } from "@/hooks/student/useTeamArchive";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { TeamArchiveDetail } from "./TeamArchiveDetail";
import type { Tables } from "@/integrations/supabase/types";

type TeamSession = Tables<"student_team_sessions"> & {
  creator?: {
    id: string;
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
    user_id: string | null;
  } | null;
};

interface TeamArchiveProps {
  teamId: string;
}

export function TeamArchive({ teamId }: TeamArchiveProps) {
  const { t, i18n } = useTranslation();
  const {
    sessions,
    isLoading,
    deletingId,
    searchQuery,
    setSearchQuery,
    handleDelete,
    isAdmin,
    currentUserId,
  } = useTeamArchive(teamId);

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const dateLocale = i18n.language === "no" ? nb : i18n.language === "sv" ? sv : enUS;

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);

  if (selectedSession) {
    return (
      <TeamArchiveDetail
        session={selectedSession}
        onBack={() => setSelectedSessionId(null)}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full max-w-sm" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {t("studyHub.teams.archive.title")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("studyHub.teams.archive.description")}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t("studyHub.teams.archive.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-muted/30 border-border/50 focus-visible:ring-primary/30"
        />
      </div>

      {/* Sessions list */}
      {sessions.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/50 mb-4">
            <Archive className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <h3 className="font-medium text-foreground mb-2">
            {t("studyHub.teams.archive.empty")}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {t("studyHub.teams.archive.emptyDescription")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const canDelete = isAdmin || session.created_by === currentUserId;
            const creatorName = session.creator?.full_name || session.creator?.email || t("common.anonymous");
            const initials = session.creator?.full_name
              ?.split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase() || "?";

            return (
              <div
                key={session.id}
                className="group relative rounded-xl border border-border/50 bg-card/50 p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                onClick={() => setSelectedSessionId(session.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-foreground line-clamp-1">
                          {session.title || t("studyHub.teams.archive.untitled")}
                        </h3>
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {format(
                              new Date(session.created_at),
                              i18n.language === "no" ? "dd. MMM yyyy, HH:mm" : "MMM dd, yyyy, HH:mm",
                              { locale: dateLocale }
                            )}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Avatar className="h-4 w-4">
                              <AvatarImage src={session.creator?.avatar_url || undefined} />
                              <AvatarFallback className="text-[8px] bg-muted">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <span className="truncate max-w-[120px]">{creatorName}</span>
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
                          onClick={() => setSelectedSessionId(session.id)}
                        >
                          <ExternalLink className="h-4 w-4 mr-1" />
                          {t("common.open")}
                        </Button>

                        {canDelete && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                disabled={deletingId === session.id}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {t("studyHub.teams.archive.deleteConfirmTitle")}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t("studyHub.teams.archive.deleteConfirmDescription")}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {t("common.cancel")}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(session.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  {t("common.delete")}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>

                    {/* Preview */}
                    {session.lecture_notes && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                        {session.lecture_notes.slice(0, 150)}...
                      </p>
                    )}

                    {/* Content badges */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {session.transcription && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-600 border border-blue-500/20">
                          {t("studyHub.teams.archive.hasTranscription")}
                        </span>
                      )}
                      {session.lecture_notes && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          {t("student.tabs.lectureNotes")}
                        </span>
                      )}
                      {session.group_work && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          {t("student.tabs.groupWork")}
                        </span>
                      )}
                      {session.glossary && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-500/10 text-purple-600 border border-purple-500/20">
                          {t("student.tabs.glossary")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
