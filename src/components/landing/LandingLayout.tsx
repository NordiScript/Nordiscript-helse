import { LandingNavbar } from "./LandingNavbar";
import { LandingFooter } from "./LandingFooter";
import { MeshBackground } from "./MeshBackground";
import { PERSONA_THEMES } from "@/contexts/PersonaContext";

interface LandingLayoutProps {
  children: React.ReactNode;
  hideFooterCTA?: boolean;
  variant?: "default" | "neutral";
}

export const LandingLayout = ({ children, hideFooterCTA = false, variant = "default" }: LandingLayoutProps) => {
  const isNeutral = variant === "neutral";
  
  return (
    <div 
      className="min-h-screen relative"
      style={isNeutral ? { backgroundColor: '#fafafa' } : undefined}
    >
      {/* Background - either mesh or neutral glow */}
      {isNeutral ? (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div 
            className="absolute left-[10%] md:left-[20%] w-[300px] md:w-[400px] lg:w-[500px] h-[300px] md:h-[400px] lg:h-[500px] rounded-full opacity-60 blur-[80px] md:blur-[100px] animate-float"
            style={{ 
              background: `hsl(${PERSONA_THEMES.student.glowColor})`,
              top: "10%",
            }}
          />
          <div 
            className="absolute right-[10%] md:right-[15%] w-[250px] md:w-[350px] lg:w-[450px] h-[250px] md:h-[350px] lg:h-[450px] rounded-full opacity-50 blur-[70px] md:blur-[90px] animate-float-reverse"
            style={{ 
              background: `hsl(${PERSONA_THEMES.student.glowColor})`,
              top: "45%",
            }}
          />
        </div>
      ) : (
        <MeshBackground />
      )}
      
      <LandingNavbar />
      <main className="relative z-10">{children}</main>
      <LandingFooter hideCTA={hideFooterCTA} variant={variant} />
    </div>
  );
};
