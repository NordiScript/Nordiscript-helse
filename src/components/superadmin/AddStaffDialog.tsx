import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { UserPlus, Shield, ShieldCheck } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface AddStaffDialogProps {
  trigger?: React.ReactNode;
}

export const AddStaffDialog = ({ trigger }: AddStaffDialogProps) => {
  const { t } = useSuperadminT();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteFullName, setInviteFullName] = useState("");
  const [inviteRole, setInviteRole] = useState<AppRole>("admin");

  const roleDescriptions: Record<Exclude<AppRole, 'professional' | 'user'>, string> = {
    super_admin: t('staff.roles.superAdminDesc'),
    admin: t('staff.roles.adminDesc'),
  };

  const inviteMutation = useMutation({
    mutationFn: async ({ email, fullName, role }: { email: string; fullName: string; role: AppRole }) => {
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, user_id")
        .eq("email", email)
        .maybeSingle();

      if (existingProfile?.user_id) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .upsert({ user_id: existingProfile.user_id, role }, { onConflict: "user_id,role" });
        
        if (roleError) throw roleError;
        return { existing: true };
      }

      const { data: newProfile, error: profileError } = await supabase
        .from("profiles")
        .insert({
          email,
          full_name: fullName,
          is_verified: false,
        })
        .select()
        .single();

      if (profileError) throw profileError;
      
      return { existing: false, profile: newProfile };
    },
    onSuccess: (result) => {
      if (result.existing) {
        toast.success(t('staff.roleAddedForExisting'));
      } else {
        toast.success(t('staff.invitationCreated'), {
          description: t('staff.roleAssignedOnSignup')
        });
      }
      queryClient.invalidateQueries({ queryKey: ["superadmin-staff"] });
      setIsOpen(false);
      setInviteEmail("");
      setInviteFullName("");
      setInviteRole("admin");
    },
    onError: (error) => {
      console.error("Invite error:", error);
      toast.error(t('staff.couldNotInvite'));
    },
  });

  const handleInvite = () => {
    if (!inviteEmail.trim()) {
      toast.error(t('staff.emailRequired'));
      return;
    }
    inviteMutation.mutate({ email: inviteEmail, fullName: inviteFullName, role: inviteRole });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <UserPlus className="h-4 w-4" />
            {t('staff.addStaff')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('staff.addNewStaff')}</DialogTitle>
          <DialogDescription>
            {t('staff.addStaffDescription')}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">{t('staff.fullName')}</Label>
            <Input
              id="fullName"
              placeholder={t('staff.placeholders.fullName')}
              value={inviteFullName}
              onChange={(e) => setInviteFullName(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">{t('staff.email')}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t('staff.placeholders.email')}
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label>{t('staff.role')}</Label>
            <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as AppRole)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="super_admin">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-amber-500" />
                    <span>{t('staff.roles.superAdmin')}</span>
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>{t('staff.roles.admin')}</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {roleDescriptions[inviteRole as Exclude<AppRole, 'professional' | 'user'>]}
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleInvite} disabled={inviteMutation.isPending}>
            {inviteMutation.isPending ? t('staff.adding') : t('common.add')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
