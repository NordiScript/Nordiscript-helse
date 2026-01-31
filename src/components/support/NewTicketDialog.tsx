import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Send, Loader2 } from "lucide-react";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

interface NewTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: string;
  onSubjectChange: (value: string) => void;
  message: string;
  onMessageChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export const NewTicketDialog = ({
  open,
  onOpenChange,
  subject,
  onSubjectChange,
  message,
  onMessageChange,
  category,
  onCategoryChange,
  onSubmit,
  isSubmitting,
}: NewTicketDialogProps) => {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {t("support.newTicket")}
          </DialogTitle>
          <DialogDescription>
            {t("support.newTicketDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticket-subject">{t("support.subject")}</Label>
            <Input
              id="ticket-subject"
              placeholder={t("support.subjectPlaceholder")}
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ticket-category">{t("support.category")}</Label>
            <Select value={category} onValueChange={onCategoryChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">{t("support.categories.general")}</SelectItem>
                <SelectItem value="technical">{t("support.categories.technical")}</SelectItem>
                <SelectItem value="billing">{t("support.categories.billing")}</SelectItem>
                <SelectItem value="feature">{t("support.categories.feature")}</SelectItem>
                <SelectItem value="other">{t("support.categories.other")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ticket-message">{t("support.message")}</Label>
            <Textarea
              id="ticket-message"
              placeholder={t("support.messagePlaceholder")}
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-primary/30 text-primary hover:bg-primary/10"
            >
              {t("common.cancel")}
            </Button>
            <Button
              onClick={onSubmit}
              disabled={!subject.trim() || !message.trim() || isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {t("support.sendTicket")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
