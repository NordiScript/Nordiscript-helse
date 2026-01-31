import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ticket, MessageSquare, Plus, Mail, CheckCheck } from "lucide-react";
import { TicketCard, type SupportTicket } from "@/components/support/TicketCard";
import { TicketDetailDialog } from "@/components/support/TicketDetailDialog";
import { NewTicketDialog } from "@/components/support/NewTicketDialog";
import { 
  useTickets, 
  useTicketMessages, 
  useSendReply, 
  useCreateTicket 
} from "@/hooks/useTickets";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { nb, enUS } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/useLanguage";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";
import { cn } from "@/lib/utils";

const SupportSettings = () => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const { setLeftContent } = useHeader();
  const dateLocale = currentLanguage.code === "en" ? enUS : nb;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [showNewTicketDialog, setShowNewTicketDialog] = useState(false);
  const [newTicketSubject, setNewTicketSubject] = useState("");
  const [newTicketMessage, setNewTicketMessage] = useState("");
  const [newTicketCategory, setNewTicketCategory] = useState("general");
  const [profileId, setProfileId] = useState<string | null>(null);
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  // Inject header content
  useEffect(() => {
    setLeftContent(
      <div>
        <h1 className={isStudent ? "text-lg font-semibold text-[#E8F5F0]" : "text-lg font-semibold text-foreground"}>
          {t('settings.support.title')}
        </h1>
        <p className={isStudent ? "text-sm text-[#A0B8B0]" : "text-sm text-muted-foreground"}>
          {t('settings.support.description')}
        </p>
      </div>
    );
    return () => setLeftContent(null);
  }, [t, setLeftContent, isStudent]);

  const { profile, tickets, ticketsLoading, openTickets, resolvedTickets } = useTickets();
  const { data: ticketMessages, isLoading: messagesLoading } = useTicketMessages(selectedTicket?.id);

  // Fetch profile ID
  useEffect(() => {
    const fetchProfileId = async () => {
      if (!user?.id) return;
      
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      
      if (data) {
        setProfileId(data.id);
      }
    };
    
    fetchProfileId();
  }, [user?.id]);
  
  // Fetch user's email logs
  const { data: emailLogs, isLoading: emailsLoading } = useQuery({
    queryKey: ['user-email-logs', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      
      const { data, error } = await supabase
        .from('email_logs')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  // Set up real-time subscription for email_logs
  useEffect(() => {
    if (!profileId) return;

    const channel = supabase
      .channel('email-logs-support-page')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'email_logs',
          filter: `profile_id=eq.${profileId}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['user-email-logs', profileId] });
          queryClient.invalidateQueries({ queryKey: ['recent-email-logs', profileId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profileId, queryClient]);

  // Mark single email as read
  const markEmailAsRead = useCallback(async (emailId: string) => {
    const { error } = await supabase
      .from('email_logs')
      .update({ read_at: new Date().toISOString() })
      .eq('id', emailId)
      .is('read_at', null);
    
    if (error) {
      console.error('Error marking email as read:', error);
    } else {
      queryClient.invalidateQueries({ queryKey: ['user-email-logs', profileId] });
      queryClient.invalidateQueries({ queryKey: ['recent-email-logs', profileId] });
    }
  }, [profileId, queryClient]);

  // Mark all emails as read
  const markAllEmailsAsRead = useCallback(async () => {
    if (!emailLogs) return;
    
    const unreadEmailIds = emailLogs
      .filter(email => !email.read_at)
      .map(email => email.id);
    
    if (unreadEmailIds.length === 0) return;
    
    const { error } = await supabase
      .from('email_logs')
      .update({ read_at: new Date().toISOString() })
      .in('id', unreadEmailIds);
    
    if (error) {
      console.error('Error marking emails as read:', error);
    } else {
      queryClient.invalidateQueries({ queryKey: ['user-email-logs', profileId] });
      queryClient.invalidateQueries({ queryKey: ['recent-email-logs', profileId] });
    }
  }, [emailLogs, profileId, queryClient]);

  const sendReplyMutation = useSendReply(
    selectedTicket?.id,
    selectedTicket?.status,
    () => setReplyMessage("")
  );

  const createTicketMutation = useCreateTicket(profile, () => {
    setShowNewTicketDialog(false);
    setNewTicketSubject("");
    setNewTicketMessage("");
    setNewTicketCategory("general");
  });

  const handleSendReply = () => {
    if (!replyMessage.trim() || !selectedTicket) return;
    sendReplyMutation.mutate({ ticketId: selectedTicket.id, message: replyMessage.trim() });
  };

  const handleCreateTicket = () => {
    if (!newTicketSubject.trim() || !newTicketMessage.trim()) return;
    createTicketMutation.mutate({
      subject: newTicketSubject.trim(),
      message: newTicketMessage.trim(),
      category: newTicketCategory,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">{t('settings.support.emailStatus.sent')}</Badge>;
      case 'failed':
        return <Badge variant="destructive">{t('settings.support.emailStatus.failed')}</Badge>;
      case 'pending':
        return <Badge variant="secondary">{t('settings.support.emailStatus.pending')}</Badge>;
      case 'bounced':
        return <Badge variant="destructive">{t('settings.support.emailStatus.bounced')}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getEmailTypeLabel = (type: string) => {
    switch (type) {
      case 'ticket_reply':
        return t('settings.support.emailTypes.ticketReply');
      case 'invitation':
        return t('settings.support.emailTypes.invitation');
      case 'language_package':
        return t('settings.support.emailTypes.languagePackage');
      case 'admin_alert':
        return t('settings.support.emailTypes.adminAlert');
      default:
        return type;
    }
  };

  // Count unread emails
  const unreadCount = emailLogs?.filter(email => !email.read_at).length || 0;

  // Read tab from URL search params
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab');
  const defaultTab = tabFromUrl === 'eposter' ? 'emails' : 'messages';

  return (
    <div className="space-y-6">
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="messages" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            {t('settings.support.messages')}
          </TabsTrigger>
          <TabsTrigger value="emails" className="gap-2 relative">
            <Mail className="h-4 w-4" />
            {t('settings.support.emails')}
            {unreadCount > 0 && (
              <span className="ml-1 min-w-[18px] h-[18px] px-1 bg-primary text-primary-foreground text-xs font-medium rounded-md flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="messages">
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 shadow-soft">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  {t('settings.support.support')}
                </CardTitle>
                <CardDescription>
                  {t('settings.support.supportDesc')}
                </CardDescription>
              </div>
              <Button 
                onClick={() => setShowNewTicketDialog(true)} 
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {t('settings.support.newInquiry')}
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {ticketsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : tickets && tickets.length > 0 ? (
                <>
                  {/* Open tickets */}
                  {openTickets.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-muted-foreground">{t('settings.support.activeInquiries')}</h3>
                      {openTickets.map((ticket) => (
                        <TicketCard
                          key={ticket.id}
                          ticket={ticket}
                          onClick={() => setSelectedTicket(ticket)}
                          variant="active"
                        />
                      ))}
                    </div>
                  )}

                  {/* Resolved tickets */}
                  {resolvedTickets.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-muted-foreground">{t('settings.support.resolvedInquiries')}</h3>
                      {resolvedTickets.slice(0, 5).map((ticket) => (
                        <TicketCard
                          key={ticket.id}
                          ticket={ticket}
                          onClick={() => setSelectedTicket(ticket)}
                          variant="resolved"
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Ticket className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t('settings.support.noSupportInquiries')}</p>
                  <p className="text-sm">{t('settings.support.noInquiriesYet')}</p>
                </div>
              )}

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-3">
                  {t('settings.support.needHelp')}
                </p>
                <Button variant="outline" asChild>
                  <a href="mailto:support@nordiscript.no">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    support@nordiscript.no
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emails">
          <Card className="bg-card/80 backdrop-blur-sm border-border/50 shadow-soft">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  {t('settings.support.emailLog')}
                </CardTitle>
                <CardDescription>
                  {t('settings.support.emailLogDesc')}
                </CardDescription>
              </div>
              {unreadCount > 0 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={markAllEmailsAsRead}
                  className="gap-2"
                >
                  <CheckCheck className="h-4 w-4" />
                  {t('settings.support.markAllAsRead')}
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {emailsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : emailLogs && emailLogs.length > 0 ? (
                <div className="space-y-3">
                  {emailLogs.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => !email.read_at && markEmailAsRead(email.id)}
                      className={`p-4 rounded-md border transition-colors cursor-pointer ${
                        !email.read_at 
                          ? 'border-primary/30 bg-primary/5 hover:bg-primary/10' 
                          : 'border-border/50 bg-muted/30 hover:bg-muted/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {!email.read_at && (
                              <span className="w-2 h-2 bg-primary rounded-sm shrink-0" />
                            )}
                            <span className={`text-foreground truncate ${!email.read_at ? 'font-semibold' : 'font-medium'}`}>
                              {email.subject || t('settings.support.noSubject')}
                            </span>
                            {getStatusBadge(email.status)}
                            {email.read_at && (
                              <Badge variant="outline" className="text-muted-foreground text-xs">
                                {t('settings.support.read')}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{getEmailTypeLabel(email.email_type)}</span>
                            <span>•</span>
                            <span>
                              {format(new Date(email.created_at), 'dd. MMM yyyy, HH:mm', { locale: dateLocale })}
                            </span>
                          </div>
                          {email.body_preview && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {email.body_preview}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t('settings.support.noEmails')}</p>
                  <p className="text-sm">{t('settings.support.noEmailsYet')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Ticket detail dialog */}
      <TicketDetailDialog
        ticket={selectedTicket}
        messages={ticketMessages}
        messagesLoading={messagesLoading}
        replyMessage={replyMessage}
        onReplyChange={setReplyMessage}
        onSendReply={handleSendReply}
        isSending={sendReplyMutation.isPending}
        onClose={() => setSelectedTicket(null)}
        onRatingSubmitted={() => {
          setSelectedTicket(prev => prev ? { ...prev } : null);
        }}
      />

      {/* New ticket dialog */}
      <NewTicketDialog
        open={showNewTicketDialog}
        onOpenChange={setShowNewTicketDialog}
        subject={newTicketSubject}
        onSubjectChange={setNewTicketSubject}
        message={newTicketMessage}
        onMessageChange={setNewTicketMessage}
        category={newTicketCategory}
        onCategoryChange={setNewTicketCategory}
        onSubmit={handleCreateTicket}
        isSubmitting={createTicketMutation.isPending}
      />
    </div>
  );
};

export default SupportSettings;