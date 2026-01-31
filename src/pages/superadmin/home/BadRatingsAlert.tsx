import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { nb, enUS, sv } from "date-fns/locale";
import type { BadRating } from "./useHomeData";

interface BadRatingsAlertProps {
  badRatings: BadRating[] | undefined;
}

export const BadRatingsAlert = ({ badRatings }: BadRatingsAlertProps) => {
  const { t, i18n } = useSuperadminT();
  const navigate = useNavigate();

  const getLocale = () => {
    switch (i18n.language) {
      case "no": return nb;
      case "sv": return sv;
      default: return enUS;
    }
  };

  if (!badRatings || badRatings.length === 0) return null;

  return (
    <Alert variant="destructive" className="border-red-200 bg-red-50">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle className="flex items-center gap-2">
        {t("home.badRatings")} ({badRatings.length})
        <Badge className="bg-red-500 text-white text-xs">{t("home.badRatingsNew")}</Badge>
      </AlertTitle>
      <AlertDescription>
        <p className="mb-3 text-sm">{t("home.badRatingsDescription")}</p>
        <div className="space-y-2">
          {badRatings.map((ticket) => (
            <div 
              key={ticket.id} 
              className="flex items-start justify-between bg-white/80 p-3 rounded-md border border-red-100 cursor-pointer hover:bg-white transition-colors"
              onClick={() => navigate("/superadmin/tickets")}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-muted-foreground">
                    {ticket.ticket_number}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < (ticket.rating || 0)
                            ? "fill-red-500 text-red-500"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm font-medium truncate">{ticket.subject}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{t("home.customer")}: {ticket.sender_name}</span>
                  {ticket.profiles && (
                    <>
                      <span>•</span>
                      <span>{t("home.handledBy")}: {ticket.profiles.full_name || t("common.unknown")}</span>
                    </>
                  )}
                </div>
                {ticket.rating_comment && (
                  <p className="mt-1 text-xs text-red-700 italic">"{ticket.rating_comment}"</p>
                )}
              </div>
              <span className="text-xs text-muted-foreground shrink-0">
                {ticket.rated_at && format(new Date(ticket.rated_at), "d. MMM HH:mm", { locale: getLocale() })}
              </span>
            </div>
          ))}
        </div>
      </AlertDescription>
    </Alert>
  );
};
