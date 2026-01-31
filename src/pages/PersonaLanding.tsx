import { usePersona } from "@/contexts/PersonaContext";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { SecuritySection } from "@/components/landing/SecuritySection";
import { PricingSection } from "@/components/landing/PricingSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { PersonaMeshBackground } from "@/components/landing/PersonaMeshBackground";
import { CollaborationSection } from "@/components/landing/CollaborationSection";

const PersonaLanding = () => {
  const { persona } = usePersona();
  const isStudent = persona === "student";

  return (
    <div className="min-h-screen relative landing-surface">
      {/* Persona-themed mesh background */}
      <PersonaMeshBackground />
      
      <LandingNavbar />
      <main className="relative z-10 [&>*]:block">
        <HeroSection />
        {isStudent && <CollaborationSection />}
        <HowItWorksSection />
        <SecuritySection />
        <PricingSection />
        <AboutSection />
      </main>
      <LandingFooter />
    </div>
  );
};

export default PersonaLanding;
