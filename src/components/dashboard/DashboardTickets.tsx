import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Ticket, Clock, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { nb, enUS } from "date-fns/locale";

interface SupportTicket {
  id: string;
  ticket_number: string;
  subject: string;
  status: string;
  updated_at: string;
}

interface DashboardTicketsProps {
  tickets: SupportTicket[] | undefined;
}

export const DashboardTickets = ({ tickets }: DashboardTicketsProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'no' ? nb : enUS;

  const statusLabels: Record<string, string> = {
    open: t('dashboard.ticketStatus.open', 'Open'),
    in_progress: t('dashboard.ticketStatus.inProgress', 'In progress'),
    waiting_for_customer: t('dashboard.ticketStatus.waitingForCustomer', 'Waiting for reply'),
    resolved: t('dashboard.ticketStatus.resolved', 'Resolved'),
    closed: t('dashboard.ticketStatus.closed', 'Closed'),
  };

  if (!tickets || tickets.length === 0) return null;

  return (
    <div className="rounded-md bg-card/80 backdrop-blur-sm border border-border/50 shadow-soft overflow-hidden">
      <div className="p-6 border-b border-border/50 bg-gradient-to-r from-blue-500/10 to-transparent flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Ticket className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.openSupportTickets')}</h2>
        </div>
        <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-md">
          {tickets.length} {t('dashboard.active').toLowerCase()}
        </Badge>
      </div>
      
      <div className="divide-y divide-border">
        {tickets.map((ticket) => (
          <Link
            key={ticket.id}
            to="/dashboard/settings/support"
            className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-md flex items-center justify-center ${
                ticket.status === 'waiting_for_customer' 
                  ? 'bg-orange-100 dark:bg-orange-900/30' 
                  : 'bg-blue-100 dark:bg-blue-900/30'
              }`}>
                {ticket.status === 'waiting_for_customer' ? (
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                ) : (
                  <Clock className="h-5 w-5 text-blue-500" />
                )}
              </div>
              <div>
                <p className="font-medium text-foreground truncate max-w-[300px]">
                  {ticket.subject}
                </p>
                <p className="text-sm text-muted-foreground">
                  {ticket.ticket_number}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(ticket.updated_at), { 
                  addSuffix: true, 
                  locale: dateLocale 
                })}
              </p>
              <Badge variant="secondary" className={`text-xs rounded-md ${
                ticket.status === 'waiting_for_customer'
                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {statusLabels[ticket.status] || ticket.status}
              </Badge>
            </div>
          </Link>
        ))}
      </div>
      
      <div className="p-4 bg-muted/30">
        <Link to="/dashboard/settings/support">
          <Button variant="ghost" className="w-full">
            {t('dashboard.viewAllTickets')}
          </Button>
        </Link>
      </div>
    </div>
  );
};
