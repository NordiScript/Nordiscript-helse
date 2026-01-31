import { Outlet, useLocation } from "react-router-dom";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardMeshBackground } from "@/components/dashboard/DashboardMeshBackground";
import { SupportChatWidget } from "@/components/support/SupportChatWidget";
import { OnboardingGuard } from "@/components/OnboardingGuard";
import { useUserProfile } from "@/hooks/useUserProfile";
import { usePersona } from "@/contexts/PersonaContext";
import { TutorialProvider } from "@/contexts/TutorialContext";
import { TutorialOverlay } from "@/components/tutorial/TutorialOverlay";
import { HeaderProvider } from "@/contexts/HeaderContext";
import { SidebarProvider, useSidebar } from "@/contexts/SidebarContext";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

const DashboardContent = () => {
  const location = useLocation();
  const { profile } = useUserProfile();
  const { setPersonaOverride } = usePersona();
  const { collapsed } = useSidebar();

  // Set persona from user profile when in legacy /dashboard routes
  useEffect(() => {
    if (profile?.persona && !location.pathname.match(/^\/(helse|student|field|business)\//)) {
      setPersonaOverride(profile.persona);
    }
  }, [profile?.persona, location.pathname, setPersonaOverride]);

  return (
    <div className="min-h-screen bg-background relative">
      {/* Animated mesh background like landing pages */}
      <DashboardMeshBackground />
      
      {/* Fixed sidebar on the left edge */}
      <DashboardSidebar />
      
      {/* Main container with header and content */}
      <div className={cn(
        "flex flex-col min-h-screen transition-all duration-150",
        collapsed ? "ml-14" : "ml-[179px]"
      )}>
        {/* Full-width header at the top */}
        <DashboardHeader />
        
        {/* Main content area */}
        <main className="flex-1 px-6 pb-6 pt-4 print:px-0 print:pb-0 print:pt-0 relative z-10 text-sm">
          <Outlet />
        </main>
      </div>
      
      {/* Tutorial overlay */}
      <TutorialOverlay />
      
      {/* Floating support chat widget */}
      <SupportChatWidget />
    </div>
  );
};

const DashboardLayout = () => {
  return (
    <OnboardingGuard>
      <TutorialProvider>
        <HeaderProvider>
          <SidebarProvider>
            <DashboardContent />
          </SidebarProvider>
        </HeaderProvider>
      </TutorialProvider>
    </OnboardingGuard>
  );
};

export default DashboardLayout;
