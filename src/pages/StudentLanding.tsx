import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { PersonaMeshBackground } from "@/components/landing/PersonaMeshBackground";
import { StudentHeroSection } from "@/components/landing/student/StudentHeroSection";
import { StudentValuePropSection } from "@/components/landing/student/StudentValuePropSection";
import { StudentProcessSection } from "@/components/landing/student/StudentProcessSection";
import { StudentCalloutSection } from "@/components/landing/student/StudentCalloutSection";
import { StudentUseCasesSection } from "@/components/landing/student/StudentUseCasesSection";

const StudentLanding = () => {
  return (
    <div className="min-h-screen relative landing-surface">
      {/* Persona-themed mesh background with student green orbs */}
      <PersonaMeshBackground />
      
      <LandingNavbar />
      <main className="relative z-10 [&>*]:block">
        <StudentHeroSection />
        <StudentValuePropSection />
        <StudentProcessSection />
        <StudentCalloutSection />
        <StudentUseCasesSection />
      </main>
      <LandingFooter />
    </div>
  );
};

export default StudentLanding;
