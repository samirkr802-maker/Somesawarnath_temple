import React, { useState } from 'react';
import { Menu, X, Globe, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const navItems = {
    en: [
      { name: 'Home', href: '#home', route: '/' },
      { name: 'About', href: '#about' },
      { name: 'History', href: '#history' },
      { name: 'Darshan', href: '#darshan' },
      { name: 'Festivals', href: '#festivals' },
      { name: 'Events', route: '/events' },
      { name: 'Blog', route: '/blog' },
      { name: 'Live Darshan', route: '/live-darshan' },
      { name: 'Contact', href: '#contact' }
    ],
    hi: [
      { name: 'मुख्य पृष्ठ', href: '#home', route: '/' },
      { name: 'परिचय', href: '#about' },
      { name: 'इतिहास', href: '#history' },
      { name: 'दर्शन', href: '#darshan' },
      { name: 'त्यौहार', href: '#festivals' },
      { name: 'कार्यक्रम', route: '/events' },
      { name: 'ब्लॉग', route: '/blog' },
      { name: 'लाइव दर्शन', route: '/live-darshan' },
      { name: 'संपर्क', href: '#contact' }
    ]
  };

  const handleNavClick = (item) => {
    if (item.route) {
      navigate(item.route);
      setIsMenuOpen(false);
    } else if (item.href) {
      if (isHomePage) {
        scrollToSection(item.href);
      } else {
        navigate('/');
        setTimeout(() => scrollToSection(item.href), 100);
      }
    }
  };

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo/Title */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
              ॐ
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-orange-600">
                {language === 'en' ? 'Someshwar Nath Mandir' : 'सोमेश्वर नाथ मंदिर'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                {language === 'en' ? 'Kashi of Bihar' : 'बिहार का काशी'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-4">
            {navItems[language].map((item, index) => (
              <button
                key={index}
                onClick={() => handleNavClick(item)}
                className="text-gray-700 hover:text-orange-600 font-medium transition-colors text-sm"
              >
                {item.name}
              </button>
            ))}
            <Button
              size="sm"
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => navigate('/donate')}
            >
              <Heart className="h-4 w-4 mr-1" />
              {language === 'en' ? 'Donate' : 'दान करें'}
            </Button>
          </nav>

          {/* Language Toggle & Mobile Menu */}
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className="flex items-center space-x-2"
            >
              <Globe className="h-4 w-4" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </Button>

            <button
              className="lg:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="lg:hidden py-4 border-t">
            <div className="flex flex-col space-y-3">
              {navItems[language].map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleNavClick(item)}
                  className="text-left text-gray-700 hover:text-orange-600 font-medium py-2 transition-colors"
                >
                  {item.name}
                </button>
              ))}
              <Button
                className="bg-orange-600 hover:bg-orange-700 mt-2"
                onClick={() => {
                  navigate('/donate');
                  setIsMenuOpen(false);
                }}
              >
                <Heart className="h-4 w-4 mr-2" />
                {language === 'en' ? 'Donate' : 'दान करें'}
              </Button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
