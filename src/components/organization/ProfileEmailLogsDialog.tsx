import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import {
  Loader2,
  Mail,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  AlertCircle,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";

const dateLocales: Record<string, typeof nb> = { no: nb, en: enUS, sv: sv };

interface ProfileEmailLogsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profileId: string;
  profileName: string;
  profileEmail: string;
}

type EmailLog = {
  id: string;
  direction: string;
  email_type: string;
  from_email: string;
  from_name: string | null;
  to_email: string;
  to_name: string | null;
  subject: string | null;
  body_preview: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
  metadata: Record<string, unknown> | null;
  ticket_id: string | null;
  organization_id: string | null;
};

export function ProfileEmailLogsDialog({
  open,
  onOpenChange,
  profileId,
  profileName,
  profileEmail,
}: ProfileEmailLogsDialogProps) {
  const { t, i18n } = useTranslation();
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  const dateLocale = dateLocales[i18n.language] || nb;

  const getEmailTypeLabel = (type: string) => {
    return t(`emailLogs.emailTypes.${type}`, { defaultValue: type });
  };

  const getStatusLabel = (status: string) => {
    return t(`emailLogs.statuses.${status}`, { defaultValue: status });
  };

  const getStatusVariant = (status: string): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case "pending":
        return "secondary";
      case "sent":
      case "delivered":
      case "received":
        return "default";
      case "failed":
      case "bounced":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const { data: emailLogs, isLoading } = useQuery({
    queryKey: ["profile-email-logs", profileId, profileEmail],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_logs")
        .select("*")
        .or(`profile_id.eq.${profileId},to_email.eq.${profileEmail},from_email.eq.${profileEmail}`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as EmailLog[];
    },
    enabled: open && !!profileId,
  });

  const filteredLogs = emailLogs?.filter((log) => {
    return typeFilter === "all" || log.email_type === typeFilter;
  });

  const stats = {
    total: emailLogs?.length || 0,
    outgoing: emailLogs?.filter((l) => l.direction === "outgoing").length || 0,
    incoming: emailLogs?.filter((l) => l.direction === "incoming").length || 0,
    failed: emailLogs?.filter((l) => l.status === "failed" || l.status === "bounced").length || 0,
  };

  if (selectedEmail) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedEmail(null)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
              {selectedEmail.direction === "outgoing" ? (
                <ArrowUpRight className="h-5 w-5 text-blue-500" />
              ) : (
                <ArrowDownLeft className="h-5 w-5 text-green-500" />
              )}
              {selectedEmail.subject || t("emailLogs.noSubject")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">{t("emailLogs.type")}</p>
                <Badge variant="outline" className="mt-1">
                  {getEmailTypeLabel(selectedEmail.email_type)}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("emailLogs.status")}</p>
                <Badge
                  variant={getStatusVariant(selectedEmail.status)}
                  className="mt-1"
                >
                  {getStatusLabel(selectedEmail.status)}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">{t("emailLogs.from")}</p>
                <p className="font-medium text-foreground">
                  {selectedEmail.from_name ? `${selectedEmail.from_name} <${selectedEmail.from_email}>` : selectedEmail.from_email}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t("emailLogs.to")}</p>
                <p className="font-medium text-foreground">
                  {selectedEmail.to_name ? `${selectedEmail.to_name} <${selectedEmail.to_email}>` : selectedEmail.to_email}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("emailLogs.timestamp")}</p>
              <p className="font-medium text-foreground">
                {format(new Date(selectedEmail.created_at), "d. MMMM yyyy 'kl.' HH:mm:ss", { locale: dateLocale })}
              </p>
            </div>
            {selectedEmail.body_preview && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">{t("emailLogs.contentPreview")}</p>
                <div className="rounded-lg bg-muted/30 border border-border/30 p-4">
                  <p className="text-foreground whitespace-pre-wrap">{selectedEmail.body_preview}</p>
                </div>
              </div>
            )}
            {selectedEmail.error_message && (
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-sm font-medium text-destructive mb-1">{t("emailLogs.errorMessage")}</p>
                <p className="text-sm text-destructive/90">{selectedEmail.error_message}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            {t("emailLogs.title")} {profileName}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">{profileEmail}</p>
        </DialogHeader>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          <div className="rounded-lg bg-muted/30 border border-border/30 p-3 text-center">
            <p className="text-xl font-bold text-foreground">{stats.total}</p>
            <p className="text-xs text-muted-foreground">{t("emailLogs.total")}</p>
          </div>
          <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3 text-center">
            <p className="text-xl font-bold text-foreground">{stats.outgoing}</p>
            <p className="text-xs text-muted-foreground">{t("emailLogs.outgoing")}</p>
          </div>
          <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-3 text-center">
            <p className="text-xl font-bold text-foreground">{stats.incoming}</p>
            <p className="text-xs text-muted-foreground">{t("emailLogs.incoming")}</p>
          </div>
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-center">
            <p className="text-xl font-bold text-foreground">{stats.failed}</p>
            <p className="text-xs text-muted-foreground">{t("emailLogs.failed")}</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t("emailLogs.filter")}</span>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder={t("emailLogs.allTypes")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("emailLogs.allTypes")}</SelectItem>
              <SelectItem value="invitation">{t("emailLogs.emailTypes.invitation")}</SelectItem>
              <SelectItem value="ticket_reply">{t("emailLogs.emailTypes.ticket_reply")}</SelectItem>
              <SelectItem value="ticket_auto_reply">{t("emailLogs.emailTypes.ticket_auto_reply")}</SelectItem>
              <SelectItem value="new_ticket">{t("emailLogs.emailTypes.new_ticket")}</SelectItem>
              <SelectItem value="language_package_confirmation">{t("emailLogs.emailTypes.language_package_confirmation")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Email list */}
        <div className="flex-1 overflow-y-auto rounded-lg border border-border/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : filteredLogs && filteredLogs.length > 0 ? (
            <div className="divide-y divide-border">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => setSelectedEmail(log)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="mt-0.5">
                        {log.direction === "outgoing" ? (
                          <ArrowUpRight className="h-4 w-4 text-blue-500" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="font-normal text-xs">
                            {getEmailTypeLabel(log.email_type)}
                          </Badge>
                          <Badge variant={getStatusVariant(log.status)} className="text-xs">
                            {getStatusLabel(log.status)}
                          </Badge>
                          {(log.status === "failed" || log.status === "bounced") && (
                            <AlertCircle className="h-4 w-4 text-destructive" />
                          )}
                        </div>
                        <p className="font-medium text-foreground mt-1 truncate">
                          {log.subject || t("emailLogs.noSubject")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {log.direction === "outgoing" ? `${t("emailLogs.to")}: ${log.to_email}` : `${t("emailLogs.from")}: ${log.from_email}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(log.created_at), "d. MMM HH:mm", { locale: dateLocale })}
                      </span>
                      <Button variant="ghost" size="sm" className="h-6 px-2">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Mail className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">{t("emailLogs.noEmailsFound")}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {t("emailLogs.noEmailsDescription")}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
