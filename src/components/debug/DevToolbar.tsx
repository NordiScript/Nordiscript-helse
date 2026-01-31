import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDevMode } from '@/contexts/DevModeContext';
import { useAuth } from '@/hooks/useAuth';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Bug, 
  User, 
  Shield, 
  Crown, 
  ChevronUp, 
  ChevronDown,
  Eye,
  EyeOff,
  X,
  ExternalLink,
  Stethoscope,
  GraduationCap,
  HardHat,
  Briefcase,
  LogIn,
  LogOut,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ROLE_CONFIG = {
  user: { labelKey: 'devToolbar.user', icon: User, color: 'bg-blue-500' },
  admin: { labelKey: 'devToolbar.orgAdmin', icon: Shield, color: 'bg-amber-500' },
  super_admin: { labelKey: 'devToolbar.superAdmin', icon: Crown, color: 'bg-purple-500' },
} as const;

const PERSONA_CONFIG = {
  helse: { labelKey: 'devToolbar.helse', icon: Stethoscope, color: 'bg-fuchsia-700' },
  student: { labelKey: 'devToolbar.student', icon: GraduationCap, color: 'bg-emerald-600' },
  field: { labelKey: 'devToolbar.field', icon: HardHat, color: 'bg-orange-500' },
  business: { labelKey: 'devToolbar.business', icon: Briefcase, color: 'bg-blue-600' },
} as const;

const QUICK_NAV = [
  { path: '/dashboard', labelKey: 'devToolbar.dashboard', role: 'user' },
  { path: '/org-admin', labelKey: 'devToolbar.orgAdmin', role: 'admin' },
  { path: '/superadmin', labelKey: 'devToolbar.superAdmin', role: 'super_admin' },
] as const;

