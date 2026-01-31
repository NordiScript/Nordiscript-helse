import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import { ArrowLeft, FileText, Users, BookOpen, List, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { printTeamNoteWithIframe } from "@/lib/printUtils";
import type { Tables } from "@/integrations/supabase/types";

type TeamSession = Tables<"student_team_sessions"> & {
  creator?: {
    id: string;
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  } | null;
};

interface TeamArchiveDetailProps {
  session: TeamSession;
  onBack: () => void;
}

export function TeamArchiveDetail({ session, onBack }: TeamArchiveDetailProps) {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState("notes");
  const dateLocale = i18n.language === "no" ? nb : i18n.language === "sv" ? sv : enUS;

  const creatorName = session.creator?.full_name || session.creator?.email || t("common.anonymous");
  const initials = session.creator?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "?";

  const hasTranscription = !!session.transcription;
  const hasNotes = !!session.lecture_notes;
  const hasGroupWork = !!session.group_work;
  const hasGlossary = !!session.glossary;

  const handlePrint = () => {
    let content = "";
    switch (activeTab) {
      case "notes":
        content = session.lecture_notes || "";
        break;
      case "transcription":
        content = session.transcription || "";
        break;
      case "groupwork":
        content = session.group_work || "";
        break;
      case "glossary":
        content = session.glossary || "";
        break;
    }
    printTeamNoteWithIframe(content, session.title || t("studyHub.teams.archive.untitled"), t);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="shrink-0 mt-0.5"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              {session.title || t("studyHub.teams.archive.untitled")}
            </h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span>
                {format(
                  new Date(session.created_at),
                  i18n.language === "no" ? "dd. MMM yyyy, HH:mm" : "MMM dd, yyyy, HH:mm",
                  { locale: dateLocale }
                )}
              </span>
              <span className="flex items-center gap-1.5">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={session.creator?.avatar_url || undefined} />
                  <AvatarFallback className="text-[10px] bg-muted">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                {creatorName}
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={handlePrint}
          className="!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
        >
          <Printer className="h-4 w-4" />
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          {hasNotes && (
            <TabsTrigger value="notes" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">{t("student.tabs.lectureNotes")}</span>
            </TabsTrigger>
          )}
          {hasTranscription && (
            <TabsTrigger value="transcription" className="gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">{t("studyHub.teams.transcription.title")}</span>
            </TabsTrigger>
          )}
          {hasGroupWork && (
            <TabsTrigger value="groupwork" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">{t("student.tabs.groupWork")}</span>
            </TabsTrigger>
          )}
          {hasGlossary && (
            <TabsTrigger value="glossary" className="gap-2">
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">{t("student.tabs.glossary")}</span>
            </TabsTrigger>
          )}
        </TabsList>

        {hasNotes && (
          <TabsContent value="notes" className="mt-4">
            <ScrollArea className="h-[calc(100vh-320px)] rounded-xl border border-border/50 bg-card/50 p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{session.lecture_notes || ""}</ReactMarkdown>
              </div>
            </ScrollArea>
          </TabsContent>
        )}

        {hasTranscription && (
          <TabsContent value="transcription" className="mt-4">
            <ScrollArea className="h-[calc(100vh-320px)] rounded-xl border border-border/50 bg-card/50 p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                {session.transcription}
              </div>
            </ScrollArea>
          </TabsContent>
        )}

        {hasGroupWork && (
          <TabsContent value="groupwork" className="mt-4">
            <ScrollArea className="h-[calc(100vh-320px)] rounded-xl border border-border/50 bg-card/50 p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{session.group_work || ""}</ReactMarkdown>
              </div>
            </ScrollArea>
          </TabsContent>
        )}

        {hasGlossary && (
          <TabsContent value="glossary" className="mt-4">
            <ScrollArea className="h-[calc(100vh-320px)] rounded-xl border border-border/50 bg-card/50 p-6">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{session.glossary || ""}</ReactMarkdown>
              </div>
            </ScrollArea>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
