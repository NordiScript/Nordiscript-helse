import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Shield, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth } from "@/hooks/useAuth";
import { useSuperAdminRole } from "@/hooks/useSuperAdminRole";
const AdminLogin = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const { isSuperAdmin, isLoading: isCheckingRole } = useSuperAdminRole();

  // If already logged in as super_admin, redirect to superadmin dashboard
  useEffect(() => {
    if (user && !isCheckingRole) {
      if (isSuperAdmin) {
        navigate("/superadmin", { replace: true });
      } else if (user) {
        // Logged in but not super_admin
        setError(t("adminLogin.noAccess"));
      }
    }
  }, [user, isSuperAdmin, isCheckingRole, navigate, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { error: signInError } = await signIn(email, password);
      
      if (signInError) {
        setError(t("adminLogin.invalidCredentials"));
        setIsLoading(false);
        return;
      }

      // Role check will happen via useEffect after auth state updates
    } catch {
      setError(t("adminLogin.genericError"));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 mb-4">
            <Shield className="h-8 w-8 text-amber-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{t("adminLogin.title")}</h1>
          <p className="text-slate-400 text-sm">{t("adminLogin.restrictedAccess")}</p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/20">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">{t("adminLogin.email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("adminLogin.emailPlaceholder")}
              required
              className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">{t("adminLogin.password")}</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("adminLogin.passwordPlaceholder")}
                required
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-amber-500 focus:ring-amber-500 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading || isCheckingRole}
            className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-medium"
          >
            {isLoading || isCheckingRole ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                {t("adminLogin.loggingIn")}
              </>
            ) : (
              t("adminLogin.loginButton")
            )}
          </Button>
        </form>

        {/* Back link */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate("/")}
            className="text-sm text-slate-500 hover:text-slate-400 transition-colors"
          >
            {t("adminLogin.backToHome")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
