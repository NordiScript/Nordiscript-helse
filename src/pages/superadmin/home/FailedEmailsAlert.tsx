import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import type { FailedEmail } from "./useHomeData";

interface FailedEmailsAlertProps {
  failedEmails: FailedEmail[] | undefined;
}

export const FailedEmailsAlert = ({ failedEmails }: FailedEmailsAlertProps) => {
  const { t, i18n } = useSuperadminT();
  const navigate = useNavigate();

  const getLocale = () => {
    switch (i18n.language) {
      case "no": return nb;
      case "sv": return sv;
      default: return enUS;
    }
  };

  if (!failedEmails || failedEmails.length === 0) return null;

  return (
    <Alert variant="destructive" className="border-orange-200 bg-orange-50">
      <Mail className="h-4 w-4" />
      <AlertTitle className="flex items-center gap-2">
        {t("home.failedEmails")} ({failedEmails.length})
        <Badge className="bg-orange-500 text-white text-xs">{t("home.failedEmailsAttention")}</Badge>
      </AlertTitle>
      <AlertDescription>
        <p className="mb-3 text-sm">{t("home.failedEmailsDescription")}</p>
        <div className="space-y-2">
          {failedEmails.map((email) => (
            <div 
              key={email.id} 
              className="flex items-start justify-between bg-white/80 p-3 rounded-md border border-orange-100 cursor-pointer hover:bg-white transition-colors"
              onClick={() => navigate("/superadmin/email-logs")}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">
                    {email.status === "bounced" ? t("home.statusBounced") : t("home.statusFailed")}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {email.email_type}
                  </Badge>
                </div>
                <p className="text-sm font-medium truncate">{email.subject || t("home.noSubject")}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{t("home.to")}: {email.to_name || email.to_email}</span>
                  {email.organizations && (
                    <>
                      <span>•</span>
                      <span>{t("home.org")}: {email.organizations.name || t("common.unknown")}</span>
                    </>
                  )}
                </div>
                {email.error_message && (
                  <p className="mt-1 text-xs text-orange-700 italic">
                    {t("home.error")}: {email.error_message}
                  </p>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {format(new Date(email.created_at), "d. MMM HH:mm", { locale: getLocale() })}
              </span>
            </div>
          ))}
        </div>
      </AlertDescription>
    </Alert>
  );
};
