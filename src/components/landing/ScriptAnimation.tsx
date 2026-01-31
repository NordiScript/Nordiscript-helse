import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ScriptAnimationProps {
  text: string;
  className?: string;
  delay?: number;
}

export const ScriptAnimation = ({ text, className = "", delay = 0 }: ScriptAnimationProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay * 1000);
    
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.span
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ 
            duration: 0.8, 
            ease: [0.22, 1, 0.36, 1],
          }}
          className={`inline-block bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent ${className}`}
        >
          {text}
        </motion.span>
      ) : (
        <span className="inline-block opacity-0">{text}</span>
      )}
    </AnimatePresence>
  );
};
