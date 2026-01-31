import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import logo from "@/assets/NordiScript.svg";
import { cn } from "@/lib/utils";
import { LanguageSelector } from "@/components/LanguageSelector";

export const LandingNavbar = () => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Navigation links
  const navLinks = [
    { label: t('nav.home'), href: "/" },
    { label: t('nav.security'), href: "/sikkerhet" },
    { label: t('nav.subscriptions'), href: "/abonnementer" },
    { label: t('nav.aboutUs'), href: "/om-oss" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  return (
    <nav 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled 
          ? "bg-card/80 backdrop-blur-md border-b border-primary/10" 
          : "bg-transparent"
      )}
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Inner container with max-width constraint */}
      <div className="max-w-[1280px] mx-auto px-6">
        {/* 3-Column Grid Layout */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center h-20">
          
          {/* Column 1: Logo (Left) */}
          <div className="flex items-center justify-start">
            <Link to="/" className="flex items-center">
              <img src={logo} alt="NordiScript" className="h-[6.25rem] w-auto" />
            </Link>
          </div>

          {/* Column 2: Nav Links (Center) - Desktop Only */}
          <div className="hidden lg:flex items-center justify-center gap-6 whitespace-nowrap">
            {navLinks.map((link) => {
              const isActive = link.href === "/" 
                ? location.pathname === "/" 
                : location.pathname === link.href;
              
              return (
                <Link
                  key={link.label}
                  to={link.href}
                  className={cn(
                    "text-sm font-medium transition-all duration-200 relative py-2 group",
                    isActive ? "text-primary" : "text-foreground/70 hover:text-foreground"
                  )}
                >
                  {link.label}
                  {/* Hover/Active underline */}
                  <span 
                    className={cn(
                      "absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full transition-all duration-200 origin-center bg-primary",
                      isActive 
                        ? "opacity-100 scale-x-100" 
                        : "opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              );
            })}
          </div>

          {/* Column 3: Actions (Right) - Desktop */}
          <div className="hidden lg:flex items-center justify-end gap-4">
            <LanguageSelector />

            {/* CTA Button with Login on the right */}
            <div className="flex items-center gap-3">
              <Link to={t('routes.getStarted')}>
                <Button 
                  size="sm" 
                  className="px-6 rounded-full shadow-md transition-all duration-200 glow-button hover:shadow-lg"
                >
                  {t('common.getStarted')}
                </Button>
              </Link>
              <Link 
                to="/auth" 
                className="text-sm font-medium transition-colors whitespace-nowrap text-foreground/70 hover:text-foreground"
              >
                {t('common.login')}
              </Link>
            </div>
          </div>

          {/* Mobile: Hamburger Menu Button (Right) */}
          <div className="lg:hidden flex items-center justify-end">
            <button
              className="p-2 rounded-lg transition-colors text-foreground hover:bg-primary/5"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu - Fixed overlay with scroll */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-20 z-40 animate-fade-in bg-background">
          <div className="h-full overflow-y-auto overscroll-contain pb-safe">
            <div className="flex flex-col gap-2 p-4">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                
                return (
                  <Link
                    key={link.label}
                    to={link.href}
                    className={cn(
                      "py-3 px-4 text-sm font-medium transition-colors rounded-xl",
                      isActive 
                        ? "text-primary bg-primary/5" 
                        : "text-foreground/80 hover:text-foreground hover:bg-primary/5"
                    )}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="flex flex-col gap-3 pt-4 mt-2 border-t border-primary/10">
                <div className="flex items-center justify-between px-4">
                  <span className="text-sm text-muted-foreground">{t('nav.language')}</span>
                  <LanguageSelector variant="minimal" />
                </div>
                <Link 
                  to="/auth" 
                  className="py-3 px-4 text-sm font-medium rounded-xl transition-colors text-center text-foreground/80 hover:text-foreground hover:bg-primary/5"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t('common.login')}
                </Link>
                <Link to={t('routes.getStarted')} onClick={() => setIsMenuOpen(false)}>
                  <Button className="w-full rounded-full glow-button">
                    {t('common.getStarted')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
