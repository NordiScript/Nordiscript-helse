import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Mail, User, Briefcase, AlertCircle } from "lucide-react";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/lib/errorHandler";

interface InviteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId: string;
  organizationName: string;
}

export default function InviteUserDialog({
  open,
  onOpenChange,
  organizationId,
  organizationName,
}: InviteUserDialogProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const emailSchema = z.string().email(t('inviteUser.invalidEmail'));
  
  const [form, setForm] = useState({
    email: "",
    full_name: "",
    job_title: "",
  });
  const [emailError, setEmailError] = useState<string | null>(null);
  const [resendNotConfigured, setResendNotConfigured] = useState(false);

  const inviteMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const emailResult = emailSchema.safeParse(data.email);
      if (!emailResult.success) {
        throw new Error(t('inviteUser.invalidEmail'));
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user?.id)
        .maybeSingle();

      const inviterName = profile?.full_name || user?.email || t('profile.administrator');

      const response = await supabase.functions.invoke("send-invitation", {
        body: {
          email: data.email,
          full_name: data.full_name,
          organization_id: organizationId,
          organization_name: organizationName,
          inviter_name: inviterName,
          job_title: data.job_title || undefined,
        },
      });

      if (response.error) {
        throw new Error(response.error.message || t('inviteUser.error'));
      }

      if (response.data?.code === "RESEND_NOT_CONFIGURED") {
        setResendNotConfigured(true);
        throw new Error(response.data.error);
      }

      if (response.data?.error) {
        throw new Error(response.data.error);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organization-members", organizationId] });
      setForm({ email: "", full_name: "", job_title: "" });
      setEmailError(null);
      setResendNotConfigured(false);
      onOpenChange(false);
      toast({
        title: t('inviteUser.invitationSent'),
        description: `${t('inviteUser.invitationSentTo')} ${form.email}`,
      });
    },
    onError: (error: Error) => {
      console.error("Error inviting user:", error);
      toast({
        title: t('inviteUser.error'),
        description: t(getErrorMessage(error, "member")),
        variant: "destructive",
      });
    },
  });

  const handleEmailChange = (value: string) => {
    setForm({ ...form, email: value });
    if (value) {
      const result = emailSchema.safeParse(value);
      setEmailError(result.success ? null : t('inviteUser.invalidEmail'));
    } else {
      setEmailError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.full_name) {
      toast({
        title: t('inviteUser.missingInfo'),
        description: t('inviteUser.fillNameEmail'),
        variant: "destructive",
      });
      return;
    }
    if (emailError) return;
    inviteMutation.mutate(form);
  };

  const handleClose = () => {
    setForm({ email: "", full_name: "", job_title: "" });
    setEmailError(null);
    setResendNotConfigured(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t('inviteUser.title')}
          </DialogTitle>
          <DialogDescription>
            {t('inviteUser.description')} {organizationName}
          </DialogDescription>
        </DialogHeader>

        {resendNotConfigured && (
          <div className="flex items-start gap-3 p-4 bg-warning/10 border border-warning/20 rounded-lg">
            <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-warning">{t('inviteUser.resendNotConfigured')}</p>
              <p className="text-muted-foreground mt-1">
                {t('inviteUser.resendNotConfiguredDesc')}
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-name" className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              {t('inviteUser.fullName')} *
            </Label>
            <Input
              id="invite-name"
              placeholder={t('inviteUser.fullNamePlaceholder')}
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="invite-email" className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              {t('inviteUser.email')} *
            </Label>
            <Input
              id="invite-email"
              type="email"
              placeholder={t('inviteUser.emailPlaceholder')}
              value={form.email}
              onChange={(e) => handleEmailChange(e.target.value)}
              required
              className={emailError ? "border-destructive" : ""}
            />
            {emailError && (
              <p className="text-sm text-destructive">{emailError}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="invite-title" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              {t('inviteUser.position')}
            </Label>
            <Input
              id="invite-title"
              placeholder={t('inviteUser.positionPlaceholder')}
              value={form.job_title}
              onChange={(e) => setForm({ ...form, job_title: e.target.value })}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={handleClose}>
              {t('inviteUser.cancel')}
            </Button>
            <Button type="submit" disabled={inviteMutation.isPending || !!emailError}>
              {inviteMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {t('inviteUser.sending')}
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  {t('inviteUser.send')}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}