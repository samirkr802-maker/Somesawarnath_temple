import React from 'react';
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const { language } = useLanguage();

  const quickLinks = {
    en: [
      { name: 'Home', href: '#home' },
      { name: 'About', href: '#about' },
      { name: 'History', href: '#history' },
      { name: 'Darshan Timings', href: '#darshan' },
      { name: 'Festivals', href: '#festivals' },
      { name: 'Gallery', href: '#gallery' }
    ],
    hi: [
      { name: 'मुख्य पृष्ठ', href: '#home' },
      { name: 'परिचय', href: '#about' },
      { name: 'इतिहास', href: '#history' },
      { name: 'दर्शन समय', href: '#darshan' },
      { name: 'त्यौहार', href: '#festivals' },
      { name: 'गैलरी', href: '#gallery' }
    ]
  };

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Temple Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                ॐ
              </div>
              <div>
                <h3 className="text-2xl font-bold">
                  {language === 'en' ? 'Someshwar Nath Mandir' : 'सोमेश्वर नाथ मंदिर'}
                </h3>
                <p className="text-orange-400 text-sm">
                  {language === 'en' ? 'Kashi of Bihar' : 'बिहार का काशी'}
                </p>
              </div>
            </div>
            <p className="text-gray-400 mb-4 leading-relaxed">
              {language === 'en' 
                ? 'A 2000-year-old sacred Siddh Peeth featuring the divine Panchmukhi Swayambhu Shivling. Experience the spiritual heritage and divine blessings at one of Bihar\'s most revered temples.'
                : '2000 साल पुराना पवित्र सिद्धपीठ जिसमें दिव्य पंचमुखी स्वयंभू शिवलिंग है। बिहार के सबसे पूजनीय मंदिरों में से एक में आध्यात्मिक विरासत और दिव्य आशीर्वाद का अनुभव करें।'}
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xl font-bold mb-4">
              {language === 'en' ? 'Quick Links' : 'त्वरित लिंक'}
            </h4>
            <ul className="space-y-2">
              {quickLinks[language].map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-gray-400 hover:text-orange-400 transition-colors"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-xl font-bold mb-4">
              {language === 'en' ? 'Contact' : 'संपर्क'}
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-gray-400">
                <MapPin className="h-5 w-5 text-orange-400 flex-shrink-0 mt-1" />
                <span className="text-sm">
                  {language === 'en' 
                    ? 'Areraj, East Champaran, Bihar - 845301'
                    : 'अरेराज, पूर्वी चंपारण, बिहार - 845301'}
                </span>
              </li>
              <li className="flex items-start space-x-2 text-gray-400">
                <Phone className="h-5 w-5 text-orange-400 flex-shrink-0 mt-1" />
                <span className="text-sm">+91 XXXXX XXXXX</span>
              </li>
              <li className="flex items-start space-x-2 text-gray-400">
                <Mail className="h-5 w-5 text-orange-400 flex-shrink-0 mt-1" />
                <span className="text-sm">info@someshwarnath.org</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm text-center md:text-left">
              © 2024 {language === 'en' ? 'Someshwar Nath Mandir. All rights reserved.' : 'सोमेश्वर नाथ मंदिर। सर्वाधिकार सुरक्षित।'}
            </p>
            <p className="text-gray-400 text-sm">
              {language === 'en' ? 'Har Har Mahadev' : 'हर हर महादेव'} 🙏
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
