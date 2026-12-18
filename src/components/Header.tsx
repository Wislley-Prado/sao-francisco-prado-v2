import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, X, Calendar, Fish } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useOptimizedData';
import { useTranslation } from 'react-i18next';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { data: settings } = useSiteSettings();
  const { t, i18n } = useTranslation();

  const navItems = [
    { name: t('nav.home'), href: '/', hash: '' },
    { name: t('nav.ranchos'), href: '/ranchos', hash: '' },
    { name: t('nav.pousadas'), href: '/pousadas', hash: '' },
    { name: t('nav.pacotes'), href: '/pacotes', hash: '' },
    { name: t('nav.blog'), href: '/blog', hash: '' },
    { name: t('nav.live'), href: '/live', hash: '' },
    { name: t('nav.calendario'), href: '/calendario-de-pesca', hash: '' },
    { name: t('nav.dam'), href: '/nivel-da-represa', hash: '' },
    { name: t('nav.venda'), href: '/vendas', hash: '' },
  ];

  const handleNavClick = (href: string, hash: string) => {
    setIsMenuOpen(false);
    
    if (hash) {
      if (location.pathname === '/') {
        const element = document.getElementById(hash);
        element?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          const element = document.getElementById(hash);
          element?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      navigate(href);
    }
  };

  return (
    <header className="bg-rio-blue shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Fish className="h-8 w-8 text-white" />
            <div className="text-white">
              <h1 className="text-2xl font-bold">PradoAqui</h1>
              <p className="text-xs text-blue-200">Rio São Francisco</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4 lg:space-x-5 text-sm lg:text-base whitespace-nowrap">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href, item.hash)}
                className="text-white hover:text-sand-beige transition-colors duration-200 bg-transparent border-none cursor-pointer"
              >
                {item.name}
              </button>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => i18n.changeLanguage(i18n.language.startsWith('pt') ? 'en' : 'pt')}
              className="text-white hover:text-sand-beige transition-colors duration-200 bg-transparent border border-white/20 rounded-xl px-3 py-1.5 text-sm font-semibold flex items-center gap-1.5 cursor-pointer hover:border-white/40"
              title={i18n.language.startsWith('pt') ? "Change language to English" : "Mudar idioma para Português"}
            >
              <span>{i18n.language.startsWith('pt') ? '🇺🇸 EN' : '🇧🇷 PT'}</span>
            </button>

            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white text-white hover:bg-white hover:text-rio-blue"
              onClick={() => {
                const link = settings?.reserva_button_link || 'https://wa.me/5538988320108';
                window.open(link, '_blank', 'noopener,noreferrer');
              }}
            >
              <Calendar className="h-4 w-4 mr-2" />
              {t('buttons.reservar')}
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:bg-white hover:bg-opacity-10"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden pb-4">
            <nav className="flex flex-col space-y-4">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.href, item.hash)}
                  className="text-white hover:text-sand-beige transition-colors duration-200 py-2 bg-transparent border-none cursor-pointer text-left"
                >
                  {item.name}
                </button>
              ))}
              <div className="flex flex-col space-y-2 pt-4">
                <button
                  onClick={() => {
                    i18n.changeLanguage(i18n.language.startsWith('pt') ? 'en' : 'pt');
                    setIsMenuOpen(false);
                  }}
                  className="text-white hover:text-sand-beige transition-colors duration-200 py-2 bg-transparent border border-white/20 rounded-xl px-3 text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:border-white/40"
                >
                  <span>{i18n.language.startsWith('pt') ? '🇺🇸 English' : '🇧🇷 Português'}</span>
                </button>

                <Button
                  variant="outline"
                  size="sm"
                  className="bg-transparent border-white text-white hover:bg-white hover:text-rio-blue"
                  onClick={() => {
                    const link = settings?.reserva_button_link || 'https://wa.me/5538988320108';
                    window.open(link, '_blank', 'noopener,noreferrer');
                  }}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  {t('buttons.reservar')}
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
