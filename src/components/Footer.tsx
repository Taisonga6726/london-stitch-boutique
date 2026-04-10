import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import logo from '@/assets/logo.png';
import { useTranslation } from '@/contexts/LanguageContext';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border bg-card mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <img src={logo} alt="Lora's Craft" className="h-20 w-auto mb-3 logo-glow" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t('hero.subtitle')}
            </p>
          </div>

          {/* Links */}
          <div className="space-y-2">
            <Link to="/delivery" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('nav.delivery')}
            </Link>
            <Link to="/privacy" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('nav.privacy')}
            </Link>
            <Link to="/terms" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('nav.terms')}
            </Link>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-semibold mb-3">{t('footer.contact')}</h4>
            <p className="text-sm text-muted-foreground">hello@lorascraft.com</p>
            <div className="mt-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Instagram size={16} />
                {t('footer.followUs')}
              </a>
            </div>
          </div>
        </div>

        <div className="yarn-border mt-8 mb-4" />
        <p className="text-xs text-muted-foreground text-center">{t('footer.rights')}</p>
      </div>
    </footer>
  );
};

export default Footer;