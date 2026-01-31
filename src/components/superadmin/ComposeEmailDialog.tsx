import { useState } from "react";
import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Send, Loader2 } from "lucide-react";
import { handleError } from "@/lib/errorHandler";

interface ComposeEmailDialogProps {
  onEmailSent?: () => void;
}

export function ComposeEmailDialog({ onEmailSent }: ComposeEmailDialogProps) {
  const { t } = useSuperadminT();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    toEmail: "",
    toName: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.toEmail || !formData.subject || !formData.message) {
      toast.error(t("email.fill_required_fields"));
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.functions.invoke("send-email", {
        body: {
          toEmail: formData.toEmail,
          toName: formData.toName || null,
          subject: formData.subject,
          message: formData.message,
        },
      });

      if (error) throw error;

      toast.success(t("email.sent_success"));
      setFormData({ toEmail: "", toName: "", subject: "", message: "" });
      setOpen(false);
      onEmailSent?.();
    } catch (error: unknown) {
      handleError(error, "email", (key) => toast.error(t(key)), "Error sending email");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Mail className="h-4 w-4 mr-2" />
          {t("email.new_email")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t("email.compose_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="toEmail">{t("email.to_email")} *</Label>
              <Input
                id="toEmail"
                type="email"
                placeholder={t("email.email_placeholder")}
                value={formData.toEmail}
                onChange={(e) =>
                  setFormData({ ...formData, toEmail: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toName">{t("email.to_name")}</Label>
              <Input
                id="toName"
                placeholder={t("email.name_placeholder")}
                value={formData.toName}
                onChange={(e) =>
                  setFormData({ ...formData, toName: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">{t("email.subject")} *</Label>
            <Input
              id="subject"
              placeholder={t("email.subject_placeholder")}
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">{t("email.message")} *</Label>
            <Textarea
              id="message"
              placeholder={t("email.message_placeholder")}
              value={formData.message}
              onChange={(e) =>
                setFormData({ ...formData, message: e.target.value })
              }
              rows={8}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("email.sending")}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {t("email.send")}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
