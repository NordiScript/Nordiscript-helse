import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, X, Send, Loader2, Ticket, ThumbsUp, ThumbsDown, Plus, ExternalLink, RotateCcw, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useTickets, useCreateTicket, useUpdateTicketStatus } from "@/hooks/useTickets";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { nb, enUS } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/useLanguage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  feedbackGiven?: boolean;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/support-chat`;
const STORAGE_KEY = "nordiscript-support-chat";
const CHAT_EXPIRY_HOURS = 24;

interface StoredChat {
  messages: Message[];
  lastUserMessage: string;
  timestamp: number;
}

const loadStoredChat = (userId: string): StoredChat | null => {
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY}-${userId}`);
    if (!stored) return null;
    
    const data = JSON.parse(stored) as StoredChat;
    const hoursSinceStored = (Date.now() - data.timestamp) / (1000 * 60 * 60);
    
    // Expire chat history after 24 hours
    if (hoursSinceStored > CHAT_EXPIRY_HOURS) {
      localStorage.removeItem(`${STORAGE_KEY}-${userId}`);
      return null;
    }
    
    // Restore Date objects
    data.messages = data.messages.map(m => ({
      ...m,
      timestamp: new Date(m.timestamp),
    }));
    
    return data;
  } catch {
    return null;
  }
};

