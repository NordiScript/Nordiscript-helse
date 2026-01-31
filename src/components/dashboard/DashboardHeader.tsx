import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Bell, Mail, Menu, User, CreditCard, Shield, Palette, MessageSquare, LogOut, Settings, Users, CheckSquare, AtSign } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { nb, enUS } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { useHeader } from "@/contexts/HeaderContext";
import { usePersona } from "@/contexts/PersonaContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useTeamNotifications } from "@/hooks/useTeamNotifications";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

// Cool-toned dark green for student persona - hardcoded for reliability
const STUDENT_DARK_GREEN = "#1A2A29";

export const DashboardHeader = () => {
  const { t, i18n } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [profileId, setProfileId] = useState<string | null>(null);
  const { leftContent, rightContent } = useHeader();
  const { persona } = usePersona();
  const { displayName, organizationName, loading: profileLoading } = useUserProfile();
  const { 
    chatNotifications, 
    taskNotifications, 
    mentionNotifications, 
    totalCount: teamTotalCount, 
    markChatAsRead, 
    markTasksAsRead,
    markMentionsAsRead,
  } = useTeamNotifications();
  const [isCompact, setIsCompact] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Use direct color for student persona to ensure visibility
  const isStudent = persona === 'student';

  const dateLocale = i18n.language === 'en' ? enUS : nb;
  
  // Check if compact mode (tablet/mobile)
  useEffect(() => {
    const checkSize = () => {
      setIsCompact(window.innerWidth < 1024);
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);

  // Get base path for navigation
  const basePath = (() => {
    const match = location.pathname.match(/^\/(helse|student|field|business)\/dashboard/);
    if (match) return `/${match[1]}/dashboard`;
    return "/dashboard";
  })();

  const profileMenuItems = [
    { to: `${basePath}/settings/profile`, icon: User, label: t('profile.profile') },
    { to: `${basePath}/settings/subscription`, icon: CreditCard, label: t('profile.subscription') },
    { to: `${basePath}/settings/security`, icon: Shield, label: t('profile.security') },
    { to: `${basePath}/settings/notifications`, icon: Bell, label: t('profile.notifications') },
    { to: `${basePath}/settings/appearance`, icon: Palette, label: t('profile.appearance') },
    { to: `${basePath}/settings/support`, icon: MessageSquare, label: t('profile.messages') },
  ];


  // Fetch profile ID for the user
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

  // Fetch user's recent email logs
  const { data: recentEmails, isLoading: emailsLoading } = useQuery({
    queryKey: ['recent-email-logs', profileId],
    queryFn: async () => {
      if (!profileId) return [];
      
      const { data, error } = await supabase
        .from('email_logs')
        .select('id, subject, email_type, created_at, status, read_at')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!profileId,
  });

  // Set up real-time subscription for email_logs
  useEffect(() => {
    if (!profileId) return;

    const channel = supabase
      .channel('email-logs-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'email_logs',
          filter: `profile_id=eq.${profileId}`
        },
        (payload) => {
          console.log('Email log change:', payload);
          // Invalidate and refetch
          queryClient.invalidateQueries({ queryKey: ['recent-email-logs', profileId] });
          queryClient.invalidateQueries({ queryKey: ['user-email-logs', user?.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profileId, queryClient, user?.id]);

  // Mark emails as read
  const markEmailsAsRead = useCallback(async () => {
    if (!profileId || !recentEmails) return;
    
    const unreadEmailIds = recentEmails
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
      queryClient.invalidateQueries({ queryKey: ['recent-email-logs', profileId] });
    }
  }, [profileId, recentEmails, queryClient]);

  // Mark single email as read
  const markEmailAsRead = useCallback(async (emailId: string) => {
    const { error } = await supabase
      .from('email_logs')
      .update({ read_at: new Date().toISOString() })
      .eq('id', emailId)
      .is('read_at', null);
    
    if (error) {
      console.error('Error marking email as read:', error);
    }
  }, []);


  const getEmailTypeLabel = (type: string) => {
    const typeKey = `header.emailTypes.${type}` as const;
    const translated = t(typeKey);
    return translated !== typeKey ? translated : type;
  };

  // Count unread emails
  const unreadCount = recentEmails?.filter(email => !email.read_at).length || 0;
  
  // Total notifications count (emails + all team notifications)
  const totalNotificationCount = unreadCount + (isStudent ? teamTotalCount : 0);

  const handleDropdownOpenChange = (open: boolean) => {
    if (open) {
      // Mark all visible emails as read when dropdown opens
      markEmailsAsRead();
    }
  };

  const handleEmailClick = async (emailId: string) => {
    await markEmailAsRead(emailId);
    navigate('/dashboard/settings/support?tab=eposter');
    setSheetOpen(false);
  };

  const handleTeamChatClick = (teamId: string) => {
    markChatAsRead(teamId);
    navigate(`/student/dashboard/teams/${teamId}?tab=chat`);
    setSheetOpen(false);
  };

  const handleTaskNotificationClick = (teamId: string) => {
    markTasksAsRead();
    navigate(`/student/dashboard/teams/${teamId}?tab=tasks`);
    setSheetOpen(false);
  };

  const handleMentionNotificationClick = (teamId: string) => {
    markMentionsAsRead();
    navigate(`/student/dashboard/teams/${teamId}?tab=chat`);
    setSheetOpen(false);
  };

  const handleNavigate = (to: string) => {
    navigate(to);
    setSheetOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Desktop notification bell
  const NotificationBell = () => (
    <DropdownMenu onOpenChange={handleDropdownOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className={cn(
            "relative transition-all",
            isStudent 
              ? "text-[#E8F5F0] bg-transparent hover:bg-transparent hover:text-[#E8F5F0] hover:shadow-[0_0_8px_hsl(168,42%,50%,0.3)]" 
              : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
          )}
        >
          <Bell className="h-5 w-5" />
          {totalNotificationCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-primary text-primary-foreground text-xs font-medium rounded-md flex items-center justify-center animate-pulse">
              {totalNotificationCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 bg-popover border-border z-50 max-h-[70vh] overflow-auto">
        {/* Task Notifications - Only for student persona */}
        {isStudent && taskNotifications.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4" />
              {t('header.taskAssignments')}
            </DropdownMenuLabel>
            {taskNotifications.slice(0, 3).map((notification) => (
              <DropdownMenuItem
                key={notification.taskId}
                className="flex flex-col items-start gap-1 cursor-pointer py-3 bg-primary/5"
                onClick={() => handleTaskNotificationClick(notification.teamId)}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="w-2 h-2 bg-orange-500 rounded-full shrink-0" />
                  <span className="font-semibold text-foreground line-clamp-1">
                    {notification.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground pl-4">
                  <span>{notification.createdByName || t('common.anonymous')} {t('header.assignedYouIn')} {notification.teamName}</span>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {/* Mention Notifications - Only for student persona */}
        {isStudent && mentionNotifications.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-2">
              <AtSign className="h-4 w-4" />
              {t('header.mentions')}
            </DropdownMenuLabel>
            {mentionNotifications.slice(0, 3).map((notification) => (
              <DropdownMenuItem
                key={notification.messageId}
                className="flex flex-col items-start gap-1 cursor-pointer py-3 bg-primary/5"
                onClick={() => handleMentionNotificationClick(notification.teamId)}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />
                  <span className="font-semibold text-foreground line-clamp-1">
                    {notification.senderName || t('common.anonymous')} {t('header.mentionedYou')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground pl-4">
                  <span className="line-clamp-1">{notification.teamName}: {notification.message}</span>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {/* Team Chat Notifications - Only for student persona */}
        {isStudent && chatNotifications.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {t('header.teamChat')}
            </DropdownMenuLabel>
            {chatNotifications.map((notification) => (
              <DropdownMenuItem
                key={notification.teamId}
                className="flex flex-col items-start gap-1 cursor-pointer py-3 bg-primary/5"
                onClick={() => handleTeamChatClick(notification.teamId)}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="w-2 h-2 bg-primary rounded-full shrink-0" />
                  <span className="font-semibold text-foreground line-clamp-1">
                    {notification.teamName}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {notification.unreadCount} {notification.unreadCount === 1 ? t('header.newMessage') : t('header.newMessages')}
                  </span>
                </div>
                {notification.latestMessage && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pl-4">
                    <span className="font-medium">{notification.latestMessage.senderName || t('common.anonymous')}:</span>
                    <span className="line-clamp-1">{notification.latestMessage.message}</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {/* Email Notifications */}
        <DropdownMenuLabel className="flex items-center gap-2">
          <Mail className="h-4 w-4" />
          {t('header.recentEmails')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {emailsLoading ? (
          <div className="p-2 space-y-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : recentEmails && recentEmails.length > 0 ? (
          <>
            {recentEmails.map((email) => (
              <DropdownMenuItem
                key={email.id}
                className={`flex flex-col items-start gap-1 cursor-pointer py-3 ${!email.read_at ? 'bg-primary/5' : ''}`}
                onClick={() => handleEmailClick(email.id)}
              >
                <div className="flex items-center gap-2 w-full">
                  {!email.read_at && (
                    <span className="w-2 h-2 bg-primary rounded-md shrink-0" />
                  )}
                  <span className={`font-medium text-foreground line-clamp-1 ${!email.read_at ? 'font-semibold' : ''}`}>
                    {email.subject || t('header.noSubject')}
                  </span>
                </div>
                <div className={`flex items-center gap-2 text-xs text-muted-foreground ${!email.read_at ? '' : 'ml-0'}`}>
                  <span>{getEmailTypeLabel(email.email_type)}</span>
                  <span>•</span>
                  <span>
                    {format(new Date(email.created_at), 'dd. MMM, HH:mm', { locale: dateLocale })}
                  </span>
                </div>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="justify-center text-primary cursor-pointer font-medium"
              onClick={() => navigate('/dashboard/settings/support')}
            >
              {t('common.seeAll')}
            </DropdownMenuItem>
          </>
        ) : (
          <div className="p-4 text-center text-muted-foreground text-sm">
            <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
            {t('header.noEmailsYet')}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // Desktop profile dropdown
  const DesktopProfileDropdown = () => (
    <div className={cn(
      "flex items-center gap-3 pl-4 border-l",
      isStudent ? "border-[hsl(168,42%,36%,0.2)]" : "border-sidebar-border"
    )}>
      <NotificationBell />
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className={cn(
            "flex items-center gap-3 transition-all focus:outline-none rounded-lg px-2 py-1 -mx-2",
            isStudent && "hover:shadow-[0_0_12px_hsl(168,42%,50%,0.35)]"
          )}>
            <div className="text-right hidden sm:block">
              <p className={cn(
                "text-sm font-medium",
                isStudent ? "text-[#E8F5F0]" : "text-sidebar-foreground"
              )}>
                {profileLoading ? t('common.loading') : displayName}
              </p>
              <p className={cn(
                "text-xs",
                isStudent ? "text-[#A0B8B0]" : "text-sidebar-foreground/60"
              )}>
                {profileLoading ? "–" : (organizationName || t('profile.noOrganization'))}
              </p>
            </div>
            <div className={cn(
              "w-10 h-10 rounded-full border flex items-center justify-center transition-all",
              isStudent 
                ? "bg-transparent border-[hsl(168,42%,36%,0.3)]" 
                : "bg-sidebar-accent border-sidebar-border"
            )}>
              <User className={cn(
                "h-5 w-5",
                isStudent ? "text-[#E8F5F0]" : "text-sidebar-primary"
              )} />
            </div>
            <div className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center transition-all",
              isStudent ? "bg-transparent" : "bg-sidebar-accent"
            )}>
              <Settings className={cn(
                "h-5 w-5",
                isStudent ? "text-[#E8F5F0]" : "text-sidebar-foreground/70"
              )} />
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-popover border-border z-50">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium text-foreground">
                {profileLoading ? t('common.loading') : displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {profileLoading ? "–" : (organizationName || t('profile.noOrganization'))}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {profileMenuItems.map((item) => (
            <DropdownMenuItem
              key={item.to}
              onClick={() => handleNavigate(item.to)}
              className="cursor-pointer gap-3"
            >
              <item.icon className="h-4 w-4 text-muted-foreground" />
              <span>{item.label}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleSignOut}
            className="cursor-pointer gap-3 text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>{t('common.logout')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  // Tablet/Mobile hamburger menu sheet content - defined as JSX element, NOT as a function component
  // Using a function component here would cause React to re-mount the Sheet on every render,
  // breaking the open/close state management
  const tabletMenuSheet = (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-9 w-9 rounded-md relative",
            isStudent 
              ? "text-[#E8F5F0] hover:bg-[hsl(168,42%,36%,0.15)]" 
              : "text-sidebar-foreground"
          )}
        >
          <Menu className="h-5 w-5" />
          {totalNotificationCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 bg-primary text-primary-foreground text-[10px] font-medium rounded-md flex items-center justify-center">
              {totalNotificationCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80 p-0 bg-card border-l border-border">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-left">{t('common.menu')}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-60px)]">
          <div className="p-4 space-y-6">
            {/* User info */}
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <div className="w-12 h-12 rounded-full border bg-muted flex items-center justify-center">
                <User className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {profileLoading ? t('common.loading') : displayName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {profileLoading ? "–" : (organizationName || t('profile.noOrganization'))}
                </p>
              </div>
            </div>

            {/* Task Notifications - Student only */}
            {isStudent && taskNotifications.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                  <CheckSquare className="h-3.5 w-3.5" />
                  {t('header.taskAssignments')}
                  <span className="ml-auto min-w-[18px] h-[18px] px-1 bg-orange-500 text-white text-xs font-medium rounded-md flex items-center justify-center">
                    {taskNotifications.length}
                  </span>
                </h3>
                <div className="space-y-2">
                  {taskNotifications.slice(0, 3).map((notification) => (
                    <button
                      key={notification.taskId}
                      onClick={() => handleTaskNotificationClick(notification.teamId)}
                      className="w-full text-left p-3 rounded-md transition-colors bg-orange-500/10"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-500 rounded-full shrink-0" />
                        <span className="text-sm font-semibold line-clamp-1">
                          {notification.title}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1 pl-4">
                        {notification.createdByName} • {notification.teamName}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mention Notifications - Student only */}
            {isStudent && mentionNotifications.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                  <AtSign className="h-3.5 w-3.5" />
                  {t('header.mentions')}
                  <span className="ml-auto min-w-[18px] h-[18px] px-1 bg-blue-500 text-white text-xs font-medium rounded-md flex items-center justify-center">
                    {mentionNotifications.length}
                  </span>
                </h3>
                <div className="space-y-2">
                  {mentionNotifications.slice(0, 3).map((notification) => (
                    <button
                      key={notification.messageId}
                      onClick={() => handleMentionNotificationClick(notification.teamId)}
                      className="w-full text-left p-3 rounded-md transition-colors bg-blue-500/10"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />
                        <span className="text-sm font-semibold line-clamp-1">
                          {notification.senderName || t('common.anonymous')} {t('header.mentionedYou')}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1 pl-4">
                        {notification.teamName}: {notification.message}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Team Chat Notifications - Student only */}
            {isStudent && chatNotifications.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" />
                  {t('header.teamChat')}
                  {chatNotifications.reduce((sum, n) => sum + n.unreadCount, 0) > 0 && (
                    <span className="ml-auto min-w-[18px] h-[18px] px-1 bg-primary text-primary-foreground text-xs font-medium rounded-md flex items-center justify-center">
                      {chatNotifications.reduce((sum, n) => sum + n.unreadCount, 0)}
                    </span>
                  )}
                </h3>
                <div className="space-y-2">
                  {chatNotifications.slice(0, 3).map((notification) => (
                    <button
                      key={notification.teamId}
                      onClick={() => handleTeamChatClick(notification.teamId)}
                      className="w-full text-left p-3 rounded-md transition-colors bg-primary/5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-primary rounded-full shrink-0" />
                        <span className="text-sm font-semibold line-clamp-1">
                          {notification.teamName}
                        </span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {notification.unreadCount}
                        </span>
                      </div>
                      {notification.latestMessage && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1 pl-4">
                          {notification.latestMessage.senderName}: {notification.latestMessage.message}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Email Notifications section */}
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                <Mail className="h-3.5 w-3.5" />
                {t('header.recentEmails')}
                {unreadCount > 0 && (
                  <span className="ml-auto min-w-[18px] h-[18px] px-1 bg-primary text-primary-foreground text-xs font-medium rounded-md flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </h3>
              {emailsLoading ? (
                <div className="space-y-2">
                  {[...Array(2)].map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentEmails && recentEmails.length > 0 ? (
                <div className="space-y-2">
                  {recentEmails.slice(0, 3).map((email) => (
                    <button
                      key={email.id}
                      onClick={() => handleEmailClick(email.id)}
                      className={cn(
                        "w-full text-left p-3 rounded-md transition-colors",
                        !email.read_at ? "bg-primary/5" : "hover:bg-muted"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {!email.read_at && (
                          <span className="w-2 h-2 bg-primary rounded-full shrink-0" />
                        )}
                        <span className={cn("text-sm line-clamp-1", !email.read_at && "font-semibold")}>
                          {email.subject || t('header.noSubject')}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(email.created_at), 'dd. MMM, HH:mm', { locale: dateLocale })}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">{t('header.noEmailsYet')}</p>
              )}
            </div>

            {/* Settings menu */}
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                <Settings className="h-3.5 w-3.5" />
                {t('common.settings')}
              </h3>
              <div className="space-y-1">
                {profileMenuItems.map((item) => (
                  <button
                    key={item.to}
                    onClick={() => handleNavigate(item.to)}
                    className="w-full flex items-center gap-3 p-3 rounded-md hover:bg-muted transition-colors text-left"
                  >
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Logout */}
            <div className="pt-4 border-t border-border">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 p-3 rounded-md hover:bg-destructive/10 transition-colors text-left text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm">{t('common.logout')}</span>
              </button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );

  return (
    <header 
      className="h-16 flex items-center justify-between px-6 sticky top-0 z-20 print:hidden border-b border-sidebar-border" 
      data-no-print="true"
      style={isStudent ? { 
        backgroundColor: STUDENT_DARK_GREEN, 
        color: '#E8F5F0' 
      } : undefined}
    >
      
      {/* Left side - dynamic content from pages */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {leftContent}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4 shrink-0">
        {/* Dynamic right content from pages */}
        {rightContent}
        
        {/* Desktop: Full profile dropdown with notification */}
        {!isCompact && <DesktopProfileDropdown />}
        
        {/* Tablet/Mobile: Hamburger menu */}
        {isCompact && tabletMenuSheet}
      </div>
    </header>
  );
};
