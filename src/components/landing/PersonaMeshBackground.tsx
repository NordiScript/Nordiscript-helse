import { usePersona } from "@/contexts/PersonaContext";
import { motion } from "framer-motion";

// Generate orb colors dynamically from persona theme values
const generateOrbColors = (
  hue: number,
  saturation: number,
  lightness: number,
  isDark: boolean
) => {
  if (isDark) {
    // Dark mode: deeper, more subtle colors
    return {
      orb1: `${hue} ${saturation - 15}% ${lightness + 8}%`,
      orb2: `${hue - 3} ${saturation - 20}% ${lightness + 5}%`,
      orb3: `${hue + 3} ${saturation - 18}% ${lightness + 10}%`,
      orb4: `${hue - 4} ${saturation - 25}% ${lightness + 6}%`,
    };
  }
  // Light mode: softer, more vibrant colors
  return {
    orb1: `${hue} ${saturation - 18}% ${lightness + 22}%`,
    orb2: `${hue - 3} ${saturation - 23}% ${lightness + 20}%`,
    orb3: `${hue + 3} ${saturation - 20}% ${lightness + 25}%`,
    orb4: `${hue - 4} ${saturation - 28}% ${lightness + 21}%`,
  };
};

export const PersonaMeshBackground = () => {
  const { persona, theme } = usePersona();
  
  // Check if dark mode is active
  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  
  // Get theme values or use defaults
  const primaryHue = theme?.primaryHue ?? 329;
  const primarySaturation = theme?.primarySaturation ?? 78;
  const primaryLightness = theme?.primaryLightness ?? 38;
  
  // Generate orb colors based on theme
  const orbColorsLight = generateOrbColors(primaryHue, primarySaturation, primaryLightness, false);
  const orbColorsDark = generateOrbColors(primaryHue, primarySaturation, primaryLightness, true);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {/* Base background - adapts to dark mode */}
      <div className="absolute inset-0 bg-[#FAFAFA] dark:bg-[hsl(220,20%,10%)] transition-colors duration-300" />
      
      {/* Primary large orb - top left (Light mode) */}
      <motion.div 
        key={`orb1-light-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.85, 
          scale: 1,
          x: [0, 30, -20, 20, 0],
          y: [0, -20, 30, 20, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut" },
          scale: { duration: 0.8, ease: "easeOut" },
          x: { duration: 20, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 20, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full dark:hidden"
        style={{ 
          top: "-10%", 
          left: "-5%",
          background: `radial-gradient(circle, hsl(${orbColorsLight.orb1}) 0%, hsl(${orbColorsLight.orb1} / 0.5) 50%, transparent 70%)`,
          width: "600px",
          height: "600px",
          filter: "blur(60px)",
        }} 
      />
      
      {/* Primary large orb - top left (Dark mode) */}
      <motion.div 
        key={`orb1-dark-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.6, 
          scale: 1,
          x: [0, 30, -20, 20, 0],
          y: [0, -20, 30, 20, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut" },
          scale: { duration: 0.8, ease: "easeOut" },
          x: { duration: 20, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 20, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full hidden dark:block"
        style={{ 
          top: "-10%", 
          left: "-5%",
          background: `radial-gradient(circle, hsl(${orbColorsDark.orb1}) 0%, hsl(${orbColorsDark.orb1} / 0.4) 50%, transparent 70%)`,
          width: "600px",
          height: "600px",
          filter: "blur(80px)",
        }} 
      />
      
      {/* Secondary orb - top right (Light mode) */}
      <motion.div 
        key={`orb2-light-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.75, 
          scale: 1,
          x: [0, -40, 30, -30, 0],
          y: [0, 20, -30, 10, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.1 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.1 },
          x: { duration: 25, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 25, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full dark:hidden"
        style={{ 
          top: "20%", 
          right: "-5%",
          background: `radial-gradient(circle, hsl(${orbColorsLight.orb2}) 0%, hsl(${orbColorsLight.orb2} / 0.5) 50%, transparent 70%)`,
          width: "500px",
          height: "500px",
          filter: "blur(50px)",
        }} 
      />
      
      {/* Secondary orb - top right (Dark mode) */}
      <motion.div 
        key={`orb2-dark-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.5, 
          scale: 1,
          x: [0, -40, 30, -30, 0],
          y: [0, 20, -30, 10, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.1 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.1 },
          x: { duration: 25, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 25, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full hidden dark:block"
        style={{ 
          top: "20%", 
          right: "-5%",
          background: `radial-gradient(circle, hsl(${orbColorsDark.orb2}) 0%, hsl(${orbColorsDark.orb2} / 0.4) 50%, transparent 70%)`,
          width: "500px",
          height: "500px",
          filter: "blur(70px)",
        }} 
      />
      
      {/* Tertiary orb - bottom left (Light mode) */}
      <motion.div 
        key={`orb3-light-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.7, 
          scale: 1,
          x: [0, 20, -30, 30, 0],
          y: [0, -30, 20, -10, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.2 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.2 },
          x: { duration: 22, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 22, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full dark:hidden"
        style={{ 
          bottom: "-5%", 
          left: "5%",
          background: `radial-gradient(circle, hsl(${orbColorsLight.orb3}) 0%, hsl(${orbColorsLight.orb3} / 0.5) 50%, transparent 70%)`,
          width: "550px",
          height: "550px",
          filter: "blur(55px)",
        }} 
      />
      
      {/* Tertiary orb - bottom left (Dark mode) */}
      <motion.div 
        key={`orb3-dark-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.45, 
          scale: 1,
          x: [0, 20, -30, 30, 0],
          y: [0, -30, 20, -10, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.2 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.2 },
          x: { duration: 22, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 22, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full hidden dark:block"
        style={{ 
          bottom: "-5%", 
          left: "5%",
          background: `radial-gradient(circle, hsl(${orbColorsDark.orb3}) 0%, hsl(${orbColorsDark.orb3} / 0.35) 50%, transparent 70%)`,
          width: "550px",
          height: "550px",
          filter: "blur(75px)",
        }} 
      />
      
      {/* Quaternary orb - center right (Light mode) */}
      <motion.div 
        key={`orb4-light-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.6, 
          scale: 1,
          x: [0, -20, 30, -20, 0],
          y: [0, 30, -20, 20, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.3 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.3 },
          x: { duration: 18, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 18, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full dark:hidden"
        style={{ 
          top: "45%", 
          right: "20%",
          background: `radial-gradient(circle, hsl(${orbColorsLight.orb4}) 0%, hsl(${orbColorsLight.orb4} / 0.4) 50%, transparent 70%)`,
          width: "400px",
          height: "400px",
          filter: "blur(45px)",
        }} 
      />
      
      {/* Quaternary orb - center right (Dark mode) */}
      <motion.div 
        key={`orb4-dark-${persona}`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ 
          opacity: 0.4, 
          scale: 1,
          x: [0, -20, 30, -20, 0],
          y: [0, 30, -20, 20, 0],
        }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ 
          opacity: { duration: 0.8, ease: "easeOut", delay: 0.3 },
          scale: { duration: 0.8, ease: "easeOut", delay: 0.3 },
          x: { duration: 18, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 18, repeat: Infinity, ease: "easeInOut" },
        }}
        className="absolute rounded-full hidden dark:block"
        style={{ 
          top: "45%", 
          right: "20%",
          background: `radial-gradient(circle, hsl(${orbColorsDark.orb4}) 0%, hsl(${orbColorsDark.orb4} / 0.3) 50%, transparent 70%)`,
          width: "400px",
          height: "400px",
          filter: "blur(60px)",
        }} 
      />
      
      {/* Subtle dot pattern overlay - light mode */}
      <div 
        className="absolute inset-0 opacity-[0.015] dark:hidden"
        style={{
          backgroundImage: `radial-gradient(circle, hsl(220 15% 30%) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />
      
      {/* Subtle dot pattern overlay - dark mode */}
      <div 
        className="absolute inset-0 opacity-[0.03] hidden dark:block"
        style={{
          backgroundImage: `radial-gradient(circle, hsl(220 15% 60%) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />
    </div>
  );
};
