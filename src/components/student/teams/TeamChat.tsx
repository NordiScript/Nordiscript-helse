import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import { useTeamChat } from "@/hooks/useTeamChat";
import { useTeamChatReactions } from "@/hooks/useTeamChatReactions";
import { useTeamChatNotifications } from "@/hooks/useTeamChatNotifications";
import { useStudentTeam } from "@/hooks/useStudentTeams";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { MentionInput, parseMentions } from "./MentionInput";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface TeamChatProps {
  teamId: string;
}

export function TeamChat({ teamId }: TeamChatProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { messages, isLoading, sendMessage, deleteMessage, isSending } = useTeamChat(teamId);
  const { toggleReaction, getReactionsForMessage, emojiOptions } = useTeamChatReactions(teamId);
  const { markTeamAsRead } = useTeamChatNotifications();
  const { members } = useStudentTeam(teamId);
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mark team as read when component mounts or messages change
  useEffect(() => {
    if (teamId && messages.length > 0) {
      markTeamAsRead(teamId);
    }
  }, [teamId, messages.length, markTeamAsRead]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;
    
    // Extract mentions from message (format: @username)
    const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const mentionedIds: string[] = [];
    let match;
    while ((match = mentionRegex.exec(newMessage)) !== null) {
      mentionedIds.push(match[2]); // Extract user ID from mention
    }
    
    sendMessage({ message: newMessage.trim(), mentions: mentionedIds });
    setNewMessage("");
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-12 w-64" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] border rounded-lg bg-card">
      {/* Messages area */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm">
            <span>{t("studyHub.teams.chat.noMessages")}</span>
            <span className="text-xs">{t("studyHub.teams.chat.startConversation")}</span>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => {
              const isOwn = msg.user_id === user?.id;
              const initials = msg.profile?.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "?";
              const reactions = getReactionsForMessage(msg.id);

              return (
                <ContextMenu key={msg.id}>
                  <ContextMenuTrigger asChild>
                    <div
                      className={cn(
                        "flex gap-3 group",
                        isOwn && "flex-row-reverse"
                      )}
                    >
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarImage src={msg.profile?.avatar_url || undefined} />
                        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                      </Avatar>
                      <div className={cn("flex flex-col max-w-[70%]", isOwn && "items-end")}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {msg.profile?.full_name || t("common.anonymous")}
                          </span>
                          <span className="text-xs text-muted-foreground/70">
                            {format(new Date(msg.created_at), "HH:mm")}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "px-3 py-2 rounded-lg text-sm",
                            isOwn
                              ? "bg-[hsl(168,42%,36%,0.12)] text-foreground"
                              : "bg-muted/60"
                          )}
                        >
                          {parseMentions(msg.message, members)}
                        </div>
                        {/* Reactions display */}
                        {reactions.length > 0 && (
                          <div className={cn("flex flex-wrap gap-1 mt-1", isOwn && "justify-end")}>
                            {reactions.map((reaction) => (
                              <button
                                key={reaction.emoji}
                                onClick={() => toggleReaction(msg.id, reaction.emoji)}
                                className={cn(
                                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs transition-colors",
                                  reaction.hasReacted
                                    ? "bg-primary/20 border border-primary/40"
                                    : "bg-muted hover:bg-muted/80 border border-transparent"
                                )}
                              >
                                <span>{reaction.emoji}</span>
                                <span className="text-muted-foreground">{reaction.count}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {isOwn && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 mt-1"
                            onClick={() => deleteMessage(msg.id)}
                          >
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <div className="px-2 py-1.5">
                      <span className="text-xs font-medium text-muted-foreground">
                        {t("studyHub.teams.chat.addReaction")}
                      </span>
                      <div className="flex gap-1 mt-1">
                        {emojiOptions.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => toggleReaction(msg.id, emoji)}
                            className="p-1 hover:bg-muted rounded transition-colors text-lg"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                    {isOwn && (
                      <>
                        <ContextMenuSeparator />
                        <ContextMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => deleteMessage(msg.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t("common.delete")}
                        </ContextMenuItem>
                      </>
                    )}
                  </ContextMenuContent>
                </ContextMenu>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Input area with mentions */}
      <div className="border-t p-3">
        <MentionInput
          members={members}
          value={newMessage}
          onChange={setNewMessage}
          onSend={handleSend}
          disabled={isSending}
          placeholder={t("studyHub.teams.chat.mentionHint")}
        />
      </div>
    </div>
  );
}
