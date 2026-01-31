import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Loader2 } from "lucide-react";

/**
 * Redirects users from legacy /dashboard route to their persona-specific dashboard.
 * If no persona is set, redirects to helse/dashboard as default.
 */
export function DashboardRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, loading } = useUserProfile();

  useEffect(() => {
    if (loading) return;

    const persona = profile?.persona;
    
    // Map persona to dashboard route
    const personaRoutes: Record<string, string> = {
      helse: '/helse/dashboard',
      student: '/student/dashboard',
      field: '/field/dashboard',
      business: '/business/dashboard',
    };

    // Get the sub-path after /dashboard (e.g., /dashboard/archive -> /archive)
    const subPath = location.pathname.replace(/^\/dashboard/, '');
    
    // Determine the target persona dashboard
    const basePath = persona && personaRoutes[persona] 
      ? personaRoutes[persona] 
      : '/helse/dashboard'; // Default to helse if no persona

    // Navigate to persona-specific dashboard with same sub-path
    const targetPath = subPath ? `${basePath}${subPath}` : basePath;
    
    navigate(targetPath, { replace: true });
  }, [profile, loading, navigate, location.pathname]);

  // Show loading while determining redirect
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}
