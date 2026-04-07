import { Link } from 'react-router-dom';
import { Sun, Moon, ShoppingBag, Menu, X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { useState } from 'react';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useTranslation();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/shop', label: t('nav.shop') },
    { to: '/delivery', label: t('nav.delivery') },
    { to: '/about', label: t('nav.about') },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex flex-col items-center leading-none">
          <span className="text-gold-3d font-display text-3xl font-bold tracking-[0.15em]">LKB</span>
          <span className="text-[9px] font-body tracking-[0.2em] uppercase text-muted-foreground mt-0.5">Larisa Knit Boutique</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-body tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Language */}
          <div className="flex items-center gap-1 text-xs font-body tracking-wider">
            <button
              onClick={() => setLang('ru')}
              className={`px-1.5 py-0.5 rounded transition-colors ${lang === 'ru' ? 'text-foreground font-bold' : 'text-muted-foreground hover:text-foreground'}`}
            >
              RU
            </button>
            <span className="text-muted-foreground">|</span>
            <button
              onClick={() => setLang('en')}
              className={`px-1.5 py-0.5 rounded transition-colors ${lang === 'en' ? 'text-foreground font-bold' : 'text-muted-foreground hover:text-foreground'}`}
            >
              EN
            </button>
          </div>

          {/* Theme */}
          <button
            onClick={toggleTheme}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* Cart */}
          <Link to="/cart" className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
            <ShoppingBag size={18} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-accent text-accent-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className="block text-sm font-body tracking-widest uppercase text-muted-foreground hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
