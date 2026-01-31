import React from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useStudentTeams } from "@/hooks/useStudentTeams";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface CreateTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FormData {
  name: string;
  description: string;
}

export function CreateTeamDialog({ open, onOpenChange }: CreateTeamDialogProps) {
  const { t } = useTranslation();
  const { createTeam, isCreating } = useStudentTeams();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    defaultValues: { name: "", description: "" },
  });

  const onSubmit = (data: FormData) => {
    createTeam(data, {
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("studyHub.teams.createTeam")}</DialogTitle>
          <DialogDescription>
            {t("studyHub.teams.createTeamDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t("studyHub.teams.teamName")}</Label>
            <Input
              id="name"
              placeholder={t("studyHub.teams.teamNamePlaceholder")}
              className="bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
              {...register("name", { required: true, minLength: 2 })}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{t("studyHub.teams.nameRequired")}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("studyHub.teams.teamDescription")}</Label>
            <Textarea
              id="description"
              placeholder={t("studyHub.teams.teamDescriptionPlaceholder")}
              rows={3}
              className="bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
              {...register("description")}
            />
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
              disabled={isCreating}
              variant="ghost"
              className="!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]"
            >
              {isCreating ? t("common.creating") : t("studyHub.teams.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
