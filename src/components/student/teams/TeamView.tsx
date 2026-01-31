import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Settings, LayoutDashboard, MessageSquare, CheckSquare, FileText, Users, StickyNote, Mic, Archive, FolderOpen, Gamepad2 } from "lucide-react";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { TeamChat } from "./TeamChat";
import { TeamDocuments } from "./TeamDocuments";
import { TeamMembers } from "./TeamMembers";
import { TeamTasks } from "./TeamTasks";
import { TeamDashboard } from "./TeamDashboard";
import { TeamNotes } from "./TeamNotes";
import { TeamTranscription } from "./TeamTranscription";
import { TeamArchive } from "./TeamArchive";
import { TeamSharedFiles } from "./TeamSharedFiles";
import { QuizBattleTab } from "./quiz-battle";
import { useHeader } from "@/contexts/HeaderContext";

export function TeamView() {
  const { t } = useTranslation();
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { team, isLoading, isAdmin } = useStudentTeam(teamId);
  const { setLeftContent, setRightContent } = useHeader();
  
  // Get initial tab from URL or default to dashboard
  const tabFromUrl = searchParams.get("tab");
  const validTabs = ["dashboard", "chat", "tasks", "notes", "transcription", "archive", "sharedfiles", "quizbattle", "documents", "members"];
  const initialTab = tabFromUrl && validTabs.includes(tabFromUrl) ? tabFromUrl : "dashboard";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Stable back navigation handler
  const handleBack = useCallback(() => {
    navigate("/student/dashboard/teams");
  }, [navigate]);

  // Inject team title and back button into header
  useEffect(() => {
    if (!team) return;

    setLeftContent(
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleBack}
          className="text-[#E8F5F0] hover:bg-[hsl(168,42%,36%,0.2)] hover:text-[#E8F5F0]"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-lg font-medium text-[#E8F5F0]">{team.name}</h1>
          {team.description && (
            <p className="text-sm text-[#A0B8B0]">{team.description}</p>
          )}
        </div>
      </div>
    );

    // Settings button for admins in right side of header
    if (isAdmin) {
      setRightContent(
        <Button 
          variant="ghost" 
          size="icon"
          className="text-[#E8F5F0] hover:bg-[hsl(168,42%,36%,0.2)] hover:text-[#E8F5F0]"
        >
          <Settings className="h-4 w-4" />
        </Button>
      );
    }

    return () => {
      setLeftContent(null);
      setRightContent(null);
    };
  }, [team, isAdmin, setLeftContent, setRightContent, handleBack]);

  // Sync tab state with URL params
  useEffect(() => {
    const urlTab = searchParams.get("tab");
    if (urlTab && validTabs.includes(urlTab) && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [searchParams]);

  // Update URL when tab changes (without adding to history for every tab click)
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    if (newTab === "dashboard") {
      // Remove tab param for dashboard (default)
      searchParams.delete("tab");
    } else {
      searchParams.set("tab", newTab);
    }
    setSearchParams(searchParams, { replace: true });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{t("studyHub.teams.notFound")}</p>
        <Button
          variant="link"
          onClick={handleBack}
          className="mt-4"
        >
          {t("studyHub.teams.backToTeams")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="dashboard" className="gap-2">
            <LayoutDashboard className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.dashboard.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="chat" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.chat.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="tasks" className="gap-2">
            <CheckSquare className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.tasks.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="notes" className="gap-2">
            <StickyNote className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.notes.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="transcription" className="gap-2">
            <Mic className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.transcription.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="archive" className="gap-2">
            <Archive className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.archive.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="sharedfiles" className="gap-2">
            <FolderOpen className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.sharedFiles.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="quizbattle" className="gap-2">
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.quizBattle.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.documents.title")}</span>
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{t("studyHub.teams.members.title")}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-4">
          <TeamDashboard teamId={teamId!} onNavigateToTab={setActiveTab} />
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          <TeamChat teamId={teamId!} />
        </TabsContent>

        <TabsContent value="tasks" className="mt-4">
          <TeamTasks teamId={teamId!} />
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <TeamNotes teamId={teamId!} />
        </TabsContent>

        <TabsContent value="transcription" className="mt-4">
          <TeamTranscription teamId={teamId!} />
        </TabsContent>

        <TabsContent value="archive" className="mt-4">
          <TeamArchive teamId={teamId!} />
        </TabsContent>

        <TabsContent value="sharedfiles" className="mt-4">
          <TeamSharedFiles teamId={teamId!} />
        </TabsContent>

        <TabsContent value="quizbattle" className="mt-4">
          <QuizBattleTab teamId={teamId!} />
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          <TeamDocuments teamId={teamId!} />
        </TabsContent>

        <TabsContent value="members" className="mt-4">
          <TeamMembers teamId={teamId!} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