const saveChat = (userId: string, messages: Message[], lastUserMessage: string) => {
  try {
    const data: StoredChat = {
      messages,
      lastUserMessage,
      timestamp: Date.now(),
    };
    localStorage.setItem(`${STORAGE_KEY}-${userId}`, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
};

const getStatusInfo = (status: string, t: (key: string) => string) => {
  switch (status) {
    case "open":
      return { label: t("supportChat.status.open"), color: "bg-blue-500", icon: AlertCircle };
    case "in_progress":
      return { label: t("supportChat.status.inProgress"), color: "bg-yellow-500", icon: Clock };
    case "waiting_for_customer":
      return { label: t("supportChat.status.waitingForCustomer"), color: "bg-orange-500", icon: Clock };
    case "resolved":
      return { label: t("supportChat.status.resolved"), color: "bg-green-500", icon: CheckCircle };
    case "closed":
      return { label: t("supportChat.status.closed"), color: "bg-muted-foreground", icon: CheckCircle };
    default:
      return { label: status, color: "bg-muted-foreground", icon: AlertCircle };
  }
};

export const SupportChatWidget = () => {
  const { t } = useTranslation();
  const { currentLanguage } = useLanguage();
  const dateLocale = currentLanguage.code === "en" ? enUS : nb;
  const { user } = useAuth();
  const { profile, openTickets, tickets, refetchTickets } = useTickets();
  const updateStatusMutation = useUpdateTicketStatus();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "tickets">("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showEscalatePrompt, setShowEscalatePrompt] = useState(false);
  const [lastUserMessage, setLastUserMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load stored chat history on mount
  useEffect(() => {
    if (user?.id) {
      const stored = loadStoredChat(user.id);
      if (stored) {
        setMessages(stored.messages);
        setLastUserMessage(stored.lastUserMessage);
      }
    }
  }, [user?.id]);

  // Save chat history when messages change
  useEffect(() => {
    if (user?.id && messages.length > 0) {
      saveChat(user.id, messages, lastUserMessage);
    }
  }, [messages, lastUserMessage, user?.id]);

  const clearChatHistory = () => {
    if (user?.id) {
      localStorage.removeItem(`${STORAGE_KEY}-${user.id}`);
      setMessages([]);
      setLastUserMessage("");
      setShowEscalatePrompt(false);
    }
  };

  const createTicketMutation = useCreateTicket(profile, () => {
    setShowEscalatePrompt(false);
    setMessages(prev => [...prev, {
      id: crypto.randomUUID(),
      role: "assistant",
      content: t("supportChat.ticketCreated"),
      timestamp: new Date(),
    }]);
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setLastUserMessage(input.trim());
    setInput("");
    setIsLoading(true);
    setShowEscalatePrompt(false);

    let assistantContent = "";

    try {
      const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok || !response.body) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || t("chat.couldNotGetResponse"));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";

      const assistantId = crypto.randomUUID();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) {
              assistantContent += content;
              setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant" && last.id === assistantId) {
                  return prev.map((m, i) => 
                    i === prev.length - 1 ? { ...m, content: assistantContent } : m
                  );
                }
                return [...prev, {
                  id: assistantId,
                  role: "assistant",
                  content: assistantContent,
                  timestamp: new Date(),
                }];
              });
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: t("supportChat.couldNotRespond"),
        timestamp: new Date(),
      }]);
      setShowEscalatePrompt(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = (messageId: string, helpful: boolean) => {
    setMessages(prev => prev.map(m => 
      m.id === messageId ? { ...m, feedbackGiven: true } : m
    ));

    if (helpful) {
      toast.success(t("supportChat.thanksForFeedback"));
    } else {
      setShowEscalatePrompt(true);
    }
  };

  const handleEscalate = () => {
    if (!lastUserMessage) return;
    
    createTicketMutation.mutate({
      subject: lastUserMessage.slice(0, 100),
      message: `${t("supportChat.createdFromChatbot")}:\n\n${lastUserMessage}`,
      category: "general",
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating button */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                "fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg transition-all duration-200",
                isOpen 
                  ? "bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border" 
                  : "bg-primary hover:bg-primary/90"
              )}
              size="icon"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <div className="relative">
                  <MessageCircle className="h-6 w-6" />
                  {openTickets.length > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">
                      {openTickets.length}
                    </span>
                  )}
                </div>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>{isOpen ? t("supportChat.closeChat") : t("supportChat.openChat")}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Chat panel */}
      {isOpen && (
        <Card className="fixed bottom-24 right-6 z-50 w-[380px] h-[550px] shadow-2xl border border-border/50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
          <CardHeader className="pb-3 border-b flex-shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                Support
              </CardTitle>
              <div className="flex items-center gap-2">
                {activeTab === "chat" && messages.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={clearChatHistory}
                    title={t("supportChat.startNewConversation")}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 min-h-0">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "chat" | "tickets")} className="flex-1 flex flex-col min-h-0">
              <TabsList className="grid w-full grid-cols-2 mx-4 mt-2" style={{ width: "calc(100% - 2rem)" }}>
                <TabsTrigger value="chat" className="gap-1.5">
                  <MessageCircle className="h-4 w-4" />
                  {t("supportChat.tabs.chat")}
                </TabsTrigger>
                <TabsTrigger value="tickets" className="gap-1.5">
                  <Ticket className="h-4 w-4" />
                  {t("supportChat.tabs.tickets")}
                  {openTickets.length > 0 && (
                    <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                      {openTickets.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="flex-1 flex flex-col min-h-0 mt-0 data-[state=inactive]:hidden">
                <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
                  {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8 space-y-4">
                      <MessageCircle className="h-12 w-12 mx-auto opacity-30" />
                      <div>
                        <p className="font-medium">{t("supportChat.greeting")}</p>
                        <p className="text-sm mt-1">{t("supportChat.greetingSubtext")}</p>
                      </div>
                      
                      {/* Quick actions */}
                      <div className="flex flex-wrap gap-2 justify-center pt-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setInput(currentLanguage.code === "en" ? "How do I start a recording?" : "Hvordan starter jeg et opptak?");
                            inputRef.current?.focus();
                          }}
                        >
                          {t("supportChat.startRecording")}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setInput(currentLanguage.code === "en" ? "How do I copy the journal note?" : "Hvordan kopierer jeg journalnotatet?");
                            inputRef.current?.focus();
                          }}
                        >
                          {t("supportChat.copyJournal")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg) => (
                        <div key={msg.id} className={cn(
                          "flex",
                          msg.role === "user" ? "justify-end" : "justify-start"
                        )}>
                          <div className={cn(
                            "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                            msg.role === "user" 
                              ? "bg-primary text-primary-foreground rounded-br-md" 
                              : "bg-muted rounded-bl-md"
                          )}>
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                            
                            {/* Feedback buttons for assistant messages */}
                            {msg.role === "assistant" && !msg.feedbackGiven && messages.indexOf(msg) === messages.length - 1 && !isLoading && (
                              <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border/30">
                                <span className="text-xs text-muted-foreground">{t("supportChat.wasThisHelpful")}</span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleFeedback(msg.id, true)}
                                >
                                  <ThumbsUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => handleFeedback(msg.id, false)}
                                >
                                  <ThumbsDown className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}

                      {/* Loading indicator */}
                      {isLoading && (
                        <div className="flex justify-start">
                          <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                          </div>
                        </div>
                      )}

                      {/* Escalate prompt */}
                      {showEscalatePrompt && !isLoading && (
                        <div className="bg-muted/50 border border-border/50 rounded-xl p-4 space-y-3">
                          <p className="text-sm font-medium">{t("supportChat.createTicketPrompt")}</p>
                          <p className="text-xs text-muted-foreground">
                            {t("supportChat.createTicketSubtext")}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={handleEscalate}
                              disabled={createTicketMutation.isPending}
                              className="gap-1"
                            >
                              {createTicketMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Plus className="h-3 w-3" />
                              )}
                              {t("supportChat.createTicket")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setShowEscalatePrompt(false)}
                            >
                              {t("supportChat.noThanks")}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Input area */}
                <div className="p-4 border-t bg-background/80 flex-shrink-0">
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={t("supportChat.typeMessage")}
                      disabled={isLoading}
                      className="flex-1"
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={!input.trim() || isLoading}
                      size="icon"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="tickets" className="flex-1 flex flex-col min-h-0 mt-0 data-[state=inactive]:hidden">
                <div className="flex-1 overflow-y-auto p-4">
                  {!tickets || tickets.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8 space-y-4">
                      <Ticket className="h-12 w-12 mx-auto opacity-30" />
                      <div>
                        <p className="font-medium">{t("supportChat.tickets.noTickets")}</p>
                        <p className="text-sm mt-1">{t("supportChat.tickets.noTicketsSubtext")}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setActiveTab("chat")}
                      >
                        {t("supportChat.tickets.startConversation")}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((ticket) => {
                        const statusInfo = getStatusInfo(ticket.status, t);
                        const StatusIcon = statusInfo.icon;
                        const isOpenStatus = ticket.status === "open" || ticket.status === "in_progress" || ticket.status === "waiting_for_customer";
                        
                        return (
                          <div 
                            key={ticket.id} 
                            className="bg-muted/50 border border-border/50 rounded-xl p-3 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{ticket.subject}</p>
                                <p className="text-xs text-muted-foreground">
                                  {ticket.ticket_number} • {format(new Date(ticket.created_at), "d. MMM yyyy", { locale: dateLocale })}
                                </p>
                              </div>
                              <Badge 
                                variant="secondary" 
                                className={cn("flex-shrink-0 gap-1", statusInfo.color === "bg-green-500" && "bg-green-500/20 text-green-700")}
                              >
                                <StatusIcon className="h-3 w-3" />
                                {statusInfo.label}
                              </Badge>
                            </div>
                            
                            {/* Actions for open tickets */}
                            {isOpenStatus && (
                              <div className="flex items-center gap-2 pt-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs gap-1"
                                  onClick={() => {
                                    updateStatusMutation.mutate({ 
                                      ticketId: ticket.id, 
                                      status: "resolved" 
                                    });
                                  }}
                                  disabled={updateStatusMutation.isPending}
                                >
                                  {updateStatusMutation.isPending ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-3 w-3" />
                                  )}
                                  {t("supportChat.tickets.markAsResolved")}
                                </Button>
                                <Link to="/dashboard/settings/support">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 text-xs gap-1"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    {t("supportChat.tickets.details")}
                                  </Button>
                                </Link>
                              </div>
                            )}
                            
                            {/* Reopen option for resolved tickets */}
                            {ticket.status === "resolved" && (
                              <div className="flex items-center gap-2 pt-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs gap-1"
                                  onClick={() => {
                                    updateStatusMutation.mutate({ 
                                      ticketId: ticket.id, 
                                      status: "open" 
                                    });
                                  }}
                                  disabled={updateStatusMutation.isPending}
                                >
                                  {updateStatusMutation.isPending ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <RotateCcw className="h-3 w-3" />
                                  )}
                                  {t("supportChat.tickets.reopen")}
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                
                {/* Footer link */}
                <div className="p-4 border-t bg-background/80 flex-shrink-0">
                  <div className="flex justify-center">
                    <Link 
                      to="/dashboard/settings/support"
                      className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      {t("supportChat.tickets.seeAllTickets")}
                    </Link>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </>
  );
};
