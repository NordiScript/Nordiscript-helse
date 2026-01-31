import { useSuperadminT } from "@/hooks/useSuperadminT";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Ticket, Clock, AlertCircle, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { TicketStats } from "./useHomeData";

interface TicketStatsCardsProps {
  ticketStats: TicketStats | undefined;
  isLoading: boolean;
}

export const TicketStatsCards = ({ ticketStats, isLoading }: TicketStatsCardsProps) => {
  const { t } = useSuperadminT();
  const navigate = useNavigate();

  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-3">{t("home.tickets")}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/tickets")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t("home.openTickets")}</p>
                  {isLoading ? (
                    <Skeleton className="h-6 w-12" />
                  ) : (
                    <p className="text-xl font-bold">{ticketStats?.open}</p>
                  )}
                </div>
              </div>
              {ticketStats?.urgent && ticketStats.urgent > 0 && (
                <Badge className="bg-red-500 text-white">
                  {ticketStats.urgent} {t("home.urgent")}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/tickets")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Clock className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.inProgress")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{ticketStats?.inProgress}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/tickets")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.resolvedTickets")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">{ticketStats?.resolved}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card 
          className="bg-white cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/superadmin/tickets")}
        >
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-100">
                <Ticket className="h-4 w-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t("home.avgResolutionTime")}</p>
                {isLoading ? (
                  <Skeleton className="h-6 w-12" />
                ) : (
                  <p className="text-xl font-bold">
                    {ticketStats?.avgResponseTime ? `${ticketStats.avgResponseTime}h` : "-"}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
