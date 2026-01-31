import React from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTeamTasks } from "@/hooks/useTeamTasks";
import { StudentTeamMember } from "@/hooks/useStudentTeams";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  members: StudentTeamMember[];
}

const formSchema = z.object({
  title: z.string().min(1, "Tittel er påkrevd"),
  description: z.string().optional(),
  assigned_to: z.string().optional(),
  due_date: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateTaskDialog({ open, onOpenChange, teamId, members }: CreateTaskDialogProps) {
  const { t } = useTranslation();
  const { createTask, isCreating } = useTeamTasks(teamId);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      assigned_to: "",
      due_date: "",
      priority: "medium",
    },
  });

  const onSubmit = (values: FormValues) => {
    createTask(
      {
        title: values.title,
        description: values.description,
        assigned_to: values.assigned_to || undefined,
        due_date: values.due_date ? new Date(values.due_date).toISOString() : undefined,
        priority: values.priority,
      },
      {
        onSuccess: () => {
          form.reset();
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("studyHub.teams.tasks.createTitle")}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("studyHub.teams.tasks.titleLabel")}</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t("studyHub.teams.tasks.titlePlaceholder")} 
                      className="bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("studyHub.teams.tasks.descriptionLabel")}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("studyHub.teams.tasks.descriptionPlaceholder")}
                      rows={3}
                      className="bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="assigned_to"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("studyHub.teams.tasks.assignee")}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-muted/30 border-border/50 focus:ring-primary/30">
                          <SelectValue placeholder={t("studyHub.teams.tasks.selectAssignee")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="unassigned">{t("studyHub.teams.tasks.noAssignee")}</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.user_id} value={member.user_id}>
                            {member.profile?.full_name || member.profile?.email || t("common.anonymous")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("studyHub.teams.tasks.priorityLabel")}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-muted/30 border-border/50 focus:ring-primary/30">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">{t("studyHub.teams.tasks.priority.low")}</SelectItem>
                        <SelectItem value="medium">{t("studyHub.teams.tasks.priority.medium")}</SelectItem>
                        <SelectItem value="high">{t("studyHub.teams.tasks.priority.high")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="due_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("studyHub.teams.tasks.dueDate")}</FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      className="bg-muted/30 border-border/50 focus-visible:ring-primary/30 focus-visible:border-primary/40"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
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
                {isCreating ? t("common.creating") : t("studyHub.teams.tasks.create")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
