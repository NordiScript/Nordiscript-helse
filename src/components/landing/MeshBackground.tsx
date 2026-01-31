import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export const MeshBackground = () => {
  const [scrollY, setScrollY] = useState(0);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Dark mode uses brighter, more vibrant glows; Light mode uses softer tones
  const orbStyles = isDark
    ? {
        orb1: 'radial-gradient(circle, hsl(329 55% 48% / 0.5) 0%, hsl(328 50% 42% / 0.2) 40%, transparent 70%)',
        orb2: 'radial-gradient(circle, hsl(326 50% 45% / 0.45) 0%, hsl(328 45% 50% / 0.18) 40%, transparent 70%)',
        orb3: 'radial-gradient(circle, hsl(332 50% 40% / 0.4) 0%, hsl(329 48% 45% / 0.15) 50%, transparent 70%)',
        orb4: 'radial-gradient(circle, hsl(328 48% 48% / 0.45) 0%, hsl(329 45% 52% / 0.2) 45%, transparent 70%)',
        orb5: 'radial-gradient(circle, hsl(329 52% 45% / 0.48) 0%, hsl(330 48% 50% / 0.22) 40%, transparent 70%)',
        orb6: 'radial-gradient(circle, hsl(326 45% 50% / 0.4) 0%, hsl(328 42% 45% / 0.15) 50%, transparent 70%)',
      }
    : {
        orb1: 'radial-gradient(circle, hsl(329 65% 50% / 0.4) 0%, hsl(328 58% 45% / 0.15) 40%, transparent 70%)',
        orb2: 'radial-gradient(circle, hsl(326 55% 52% / 0.45) 0%, hsl(328 50% 55% / 0.2) 40%, transparent 70%)',
        orb3: 'radial-gradient(circle, hsl(332 58% 48% / 0.35) 0%, hsl(329 52% 50% / 0.15) 50%, transparent 70%)',
        orb4: 'radial-gradient(circle, hsl(328 52% 55% / 0.4) 0%, hsl(329 48% 58% / 0.18) 45%, transparent 70%)',
        orb5: 'radial-gradient(circle, hsl(329 58% 48% / 0.42) 0%, hsl(328 52% 52% / 0.2) 40%, transparent 70%)',
        orb6: 'radial-gradient(circle, hsl(326 52% 52% / 0.38) 0%, hsl(329 48% 48% / 0.15) 50%, transparent 70%)',
      };

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Orb 1 - Top right - Main purple */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '900px',
          height: '900px',
          top: `${-100 + scrollY * 0.08}px`,
          right: '-150px',
          background: orbStyles.orb1,
          filter: 'blur(60px)',
        }}
      />
      
      {/* Orb 2 - Left side, mid-page - Lavender */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '800px',
          height: '800px',
          top: `${600 - scrollY * 0.05}px`,
          left: '-200px',
          background: orbStyles.orb2,
          filter: 'blur(50px)',
        }}
      />
      
      {/* Orb 3 - Center-right - Deep purple */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '700px',
          height: '700px',
          top: `${1400 + scrollY * 0.04}px`,
          right: '5%',
          background: orbStyles.orb3,
          filter: 'blur(55px)',
        }}
      />
      
      {/* Orb 4 - Lower left - Bright lavender */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '850px',
          height: '850px',
          top: `${2200 - scrollY * 0.06}px`,
          left: '-100px',
          background: orbStyles.orb4,
          filter: 'blur(50px)',
        }}
      />
      
      {/* Orb 5 - Far bottom right - Main purple */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '750px',
          height: '750px',
          top: `${3200 + scrollY * 0.05}px`,
          right: '-100px',
          background: orbStyles.orb5,
          filter: 'blur(48px)',
        }}
      />

      {/* Orb 6 - Extra mid-section - Soft glow */}
      <div 
        className="absolute rounded-full transition-all duration-500"
        style={{
          width: '600px',
          height: '600px',
          top: `${4000 - scrollY * 0.04}px`,
          left: '30%',
          background: orbStyles.orb6,
          filter: 'blur(52px)',
        }}
      />
    </div>
  );
};
