import React, { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { 
  Archive, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  LayoutDashboard, 
  HelpCircle,
  FileEdit,
  BookOpen,
  Upload,
  Users
} from "lucide-react";
import { TutorialButton } from "@/components/tutorial/TutorialButton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import logo from "@/assets/NordiScript.svg";
import { useAuth } from "@/hooks/useAuth";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useSidebar } from "@/contexts/SidebarContext";

// Student-only nav configuration
const STUDENT_NAV_CONFIG = {
  mainAction: { icon: BookOpen, labelKey: "sidebar.recordLecture", path: "new" },
  archiveLabel: "sidebar.lectureArchive",
  additionalItems: [
    { to: "upload", icon: Upload, labelKey: "sidebar.uploadPdf" },
  ],
};

export const DashboardSidebar = () => {
  const { t } = useTranslation();
  const { collapsed, setCollapsed } = useSidebar();
  const [isHovering, setIsHovering] = useState(false);
  const [waitingForMouseLeave, setWaitingForMouseLeave] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const location = useLocation();
  const { isAdmin, isSuperAdmin } = useAdminRole();

  // Determine if sidebar should show expanded content
  const showExpanded = !collapsed || isHovering;
  // Determine if sidebar is in overlay mode (hovering while collapsed)
  const isOverlayMode = collapsed && isHovering;

  const handleNavClick = () => {
    setIsHovering(false);
    setWaitingForMouseLeave(true);
  };

  // Get base path for navigation - simplified for student only
  const basePath = useMemo(() => {
    const match = location.pathname.match(/^\/student\/dashboard/);
    if (match) return "/student/dashboard";
    return "/dashboard";
  }, [location.pathname]);

  const navItems = useMemo(() => {
    const items = [
      { to: basePath, icon: LayoutDashboard, label: t('sidebar.dashboard') },
      { to: `${basePath}/${STUDENT_NAV_CONFIG.mainAction.path}`, icon: STUDENT_NAV_CONFIG.mainAction.icon, label: t(STUDENT_NAV_CONFIG.mainAction.labelKey) },
      { to: `${basePath}/note/new`, icon: FileEdit, label: t('sidebar.newNote') },
      { to: `${basePath}/archive`, icon: Archive, label: t(STUDENT_NAV_CONFIG.archiveLabel) },
    ];

    // Add additional items (upload PDF)
    STUDENT_NAV_CONFIG.additionalItems.forEach(item => {
      items.push({
        to: `${basePath}/${item.to}`,
        icon: item.icon,
        label: t(item.labelKey),
      });
    });

    // Add Teams
    items.push({ to: `${basePath}/teams`, icon: Users, label: t('studyHub.teams.title') });

    // Add FAQ
    items.push({ to: `${basePath}/faq`, icon: HelpCircle, label: t('sidebar.faq') });

    return items;
  }, [basePath, t]);

  const showAdminNav = isAdmin || isSuperAdmin;
  const isAdminActive = location.pathname.includes("/settings");

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowLeaveDialog(true);
  };

  const handleConfirmLeave = () => {
    setShowLeaveDialog(false);
    navigate("/");
  };

  return (
    <>
      <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sidebar.leaveDashboard')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('sidebar.leaveConfirmation')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLeave}>
              {t('sidebar.goToFrontpage')}
            </AlertDialogAction>
          </AlertDialogFooter>
      </AlertDialogContent>
      </AlertDialog>
      
      <aside
        data-no-print="true"
        onMouseMove={(e) => {
          if (!collapsed || isHovering || waitingForMouseLeave) return;
          const target = e.target as HTMLElement | null;
          if (target?.closest?.('[data-hover-ignore="true"]')) return;
          setIsHovering(true);
        }}
        onMouseLeave={() => {
          setIsHovering(false);
          setWaitingForMouseLeave(false);
        }}
        className={cn(
          "fixed left-0 top-0 h-screen flex flex-col transition-all duration-150 z-40 print:hidden text-sm overflow-hidden",
          "border-r",
          collapsed ? "w-14" : "w-[179px]",
          isOverlayMode && "w-[179px] shadow-xl"
        )}
        style={{
          backgroundColor: '#1A2A29',
          color: '#E8F0ED',
          borderColor: '#24383A'
        }}
      >
        {/* Header: Logo + Toggle */}
        <div 
          data-hover-ignore="true"
          className={cn(
            "h-16 flex items-center px-3 relative",
            collapsed && !isHovering ? "justify-center" : "justify-between"
          )}
        >
          {showExpanded && (
            <button 
              onClick={handleLogoClick}
              className="hover:opacity-90 transition-opacity"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.3)) drop-shadow(0 0 16px rgba(255, 255, 255, 0.15))'
              }}
            >
              <img 
                src={logo} 
                alt="Nordiscript" 
                className="h-14 w-auto" 
                style={{ filter: 'brightness(0) invert(1)' }} 
              />
            </button>
          )}
          
          <div data-hover-ignore="true" className="px-1 py-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setCollapsed(!collapsed);
                setIsHovering(false);
                setWaitingForMouseLeave(false);
              }}
              data-hover-ignore="true"
              className="h-8 w-8 rounded-[5px] border bg-[#24383A] border-[#2F4845] text-[#C8DED6] hover:bg-[#2F4845] hover:text-white"
            >
              {collapsed && !isHovering ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          </div>
          
          <div className="absolute -right-px top-0 bottom-0 w-px bg-[#24383A]" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.to === basePath 
                ? location.pathname === basePath
                : location.pathname.startsWith(item.to) && item.to !== basePath;
              
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === basePath}
                    onClick={handleNavClick}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] transition-all duration-200 relative",
                      isActive
                        ? "bg-[#24383A] text-[#E8F5F0]"
                        : "text-[#A8C0B8] hover:text-[#D8ECE4] hover:shadow-[0_0_8px_hsl(168,42%,50%,0.25)]"
                    )}
                    style={isActive ? {
                      boxShadow: '0 0 12px rgba(180, 210, 200, 0.35), 0 0 20px rgba(180, 210, 200, 0.15)'
                    } : undefined}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#4A9F8C]" />
                    )}
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className={cn(
                      "font-medium text-sm whitespace-nowrap transition-opacity duration-150",
                      showExpanded ? "opacity-100" : "opacity-0"
                    )}>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section */}
        <div className="p-2 space-y-1">
          <TutorialButton collapsed={collapsed && !isHovering} />
          
          {showAdminNav && (
            <>
              <Separator className="mb-1 bg-[#2F4845]" />
              <NavLink
                to={`${basePath}/settings`}
                onClick={handleNavClick}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] transition-all duration-200 w-full",
                  isAdminActive
                    ? "bg-[#24383A] text-[#E8F5F0]"
                    : "text-[#A8C0B8] hover:text-[#D8ECE4]"
                )}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span className={cn(
                  "font-medium text-sm whitespace-nowrap transition-opacity duration-150",
                  showExpanded ? "opacity-100" : "opacity-0"
                )}>{t('sidebar.settings')}</span>
              </NavLink>
            </>
          )}

          <Separator className="my-1 bg-[#2F4845]" />
          
          <button
            onClick={signOut}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] transition-all duration-200 w-full text-[#A8C0B8] hover:text-[#D8ECE4]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={cn(
              "font-medium text-sm whitespace-nowrap transition-opacity duration-150",
              showExpanded ? "opacity-100" : "opacity-0"
            )}>{t('sidebar.logout')}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
