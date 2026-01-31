import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

type DevRole = 'user' | 'admin' | 'super_admin' | null;

interface DevModeContextType {
  isDevMode: boolean;
  devRole: DevRole;
  setDevRole: (role: DevRole) => void;
  bypassAuth: boolean;
  setBypassAuth: (bypass: boolean) => void;
}

const DevModeContext = createContext<DevModeContextType | undefined>(undefined);

// Only enable dev mode in development
const IS_DEV = import.meta.env.DEV;

export function DevModeProvider({ children }: { children: ReactNode }) {
  const [devRole, setDevRoleState] = useState<DevRole>(() => {
    if (!IS_DEV) return null;
    const stored = localStorage.getItem('dev-role');
    return (stored as DevRole) || null;
  });

  const [bypassAuth, setBypassAuthState] = useState(() => {
    if (!IS_DEV) return false;
    return localStorage.getItem('dev-bypass-auth') === 'true';
  });

  const setDevRole = (role: DevRole) => {
    setDevRoleState(role);
    if (role) {
      localStorage.setItem('dev-role', role);
    } else {
      localStorage.removeItem('dev-role');
    }
  };

  const setBypassAuth = (bypass: boolean) => {
    setBypassAuthState(bypass);
    if (bypass) {
      localStorage.setItem('dev-bypass-auth', 'true');
    } else {
      localStorage.removeItem('dev-bypass-auth');
    }
  };

  return (
    <DevModeContext.Provider
      value={{
        isDevMode: IS_DEV,
        devRole,
        setDevRole,
        bypassAuth,
        setBypassAuth,
      }}
    >
      {children}
    </DevModeContext.Provider>
  );
}

export function useDevMode() {
  const context = useContext(DevModeContext);
  if (context === undefined) {
    throw new Error('useDevMode must be used within a DevModeProvider');
  }
  return context;
}