export function DevToolbar() {
  const { t } = useTranslation();
  const { isDevMode, devRole, setDevRole, bypassAuth, setBypassAuth } = useDevMode();
  const { user, signIn, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [showQuickLogin, setShowQuickLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Get current persona from localStorage
  const getCurrentPersona = (): keyof typeof PERSONA_CONFIG => {
    try {
      const stored = localStorage.getItem('last-persona');
      if (stored === 'helse' || stored === 'student' || stored === 'field' || stored === 'business') {
        return stored;
      }
    } catch {
      // ignore
    }
    return 'helse';
  };

  const [currentPersona, setCurrentPersonaState] = useState<keyof typeof PERSONA_CONFIG>(getCurrentPersona);

  // Only render in dev mode
  if (!isDevMode) return null;

  // Determine current view context based on route
  const getRouteContext = () => {
    const path = location.pathname;
    if (path.startsWith('/superadmin')) return 'super_admin';
    if (path.startsWith('/org-admin')) return 'admin';
    if (path.startsWith('/dashboard') || path.startsWith('/settings')) return 'user';
    // Check persona-specific dashboard routes
    if (path.startsWith('/helse/dashboard') || path.startsWith('/student/dashboard') || 
        path.startsWith('/field/dashboard') || path.startsWith('/business/dashboard')) return 'user';
    return 'public';
  };

  const getRouteContextLabel = (context: string) => {
    switch (context) {
      case 'super_admin': return t('devToolbar.superAdmin');
      case 'admin': return t('devToolbar.orgAdmin');
      case 'user': return t('devToolbar.dashboard');
      default: return t('devToolbar.public');
    }
  };

  const routeContext = getRouteContext();
  const activeRole = devRole || (routeContext !== 'public' ? routeContext : null);

  // Navigate to a route with the appropriate role override
  const handleQuickNav = (path: string, role: 'user' | 'admin' | 'super_admin') => {
    // Set the role override first
    setDevRole(role);
    // Ensure bypass is enabled
    if (!bypassAuth) {
      setBypassAuth(true);
    }
    // Navigate after a short delay to ensure state is set
    setTimeout(() => {
      navigate(path);
    }, 50);
  };

  // Switch persona and navigate to that persona's dashboard
  const handlePersonaSwitch = (persona: keyof typeof PERSONA_CONFIG) => {
    try {
      localStorage.setItem('last-persona', persona);
    } catch {
      // ignore
    }
    setCurrentPersonaState(persona);
    setDevRole('user');
    if (!bypassAuth) {
      setBypassAuth(true);
    }
    setTimeout(() => {
      navigate(`/${persona}/dashboard`);
    }, 50);
  };

  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    
    setIsLoggingIn(true);
    try {
      await signIn(loginEmail, loginPassword);
      toast.success(t('devToolbar.loggedInAs') + ' ' + loginEmail);
      setShowQuickLogin(false);
      setLoginEmail('');
      setLoginPassword('');
    } catch (error) {
      toast.error(t('devToolbar.loginFailed') + ': ' + (error as Error).message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success(t('devToolbar.loggedOut'));
    } catch (error) {
      toast.error(t('devToolbar.logoutFailed'));
    }
  };

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 left-4 z-[99999] p-2 bg-slate-800 text-white rounded-full shadow-lg hover:bg-slate-700 transition-colors"
        title={t('devToolbar.showDevToolbar')}
      >
        <Bug className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-[99999] font-mono text-xs">
      {/* Collapsed view */}
      <div 
        className={cn(
          "bg-slate-900 text-white rounded-lg shadow-2xl border border-slate-700 overflow-hidden",
          "transition-all duration-200"
        )}
      >
        {/* Header bar - always visible */}
        <div className="flex items-center gap-2 px-3 py-2 bg-slate-800">
          <Bug className="h-4 w-4 text-emerald-400" />
          <span className="text-emerald-400 font-semibold">DEV</span>
          
          {/* Current route context */}
          <span 
            className={cn(
              "ml-2 px-2 py-0.5 rounded text-[10px] font-medium",
              routeContext === 'super_admin' && "bg-purple-500/20 text-purple-300",
              routeContext === 'admin' && "bg-amber-500/20 text-amber-300",
              routeContext === 'user' && "bg-blue-500/20 text-blue-300",
              routeContext === 'public' && "bg-slate-500/20 text-slate-300",
            )}
          >
            {getRouteContextLabel(routeContext)}
          </span>

          {/* Override indicator */}
          {devRole && (
            <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-medium">
              {t('devToolbar.override')}: {t(ROLE_CONFIG[devRole].labelKey)}
            </span>
          )}

          {/* Auth bypass indicator */}
          {bypassAuth && (
            <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-300 text-[10px] font-medium flex items-center gap-1">
              <EyeOff className="h-3 w-3" />
              {t('devToolbar.bypass')}
            </span>
          )}

          <div className="flex-1" />

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
          
          <button
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Expanded panel */}
        {isExpanded && (
          <div className="p-3 space-y-3 border-t border-slate-700">
            {/* Quick Login Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="text-slate-500">{t('devToolbar.userLabel')}: </span>
                  {user ? (
                    <span className="text-emerald-400">{user.email}</span>
                  ) : (
                    <span className="text-red-400">{t('devToolbar.notLoggedIn')}</span>
                  )}
                </div>
                {user ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-3 w-3 mr-1" />
                    {t('devToolbar.logout')}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                    onClick={() => setShowQuickLogin(!showQuickLogin)}
                  >
                    <LogIn className="h-3 w-3 mr-1" />
                    {t('devToolbar.quickLogin')}
                  </Button>
                )}
              </div>

              {/* Quick login form */}
              {showQuickLogin && !user && (
                <form onSubmit={handleQuickLogin} className="space-y-2 p-2 bg-slate-800 rounded-lg">
                  <Input
                    type="email"
                    placeholder={t('devToolbar.email')}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="h-7 text-xs bg-slate-900 border-slate-600"
                  />
                  <Input
                    type="password"
                    placeholder={t('devToolbar.password')}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="h-7 text-xs bg-slate-900 border-slate-600"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full h-7 text-xs bg-emerald-600 hover:bg-emerald-500"
                    disabled={isLoggingIn}
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        {t('devToolbar.loggingIn')}
                      </>
                    ) : (
                      t('devToolbar.login')
                    )}
                  </Button>
                  <p className="text-[10px] text-slate-500">
                    {t('devToolbar.dbOperationsRequireAuth')}
                  </p>
                </form>
              )}
            </div>

            {/* Current path */}
            <div className="text-slate-400">
              <span className="text-slate-500">{t('devToolbar.route')}: </span>
              <span className="text-cyan-400">{location.pathname}</span>
            </div>

            {/* Auth bypass toggle */}
            <div className="flex items-center justify-between py-2 border-t border-slate-700">
              <div className="flex items-center gap-2">
                {bypassAuth ? (
                  <EyeOff className="h-4 w-4 text-yellow-400" />
                ) : (
                  <Eye className="h-4 w-4 text-slate-400" />
                )}
                <span className="text-slate-300">{t('devToolbar.bypassAuth')}</span>
              </div>
              <Switch
                checked={bypassAuth}
                onCheckedChange={setBypassAuth}
                className="data-[state=checked]:bg-yellow-500"
              />
            </div>

            {/* Quick navigation - THE KEY FEATURE */}
            <div className="space-y-2 pt-2 border-t border-slate-700">
              <div className="text-slate-500 text-[10px] uppercase tracking-wide">
                {t('devToolbar.quickNav')}
              </div>
              <div className="flex gap-2">
                {QUICK_NAV.map((nav) => {
                  const config = ROLE_CONFIG[nav.role];
                  const Icon = config.icon;
                  const isActive = location.pathname.startsWith(nav.path);
                  
                  return (
                    <Button
                      key={nav.path}
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={cn(
                        "text-xs h-8",
                        isActive && config.color,
                        !isActive && "border-slate-600 text-slate-300 hover:bg-slate-700"
                      )}
                      onClick={() => handleQuickNav(nav.path, nav.role)}
                    >
                      <Icon className="h-3 w-3 mr-1" />
                      {t(nav.labelKey)}
                      <ExternalLink className="h-3 w-3 ml-1 opacity-50" />
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Persona selector */}
            <div className="space-y-2 pt-2 border-t border-slate-700">
              <div className="text-slate-500 text-[10px] uppercase tracking-wide">
                {t('devToolbar.personaNav')}
              </div>
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(PERSONA_CONFIG) as Array<keyof typeof PERSONA_CONFIG>).map((persona) => {
                  const config = PERSONA_CONFIG[persona];
                  const Icon = config.icon;
                  const isActive = currentPersona === persona;
                  
                  return (
                    <Button
                      key={persona}
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={cn(
                        "text-xs h-8",
                        isActive && config.color,
                        !isActive && "border-slate-600 text-slate-300 hover:bg-slate-700"
                      )}
                      onClick={() => handlePersonaSwitch(persona)}
                    >
                      <Icon className="h-3 w-3 mr-1" />
                      {t(config.labelKey)}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Role override buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-700">
              <div className="text-slate-500 text-[10px] uppercase tracking-wide">
                {t('devToolbar.manualRoleOverride')}
              </div>
              <div className="flex gap-2">
                {(Object.keys(ROLE_CONFIG) as Array<keyof typeof ROLE_CONFIG>).map((role) => {
                  const config = ROLE_CONFIG[role];
                  const Icon = config.icon;
                  const isActive = devRole === role;
                  
                  return (
                    <Button
                      key={role}
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      className={cn(
                        "text-xs h-8",
                        isActive && config.color,
                        !isActive && "border-slate-600 text-slate-300 hover:bg-slate-700"
                      )}
                      onClick={() => setDevRole(isActive ? null : role)}
                    >
                      <Icon className="h-3 w-3 mr-1" />
                      {t(config.labelKey)}
                    </Button>
                  );
                })}
              </div>
              {devRole && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-full text-xs text-slate-400 hover:text-white"
                  onClick={() => setDevRole(null)}
                >
                  {t('devToolbar.removeRoleOverride')}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
