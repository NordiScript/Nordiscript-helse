import { usePersona } from "@/contexts/PersonaContext";

/**
 * Hook that returns student-themed button class names
 * Uses cool teal-green colors to match the updated sidebar palette
 * Primary color: #3D7A6B (hsl 168 42% 36%)
 * 
 * Glassy style: Semi-transparent buttons matching the modern SaaS aesthetic
 * - glassy: Default transparent style for secondary actions
 * - glassyPrimary: Solid but slightly translucent for primary CTAs
 */
export function useStudentButtonStyles() {
  const { persona } = usePersona();
  const isStudent = persona === 'student';

  return {
    isStudent,
    // Glassy button (semi-transparent teal-green) - default for most buttons
    glassy: isStudent 
      ? "student-glassy-btn" 
      : "",
    // Glassy primary (solid but refined) - for primary CTAs like Save, Start Recording
    glassyPrimary: isStudent 
      ? "student-glassy-primary" 
      : "",
    // Icon badge styling for icon containers
    iconBadge: isStudent 
      ? "student-icon-badge" 
      : "",
    // Primary button (solid cool teal-green) - uses semantic primary via CSS vars
    primary: isStudent 
      ? "student-glassy-primary" 
      : "",
    // Outline button (glassy style) - uses glassy styling
    outline: isStudent 
      ? "student-glassy-btn" 
      : "",
    // Default variant override - uses glassy styling
    default: isStudent 
      ? "student-glassy-btn" 
      : "",
    // Hero variant override - uses glassy primary (solid green, darker on hover)
    hero: isStudent 
      ? "student-glassy-primary text-white hover:text-white" 
      : "",
  };
}
