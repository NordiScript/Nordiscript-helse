import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Users, Plus, MoreVertical, LogOut, Trash2 } from "lucide-react";
import { useStudentTeams } from "@/hooks/useStudentTeams";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { CreateTeamDialog } from "./CreateTeamDialog";
import { format } from "date-fns";

export function TeamsList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { teams, isLoading, deleteTeam, leaveTeam, isDeleting } = useStudentTeams();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: "delete" | "leave";
    teamId: string;
    teamName: string;
  } | null>(null);

  const handleConfirmAction = () => {
    if (!confirmAction) return;
    
    if (confirmAction.type === "delete") {
      deleteTeam(confirmAction.teamId);
    } else {
      leaveTeam(confirmAction.teamId);
    }
    setConfirmAction(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
        <h1 className="text-2xl font-bold text-foreground">
            {t("studyHub.teams.title")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t("studyHub.teams.description")}
          </p>
        </div>
        <Button 
          onClick={() => setCreateDialogOpen(true)} 
          variant="ghost"
          className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
        >
          <Plus className="h-4 w-4" />
          {t("studyHub.teams.create")}
        </Button>
      </div>

      {teams.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="font-medium text-lg mb-2">{t("studyHub.teams.noTeams")}</h3>
            <p className="text-muted-foreground text-sm text-center max-w-md mb-4">
              {t("studyHub.teams.noTeamsDescription")}
            </p>
            <Button 
              onClick={() => setCreateDialogOpen(true)} 
              variant="ghost" 
              className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            >
              <Plus className="h-4 w-4" />
              {t("studyHub.teams.createFirst")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => navigate(`/student/dashboard/teams/${team.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{team.name}</CardTitle>
                      <CardDescription className="text-xs">
                        {t("studyHub.teams.createdAt", {
                          date: format(new Date(team.created_at), "d. MMM yyyy"),
                        })}
                      </CardDescription>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmAction({ type: "leave", teamId: team.id, teamName: team.name });
                        }}
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        {t("studyHub.teams.leave")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmAction({ type: "delete", teamId: team.id, teamName: team.name });
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        {t("studyHub.teams.delete")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              {team.description && (
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {team.description}
                  </p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      <CreateTeamDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />

      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === "delete"
                ? t("studyHub.teams.confirmDelete")
                : t("studyHub.teams.confirmLeave")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "delete"
                ? t("studyHub.teams.deleteWarning", { name: confirmAction?.teamName })
                : t("studyHub.teams.leaveWarning", { name: confirmAction?.teamName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              className={confirmAction?.type === "delete" ? "bg-destructive hover:bg-destructive/90" : ""}
              disabled={isDeleting}
            >
              {confirmAction?.type === "delete" ? t("common.delete") : t("studyHub.teams.leave")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
