import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/NordiScript.svg";

export const Footer = () => {
  const { t } = useTranslation();
  
  return (
    <footer className="bg-sidebar text-sidebar-foreground py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Logo and description */}
          <div className="md:col-span-2">
            <img src={logo} alt="Nordiscript" className="h-40 w-auto mb-4 brightness-0 invert opacity-90" />
            <p className="text-sidebar-foreground/70 max-w-sm">
              {t('footer.description')}
            </p>
          </div>

          {/* Product links */}
          <div>
            <h4 className="font-semibold mb-4 text-sidebar-foreground">{t('footer.product')}</h4>
            <ul className="space-y-3">
              <li>
                <a href="#features" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('navbar.features')}
                </a>
              </li>
              <li>
                <a href="#pricing" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('navbar.pricing')}
                </a>
              </li>
              <li>
                <Link to="/dashboard" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('footer.dashboard')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h4 className="font-semibold mb-4 text-sidebar-foreground">{t('footer.legal')}</h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a href="#" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a href="#" className="text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors">
                  {t('footer.gdpr')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-sidebar-border">
          <p className="text-sidebar-foreground/50 text-sm text-center">
            © {new Date().getFullYear()} Nordiscript AS. {t('footer.allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
};
