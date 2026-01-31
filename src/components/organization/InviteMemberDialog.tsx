import { Loader2, Mail, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { InviteFormData } from "@/hooks/useOrganizationMembers";
import { useTranslation } from "react-i18next";
import { PERSONA_THEMES, type PersonaType, usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: InviteFormData;
  onFormChange: (form: InviteFormData) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  defaultPersona?: string | null;
}

export function InviteMemberDialog({
  open,
  onOpenChange,
  form,
  onFormChange,
  onSubmit,
  isSubmitting,
  defaultPersona,
}: InviteMemberDialogProps) {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  const personaTheme = defaultPersona 
    ? PERSONA_THEMES[defaultPersona as Exclude<PersonaType, null>] 
    : null;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('profile.addNewMember')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="invite-name">{t('profile.fullName')} *</Label>
            <Input
              id="invite-name"
              placeholder={t('profile.namePlaceholder')}
              value={form.full_name}
              onChange={(e) => onFormChange({ ...form, full_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-email">{t('profile.email')} *</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder={t('profile.emailPlaceholder')}
              value={form.email}
              onChange={(e) => onFormChange({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-title">{t('profile.jobTitle')}</Label>
            <Input
              id="invite-title"
              placeholder={t('profile.jobTitlePlaceholder')}
              value={form.job_title}
              onChange={(e) => onFormChange({ ...form, job_title: e.target.value })}
            />
          </div>

          {/* Show inherited persona info */}
          {personaTheme && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border/30">
              <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="text-muted-foreground">
                  {t('organizationSettings.newMemberWillInherit', {
                    persona: t(personaTheme.displayNameKey),
                  })}
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="border-primary/30 text-primary hover:bg-primary/10"
          >
            {t('common.cancel')}
          </Button>
          <Button 
            onClick={onSubmit} 
            disabled={isSubmitting} 
            className="gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {t('profile.add')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
