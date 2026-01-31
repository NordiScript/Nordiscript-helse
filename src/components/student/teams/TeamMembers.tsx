import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { UserPlus, Crown, MoreVertical, UserMinus, Shield, ShieldOff } from "lucide-react";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InviteMemberDialog } from "./InviteMemberDialog";
import { format } from "date-fns";

interface TeamMembersProps {
  teamId: string;
}

export function TeamMembers({ teamId }: TeamMembersProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    members,
    invites,
    isLoading,
    isAdmin,
    removeMember,
    changeMemberRole,
    cancelInvite,
  } = useStudentTeam(teamId);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Invite button (admin only) */}
      {isAdmin && (
        <Button 
          onClick={() => setInviteDialogOpen(true)} 
          variant="ghost"
          className="gap-2 !bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
        >
          <UserPlus className="h-4 w-4" />
          {t("studyHub.teams.members.invite")}
        </Button>
      )}

      {/* Members list */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          {t("studyHub.teams.members.title")} ({members.length})
        </h3>
        {members.map((member) => {
          const initials = member.profile?.full_name
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase() || "?";
          const isCurrentUser = member.user_id === user?.id;
          const isMemberAdmin = member.role === "admin";

          return (
            <Card key={member.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={member.profile?.avatar_url || undefined} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">
                      {member.profile?.full_name || member.profile?.email || t("common.anonymous")}
                    </p>
                    {isMemberAdmin && (
                      <Badge variant="secondary" className="gap-1">
                        <Crown className="h-3 w-3" />
                        {t("studyHub.teams.members.admin")}
                      </Badge>
                    )}
                    {isCurrentUser && (
                      <Badge variant="outline">{t("studyHub.teams.members.you")}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("studyHub.teams.members.joined", {
                      date: format(new Date(member.joined_at), "d. MMM yyyy"),
                    })}
                  </p>
                </div>
                {isAdmin && !isCurrentUser && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          changeMemberRole({
                            userId: member.user_id,
                            role: isMemberAdmin ? "member" : "admin",
                          })
                        }
                      >
                        {isMemberAdmin ? (
                          <>
                            <ShieldOff className="h-4 w-4 mr-2" />
                            {t("studyHub.teams.members.removeAdmin")}
                          </>
                        ) : (
                          <>
                            <Shield className="h-4 w-4 mr-2" />
                            {t("studyHub.teams.members.makeAdmin")}
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => removeMember(member.user_id)}
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        {t("studyHub.teams.members.remove")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pending invites (admin only) */}
      {isAdmin && invites.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            {t("studyHub.teams.members.pendingInvites")} ({invites.length})
          </h3>
          {invites.map((invite) => (
            <Card key={invite.id} className="border-dashed">
              <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{invite.email[0].toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{invite.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("studyHub.teams.members.invitedAt", {
                      date: format(new Date(invite.created_at), "d. MMM yyyy"),
                    })}
                  </p>
                </div>
                <Badge variant="outline">{t("studyHub.teams.members.pending")}</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => cancelInvite(invite.id)}
                >
                  {t("common.cancel")}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <InviteMemberDialog
        open={inviteDialogOpen}
        onOpenChange={setInviteDialogOpen}
        teamId={teamId}
      />
    </div>
  );
}
