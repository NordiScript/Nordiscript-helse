import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  CheckSquare,
  FileText,
  Users,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { useTeamChat } from "@/hooks/useTeamChat";
import { useTeamTasks } from "@/hooks/useTeamTasks";
import { useTeamDocuments } from "@/hooks/useTeamDocuments";
import { TeamsFeatureCard } from "./TeamsFeatureCard";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface TeamDashboardProps {
  teamId: string;
  onNavigateToTab: (tab: string) => void;
}

export function TeamDashboard({ teamId, onNavigateToTab }: TeamDashboardProps) {
  const { t } = useTranslation();
  const { team, members, isLoading: teamLoading, isAdmin } = useStudentTeam(teamId);
  const { messages } = useTeamChat(teamId);
  const { tasks } = useTeamTasks(teamId);
  const { documents } = useTeamDocuments(teamId);

  const pendingTasks = tasks.filter((t) => t.status !== "done").length;
  const completedTasks = tasks.filter((t) => t.status === "done").length;

  if (teamLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">
              {t("studyHub.teams.dashboard.welcome")}
            </span>
          </div>
          <h2 className="text-xl font-bold text-foreground mb-1">{team?.name}</h2>
          {team?.description && (
            <p className="text-muted-foreground text-sm max-w-xl">
              {team.description}
            </p>
          )}

          {/* Team members preview */}
          <div className="flex items-center gap-3 mt-4">
            <div className="flex -space-x-2">
              {members.slice(0, 5).map((member) => (
                <Avatar
                  key={member.id}
                  className="h-8 w-8 border-2 border-background"
                >
                  <AvatarImage src={member.profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-xs bg-muted">
                    {member.profile?.full_name?.charAt(0) ||
                      member.profile?.email?.charAt(0) ||
                      "?"}
                  </AvatarFallback>
                </Avatar>
              ))}
              {members.length > 5 && (
                <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium text-muted-foreground">
                  +{members.length - 5}
                </div>
              )}
            </div>
            <span className="text-sm text-muted-foreground">
              {t("studyHub.teams.dashboard.memberCount", { count: members.length })}
            </span>
            {isAdmin && (
              <Badge variant="secondary" className="ml-2">
                {t("studyHub.teams.members.admin")}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Feature cards grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <TeamsFeatureCard
          icon={MessageSquare}
          title={t("studyHub.teams.chat.title")}
          description={t("studyHub.teams.dashboard.chatDescription")}
          count={messages.length}
          countLabel={t("studyHub.teams.dashboard.messages")}
          gradient="from-blue-500/20 to-blue-600/10"
          iconColor="text-blue-600"
          onClick={() => onNavigateToTab("chat")}
        />

        <TeamsFeatureCard
          icon={CheckSquare}
          title={t("studyHub.teams.tasks.title")}
          description={t("studyHub.teams.dashboard.tasksDescription")}
          count={pendingTasks}
          countLabel={t("studyHub.teams.dashboard.pending")}
          gradient="from-amber-500/20 to-amber-600/10"
          iconColor="text-amber-600"
          onClick={() => onNavigateToTab("tasks")}
        />

        <TeamsFeatureCard
          icon={FileText}
          title={t("studyHub.teams.documents.title")}
          description={t("studyHub.teams.dashboard.documentsDescription")}
          count={documents.length}
          countLabel={t("studyHub.teams.dashboard.files")}
          gradient="from-emerald-500/20 to-emerald-600/10"
          iconColor="text-emerald-600"
          onClick={() => onNavigateToTab("documents")}
        />

        <TeamsFeatureCard
          icon={Users}
          title={t("studyHub.teams.members.title")}
          description={t("studyHub.teams.dashboard.membersDescription")}
          count={members.length}
          countLabel={t("studyHub.teams.dashboard.members")}
          gradient="from-purple-500/20 to-purple-600/10"
          iconColor="text-purple-600"
          onClick={() => onNavigateToTab("members")}
        />
      </div>

      {/* Tasks by assignee section */}
      {tasks.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-card/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">
              {t("studyHub.teams.dashboard.tasksByPerson")}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-primary"
              onClick={() => onNavigateToTab("tasks")}
            >
              {t("studyHub.teams.dashboard.viewAll")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {(() => {
              // Group tasks by assignee
              const tasksByPerson = new Map<string | null, typeof tasks>();
              
              tasks.forEach((task) => {
                const assigneeId = task.assigned_to;
                if (!tasksByPerson.has(assigneeId)) {
                  tasksByPerson.set(assigneeId, []);
                }
                tasksByPerson.get(assigneeId)!.push(task);
              });

              // Sort: assigned tasks first, then unassigned
              const sortedEntries = Array.from(tasksByPerson.entries()).sort(([a], [b]) => {
                if (a === null) return 1;
                if (b === null) return -1;
                return 0;
              });

              return sortedEntries.map(([assigneeId, personTasks]) => {
                const member = members.find((m) => m.user_id === assigneeId);
                const name = member?.profile?.full_name || (assigneeId ? t("common.anonymous") : t("studyHub.teams.dashboard.unassigned"));
                const initials = member?.profile?.full_name
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase() || "?";
                
                const pendingCount = personTasks.filter((t) => t.status !== "done").length;
                const doneCount = personTasks.filter((t) => t.status === "done").length;

                return (
                  <div
                    key={assigneeId || "unassigned"}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarImage src={member?.profile?.avatar_url || undefined} />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {assigneeId ? initials : "—"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm text-foreground truncate">
                          {name}
                        </span>
                        <div className="flex items-center gap-2 text-xs">
                          {pendingCount > 0 && (
                            <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20">
                              {pendingCount} {t("studyHub.teams.dashboard.pending")}
                            </Badge>
                          )}
                          {doneCount > 0 && (
                            <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20">
                              {doneCount} {t("studyHub.teams.dashboard.done")}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="space-y-1">
                        {personTasks
                          .filter((t) => t.status !== "done")
                          .slice(0, 3)
                          .map((task) => (
                            <div
                              key={task.id}
                              className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                              <CheckSquare className={`h-3.5 w-3.5 shrink-0 ${
                                task.priority === "high" ? "text-red-500" :
                                task.priority === "medium" ? "text-amber-500" : "text-muted-foreground"
                              }`} />
                              <span className="truncate">{task.title}</span>
                            </div>
                          ))}
                        {personTasks.filter((t) => t.status !== "done").length > 3 && (
                          <span className="text-xs text-muted-foreground pl-5">
                            +{personTasks.filter((t) => t.status !== "done").length - 3} {t("studyHub.teams.dashboard.more")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* Quick stats / progress bar */}
      {tasks.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-card/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground">
              {t("studyHub.teams.dashboard.taskProgress")}
            </h3>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex-1">
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500"
                  style={{
                    width: `${tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
            <div className="text-sm">
              <span className="font-semibold text-foreground">{completedTasks}</span>
              <span className="text-muted-foreground">/{tasks.length}</span>
              <span className="text-muted-foreground ml-1">
                {t("studyHub.teams.dashboard.completed")}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent activity hint */}
      {messages.length === 0 && tasks.length === 0 && documents.length === 0 && (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/50 mb-4">
            <Sparkles className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <h3 className="font-medium text-foreground mb-2">
            {t("studyHub.teams.dashboard.getStarted")}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {t("studyHub.teams.dashboard.getStartedDescription")}
          </p>
        </div>
      )}
    </div>
  );
}
