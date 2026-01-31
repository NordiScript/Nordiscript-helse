import React from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Mail } from "lucide-react";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
}

interface FormData {
  email: string;
}

export function InviteMemberDialog({ open, onOpenChange, teamId }: InviteMemberDialogProps) {
  const { t } = useTranslation();
  const { sendInvite, isSendingInvite } = useStudentTeam(teamId);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    defaultValues: { email: "" },
  });

  const onSubmit = (data: FormData) => {
    sendInvite(data.email, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) || t("studyHub.teams.members.invalidEmail");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("studyHub.teams.members.inviteTitle")}</DialogTitle>
          <DialogDescription>
            {t("studyHub.teams.members.inviteDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("studyHub.teams.members.email")}</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder={t("studyHub.teams.members.emailPlaceholder")}
                className="pl-10 bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
                {...register("email", { required: true, validate: validateEmail })}
              />
            </div>
            {errors.email && (
              <p className="text-sm text-destructive">
                {typeof errors.email.message === "string"
                  ? errors.email.message
                  : t("studyHub.teams.members.emailRequired")}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => onOpenChange(false)}
              className="!bg-muted/50 hover:!bg-muted"
            >
              {t("common.cancel")}
            </Button>
            <Button 
              type="submit" 
              disabled={isSendingInvite}
              variant="ghost"
              className="!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            >
              {isSendingInvite ? t("studyHub.teams.members.sending") : t("studyHub.teams.members.sendInvite")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
