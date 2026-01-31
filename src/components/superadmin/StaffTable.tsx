import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { toast } from "sonner";
import { Shield, ShieldCheck, Trash2, Mail, Calendar, Activity } from "lucide-react";
import { format, Locale } from "date-fns";
import { nb, enGB, sv } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";
import StaffActivityLog from "./StaffActivityLog";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface StaffMember {
  id: string;
  user_id: string | null;
  full_name: string | null;
  email: string | null;
  created_at: string;
  roles: AppRole[];
}

interface StaffTableProps {
  staffMembers: StaffMember[] | undefined;
  isLoading: boolean;
}

const dateLocales: Record<string, Locale> = { no: nb, en: enGB, sv: sv };

export const StaffTable = ({ staffMembers, isLoading }: StaffTableProps) => {
  const { t } = useSuperadminT();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const dateLocale = dateLocales[i18n.language] || nb;
  const [pendingRoleChange, setPendingRoleChange] = useState<{
    userId: string;
    role: AppRole;
    action: "add" | "remove";
  } | null>(null);
  const [activityLogUser, setActivityLogUser] = useState<{
    userId: string;
    userName: string;
  } | null>(null);

  const roleDescriptions: Record<Exclude<AppRole, 'professional' | 'user'>, string> = {
    super_admin: t('staff.roles.superAdminDesc'),
    admin: t('staff.roles.adminDesc'),
  };

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role, action }: { userId: string; role: AppRole; action: "add" | "remove" }) => {
      if (action === "add") {
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", userId)
          .eq("role", role);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(t('staff.rolesUpdated'));
      queryClient.invalidateQueries({ queryKey: ["superadmin-staff"] });
    },
    onError: (error) => {
      console.error("Role update error:", error);
      toast.error(t('staff.couldNotUpdateRole'));
    },
  });

  const removeStaffMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .in("role", ["super_admin", "admin"]);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(t('staff.removedFromTeam'));
      queryClient.invalidateQueries({ queryKey: ["superadmin-staff"] });
    },
    onError: (error) => {
      console.error("Remove error:", error);
      toast.error(t('staff.couldNotRemove'));
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (!staffMembers || staffMembers.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>{t('common.noResults')}</p>
        <p className="text-sm">{t('staff.addStaff')}</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('staff.fullName')}</TableHead>
            <TableHead>{t('staff.email')}</TableHead>
            <TableHead>{t('staff.role')}</TableHead>
            <TableHead>{t('staff.added')}</TableHead>
            <TableHead className="w-[100px]">{t('common.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staffMembers.map((staff) => (
            <TableRow key={staff.id}>
              <TableCell className="font-medium">
                {staff.full_name || t('staff.notSpecified')}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  {staff.email}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-4">
                  {/* Superadmin toggle */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={staff.roles.includes("super_admin")}
                          onCheckedChange={(checked) => {
                            if (staff.user_id) {
                              const isOwnRole = staff.user_id === user?.id;
                              const isRemovingRole = !checked;
                              
                              if (isOwnRole && isRemovingRole) {
                                setPendingRoleChange({
                                  userId: staff.user_id,
                                  role: "super_admin",
                                  action: "remove"
                                });
                              } else {
                                updateRoleMutation.mutate({
                                  userId: staff.user_id,
                                  role: "super_admin",
                                  action: checked ? "add" : "remove"
                                });
                              }
                            }
                          }}
                          disabled={updateRoleMutation.isPending}
                          className="data-[state=checked]:bg-amber-500"
                        />
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="h-4 w-4 text-amber-500" />
                          <span className="text-sm">{t('staff.roles.superAdmin')}</span>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{roleDescriptions.super_admin}</p>
                    </TooltipContent>
                  </Tooltip>

                  {/* Admin toggle */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={staff.roles.includes("admin")}
                          onCheckedChange={(checked) => {
                            if (staff.user_id) {
                              updateRoleMutation.mutate({
                                userId: staff.user_id,
                                role: "admin",
                                action: checked ? "add" : "remove"
                              });
                            }
                          }}
                          disabled={updateRoleMutation.isPending}
                          className="data-[state=checked]:bg-blue-500"
                        />
                        <div className="flex items-center gap-1">
                          <Shield className="h-4 w-4 text-blue-500" />
                          <span className="text-sm">{t('staff.roles.admin')}</span>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{roleDescriptions.admin}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(staff.created_at), "d. MMM yyyy", { locale: dateLocale })}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => staff.user_id && setActivityLogUser({
                          userId: staff.user_id,
                          userName: staff.full_name || staff.email || t('common.unknown')
                        })}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Activity className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t('activity.title')}</p>
                    </TooltipContent>
                  </Tooltip>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('staff.removeStaff')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t('staff.removeStaffDesc', { name: staff.full_name || staff.email })}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => staff.user_id && removeStaffMutation.mutate(staff.user_id)}
                          className="bg-red-500 hover:bg-red-600"
                        >
                          {t('staff.remove')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Confirmation dialog for removing own superadmin role */}
      <AlertDialog open={!!pendingRoleChange} onOpenChange={(open) => !open && setPendingRoleChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-600">
              <ShieldCheck className="h-5 w-5" />
              {t('staff.removeOwnRole')}
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>{t('staff.removeOwnRoleDesc')}</p>
              <p className="font-medium text-destructive">
                {t('staff.removeOwnRoleWarning')}
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingRoleChange) {
                  updateRoleMutation.mutate(pendingRoleChange);
                  setPendingRoleChange(null);
                }
              }}
              className="bg-amber-500 hover:bg-amber-600"
            >
              {t('staff.confirmRemoveOwnRole')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Staff activity log dialog */}
      <StaffActivityLog
        open={!!activityLogUser}
        onOpenChange={(open) => !open && setActivityLogUser(null)}
        userId={activityLogUser?.userId || ""}
        userName={activityLogUser?.userName || ""}
      />
    </>
  );
};
