import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useLocation } from "react-router-dom";

export type PersonaType = "student" | null;

export interface PersonaTheme {
  name: string;
  /** @deprecated Use i18n key `persona.${name}.displayName` instead */
  displayName: string;
  /** i18n key for displayName */
  displayNameKey: string;
  primaryHue: number;
  primarySaturation: number;
  primaryLightness: number;
  glowColor: string;
  icon: string;
  /** @deprecated Use i18n key `persona.${name}.description` instead */
  description: string;
  /** i18n key for description */
  descriptionKey: string;
}

export const PERSONA_THEMES: Record<Exclude<PersonaType, null>, PersonaTheme> = {
  student: {
    name: "student",
    displayName: "Student", // Fallback only
    displayNameKey: "persona.student.displayName",
    primaryHue: 152,
    primarySaturation: 46,
    primaryLightness: 33,
    glowColor: "145 55% 80%",
    icon: "GraduationCap",
    description: "For studenter og akademikere", // Fallback only
    descriptionKey: "persona.student.description",
  },
};

interface PersonaContextType {
  persona: PersonaType;
  theme: PersonaTheme | null;
  isPersonaRoute: boolean;
  setPersonaOverride: (persona: PersonaType) => void;
}

// Initialize with a default value to prevent errors during module initialization
const defaultContextValue: PersonaContextType = {
  persona: null,
  theme: null,
  isPersonaRoute: false,
  setPersonaOverride: () => {},
};

const PersonaContext = createContext<PersonaContextType>(defaultContextValue);

function getPersonaFromPath(pathname: string): PersonaType {
  // Student is the only persona now
  if (pathname.startsWith("/student")) return "student";
  // Root path also maps to student
  if (pathname === "/") return "student";
  return null;
}

export function PersonaProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [personaOverride, setPersonaOverride] = useState<PersonaType>(null);

  const pathPersona = getPersonaFromPath(location.pathname);
  const persona = personaOverride || pathPersona;
  const theme = persona ? PERSONA_THEMES[persona] : null;
  const isPersonaRoute = pathPersona !== null;

  // Remember last visited persona route (used for dev auth bypass redirects)
  useEffect(() => {
    if (!pathPersona) return;
    try {
      localStorage.setItem('last-persona', pathPersona);
    } catch {
      // ignore
    }
  }, [pathPersona]);

  // Apply theme CSS variables when persona changes
  useEffect(() => {
    const root = document.documentElement;

    if (theme) {
      // Set persona-specific CSS variables
      root.style.setProperty("--persona-primary-h", String(theme.primaryHue));
      root.style.setProperty("--persona-primary-s", `${theme.primarySaturation}%`);
      root.style.setProperty("--persona-primary-l", `${theme.primaryLightness}%`);
      root.style.setProperty("--persona-glow", theme.glowColor);
      root.classList.add(`persona-${persona}`);

      if (import.meta.env.DEV) {
        // Debug: verify persona class + CSS vars are applied on <html>
        // eslint-disable-next-line no-console
        console.log("[persona] applied", {
          persona,
          classes: root.className,
          sidebarBg: getComputedStyle(root).getPropertyValue("--sidebar-background").trim(),
          dashboardHeader: getComputedStyle(root).getPropertyValue("--dashboard-header").trim(),
          dashboardSidebar: getComputedStyle(root).getPropertyValue("--dashboard-sidebar").trim(),
        });
      }

      // Remove other persona classes
      Object.keys(PERSONA_THEMES).forEach((p) => {
        if (p !== persona) {
          root.classList.remove(`persona-${p}`);
        }
      });
    } else {
      // Reset to default (student theme)
      root.style.removeProperty("--persona-primary-h");
      root.style.removeProperty("--persona-primary-s");
      root.style.removeProperty("--persona-primary-l");
      root.style.removeProperty("--persona-glow");
      Object.keys(PERSONA_THEMES).forEach((p) => {
        root.classList.remove(`persona-${p}`);
      });
    }
  }, [persona, theme]);

  // Clear override when navigating to a persona route
  useEffect(() => {
    if (isPersonaRoute) {
      setPersonaOverride(null);
    }
  }, [isPersonaRoute, location.pathname]);

  return (
    <PersonaContext.Provider
      value={{
        persona,
        theme,
        isPersonaRoute,
        setPersonaOverride,
      }}
    >
      {children}
    </PersonaContext.Provider>
  );
}

export function usePersona() {
  return useContext(PersonaContext);
}
