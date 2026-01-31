import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MessageSquare, Send, Loader2, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { nb, enUS } from "date-fns/locale";
import { TicketRatingForm } from "./TicketRatingForm";
import { useStatusConfig, type SupportTicket } from "./TicketCard";

interface TicketMessage {
  id: string;
  message: string;
  sender_type: string;
  sender_name: string | null;
  created_at: string;
  is_internal_note: boolean;
}

interface TicketDetailDialogProps {
  ticket: SupportTicket | null;
  messages: TicketMessage[] | undefined;
  messagesLoading: boolean;
  replyMessage: string;
  onReplyChange: (value: string) => void;
  onSendReply: () => void;
  isSending: boolean;
  onClose: () => void;
  onRatingSubmitted: () => void;
}

export const TicketDetailDialog = ({
  ticket,
  messages,
  messagesLoading,
  replyMessage,
  onReplyChange,
  onSendReply,
  isSending,
  onClose,
  onRatingSubmitted,
}: TicketDetailDialogProps) => {
  const { t, i18n } = useTranslation();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const isTicketOpen = ticket && !["resolved", "closed"].includes(ticket.status);
  const getStatusConfigFn = useStatusConfig();
  
  const dateLocale = i18n.language === "en" ? enUS : nb;

  return (
    <Dialog open={!!ticket} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">
              {ticket?.ticket_number}
            </span>
            {ticket && (
              <Badge className={`${getStatusConfigFn(ticket.status).bg} ${getStatusConfigFn(ticket.status).text} border-0`}>
                {getStatusConfigFn(ticket.status).label}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="text-foreground font-medium text-base">
            {ticket?.subject}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col flex-1 min-h-0 space-y-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground shrink-0">
            <span>{t("support.created")}: {ticket && format(new Date(ticket.created_at), "d. MMMM yyyy HH:mm", { locale: dateLocale })}</span>
            {ticket?.resolved_at && (
              <span>{t("support.resolved")}: {format(new Date(ticket.resolved_at), "d. MMMM yyyy HH:mm", { locale: dateLocale })}</span>
            )}
          </div>

          <ScrollArea className="flex-1 min-h-0 pr-4" ref={scrollAreaRef}>
            {messagesLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : messages && messages.length > 0 ? (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`p-4 rounded-xl ${
                      message.sender_type === "customer" 
                        ? "bg-primary/10 ml-8" 
                        : "bg-muted mr-8"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">
                        {message.sender_type === "customer" ? t("support.you") : message.sender_name || t("support.customerSupport")}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(message.created_at), "d. MMM HH:mm", { locale: dateLocale })}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{t("support.noMessages")}</p>
              </div>
            )}
          </ScrollArea>

          {/* Reply input - only show for open tickets */}
          {isTicketOpen && (
            <div className="pt-4 border-t space-y-3">
              <Textarea
                placeholder={t("support.replyPlaceholder")}
                value={replyMessage}
                onChange={(e) => onReplyChange(e.target.value)}
                className="min-h-[80px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    onSendReply();
                  }
                }}
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {t("support.pressCtrlEnter")}
                </p>
                <Button 
                  onClick={onSendReply} 
                  disabled={!replyMessage.trim() || isSending}
                  className="gap-2"
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {t("support.sendReply")}
                </Button>
              </div>
            </div>
          )}

          {/* Closed ticket message and rating */}
          {!isTicketOpen && ticket && (
            <div className="pt-4 border-t space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>{t("support.ticketClosed")} {ticket.status === "resolved" ? t("support.resolvedStatus") : t("support.closedStatus")}</span>
              </div>
              
              <TicketRatingForm
                ticketId={ticket.id}
                ticketNumber={ticket.ticket_number}
                existingRating={ticket.rating}
                existingComment={ticket.rating_comment}
                onRatingSubmitted={onRatingSubmitted}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
