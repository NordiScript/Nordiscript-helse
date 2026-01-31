import { Navigate } from "react-router-dom";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAdminRole } from "@/hooks/useAdminRole";
import { useDevMode } from "@/contexts/DevModeContext";
import { Loader2 } from "lucide-react";

interface OrgAdminRouteProps {
  children: React.ReactNode;
}

/**
 * Route guard for organization administrators.
 * Allows access if the user:
 * 1. Has 'admin' role AND belongs to an organization
 * 2. Is a super_admin (they can access anything)
 * 
 * Redirects to dashboard if user doesn't have access.
 */
const OrgAdminRoute = ({ children }: OrgAdminRouteProps) => {
  const { organization, loading: profileLoading } = useUserProfile();
  const { isAdmin, isSuperAdmin, isLoading: adminLoading } = useAdminRole();
  const { isDevMode, bypassAuth, devRole } = useDevMode();

  // In dev mode with bypass and admin or super_admin role, skip checks
  if (isDevMode && bypassAuth && (devRole === 'admin' || devRole === 'super_admin')) {
    return <>{children}</>;
  }

  const isLoading = profileLoading || adminLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Super admins can access everything
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  // Must belong to an organization
  if (!organization?.id) {
    return <Navigate to="/dashboard" replace />;
  }

  // Must be admin within the organization
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default OrgAdminRoute;
