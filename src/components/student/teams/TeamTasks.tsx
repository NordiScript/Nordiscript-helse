import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus, CheckCircle2, Circle, Clock, Trash2, User, Calendar, Flag } from "lucide-react";
import { useTeamTasks, TeamTask } from "@/hooks/useTeamTasks";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CreateTaskDialog } from "./CreateTaskDialog";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface TeamTasksProps {
  teamId: string;
}

const priorityColors = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",
  high: "bg-destructive/20 text-destructive",
};

const statusIcons = {
  todo: Circle,
  in_progress: Clock,
  done: CheckCircle2,
};

export function TeamTasks({ teamId }: TeamTasksProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { tasks, isLoading, updateTask, deleteTask } = useTeamTasks(teamId);
  const { members, isAdmin } = useStudentTeam(teamId);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const toggleStatus = (task: TeamTask) => {
    const nextStatus = task.status === "done" ? "todo" : task.status === "todo" ? "in_progress" : "done";
    updateTask({ taskId: task.id, status: nextStatus });
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  const todoTasks = tasks.filter(t => t.status === "todo");
  const inProgressTasks = tasks.filter(t => t.status === "in_progress");
  const doneTasks = tasks.filter(t => t.status === "done");

  const renderTask = (task: TeamTask) => {
    const StatusIcon = statusIcons[task.status];
    const initials = task.assignee_profile?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?";
    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done";
    const canDelete = task.created_by === user?.id || isAdmin;

    return (
      <Card key={task.id} className={cn("group", task.status === "done" && "opacity-60")}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => toggleStatus(task)}
              className="mt-0.5 text-muted-foreground hover:text-primary transition-colors"
            >
              <StatusIcon className={cn(
                "h-5 w-5",
                task.status === "done" && "text-green-500",
                task.status === "in_progress" && "text-blue-500"
              )} />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={cn(
                  "font-medium text-sm",
                  task.status === "done" && "line-through text-muted-foreground"
                )}>
                  {task.title}
                </span>
                <Badge variant="secondary" className={cn("text-xs", priorityColors[task.priority])}>
                  <Flag className="h-3 w-3 mr-1" />
                  {t(`studyHub.teams.tasks.priority.${task.priority}`)}
                </Badge>
              </div>
              {task.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
              )}
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                {task.due_date && (
                  <span className={cn("flex items-center gap-1", isOverdue && "text-destructive")}>
                    <Calendar className="h-3 w-3" />
                    {format(new Date(task.due_date), "d. MMM")}
                  </span>
                )}
                {task.assignee_profile && (
                  <span className="flex items-center gap-1">
                    <Avatar className="h-4 w-4">
                      <AvatarImage src={task.assignee_profile.avatar_url || undefined} />
                      <AvatarFallback className="text-[8px]">{initials}</AvatarFallback>
                    </Avatar>
                    {task.assignee_profile.full_name}
                  </span>
                )}
              </div>
            </div>
            {canDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100"
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Button 
        onClick={() => setCreateDialogOpen(true)} 
        variant="ghost"
        className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
      >
        <Plus className="h-4 w-4" />
        {t("studyHub.teams.tasks.create")}
      </Button>

      {tasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>{t("studyHub.teams.tasks.noTasks")}</p>
          <p className="text-sm">{t("studyHub.teams.tasks.createFirst")}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {todoTasks.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Circle className="h-4 w-4" />
                {t("studyHub.teams.tasks.status.todo")} ({todoTasks.length})
              </h3>
              <div className="space-y-2">{todoTasks.map(renderTask)}</div>
            </div>
          )}

          {inProgressTasks.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-blue-500 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {t("studyHub.teams.tasks.status.inProgress")} ({inProgressTasks.length})
              </h3>
              <div className="space-y-2">{inProgressTasks.map(renderTask)}</div>
            </div>
          )}

          {doneTasks.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-green-500 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {t("studyHub.teams.tasks.status.done")} ({doneTasks.length})
              </h3>
              <div className="space-y-2">{doneTasks.map(renderTask)}</div>
            </div>
          )}
        </div>
      )}

      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        teamId={teamId}
        members={members}
      />
    </div>
  );
}
