import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/NordiScript.svg";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { LanguageSelector } from "@/components/LanguageSelector";

// Neutral color scheme for non-persona pages
const NEUTRAL_COLORS = {
  primary: "#12141d",
  secondary: "#4a4e69",
};

interface LandingFooterProps {
  hideCTA?: boolean;
  variant?: "default" | "neutral";
}

export const LandingFooter = ({ hideCTA = false, variant = "default" }: LandingFooterProps) => {
  const { t } = useTranslation();
  const isNeutral = variant === "neutral";

  const footerLinks = {
    product: [
      { label: t('footer.features'), href: "/#how-it-works" },
      { label: t('footer.pricing'), href: "/#pricing" },
    ],
    company: [
      { label: t('nav.aboutUs'), href: "/om-oss" },
      { label: t('footer.contact'), href: "/kontakt" },
    ],
    legal: [
      { label: t('footer.privacy'), href: "/student/personvern" },
      { label: t('footer.terms'), href: "/student/vilkar" },
      { label: t('footer.cookies'), href: "/cookies" },
    ],
  };

  return (
    <footer 
      className="py-20 relative z-20 text-white"
      style={{ backgroundColor: NEUTRAL_COLORS.primary }}
    >
      <div className="container mx-auto px-4">
        {/* CTA Section */}
        {!hideCTA && (
        <div className="text-center mb-16 pb-16 border-b border-white/10">
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            {t('footer.ctaTitle')}
          </h3>
          <p className="text-white/70 text-lg mb-8 max-w-xl mx-auto">
            {t('footer.ctaSubtitle')}
          </p>
          <Link to={t('routes.getStarted')}>
            <Button 
              size="lg" 
              className="bg-white hover:bg-white/90 rounded-full px-8 py-6 text-lg gap-2"
              style={{ color: NEUTRAL_COLORS.primary }}
            >
              {t('footer.ctaButton')}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
        )}
        
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-1">
            {/* Logo - aligned with headings */}
            <div className="mb-5 -mt-2">
              <img src={logo} alt="NordiScript" className="h-12 w-auto brightness-0 invert" />
            </div>
            {/* Description - aligns with links below headings */}
            <p className="text-white/60 leading-relaxed mb-4">
              {t('footer.brandDescription')}
            </p>
            <LanguageSelector variant="minimal" className="text-white/70 hover:text-white hover:bg-white/10" />
          </div>
          
          {/* Links */}
          <div>
            <h4 className="font-semibold mb-5 text-lg">{t('footer.product')}</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.href} 
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-5 text-lg">{t('footer.company')}</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  {link.href.startsWith('mailto') ? (
                    <a 
                      href={link.href} 
                      className="text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link 
                      to={link.href} 
                      className="text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-5 text-lg">{t('footer.legal')}</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link 
                    to={link.href} 
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <p className="text-white/50">
              {t('footer.copyright', { year: new Date().getFullYear() })}
            </p>
            <Link 
              to="/admin-login" 
              className="text-white/20 hover:text-white/40 transition-colors text-xs"
            >
              {t('common.admin')}
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/auth" className="text-white/60 hover:text-white transition-colors">
              {t('common.login')}
            </Link>
            <Link to={t('routes.getStarted')}>
              <Button 
                size="lg" 
                className="bg-white hover:bg-white/90 rounded-full px-8"
                style={{ color: NEUTRAL_COLORS.primary }}
              >
                {t('common.getStarted')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
