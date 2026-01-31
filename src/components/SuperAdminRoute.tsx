import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useSuperAdminRole } from "@/hooks/useSuperAdminRole";
import { useDevMode } from "@/contexts/DevModeContext";
import { Loader2, Shield } from "lucide-react";

interface SuperAdminRouteProps {
  children: ReactNode;
}

const SuperAdminRoute = ({ children }: SuperAdminRouteProps) => {
  const { user, loading: authLoading } = useAuth();
  const { isSuperAdmin, isLoading: roleLoading } = useSuperAdminRole();
  const { isDevMode, bypassAuth, devRole } = useDevMode();

  // In dev mode with bypass and super_admin role, skip ALL checks including loading
  if (isDevMode && bypassAuth && devRole === 'super_admin') {
    return <>{children}</>;
  }

  // Show loading state while checking auth/role (only if not bypassing)
  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 mb-4">
            <Shield className="h-8 w-8 text-amber-400" />
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifiserer tilgang...</span>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to admin login
  if (!user) {
    return <Navigate to="/admin-login" replace />;
  }

  // Logged in but not super_admin - redirect to dashboard
  if (!isSuperAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default SuperAdminRoute;
