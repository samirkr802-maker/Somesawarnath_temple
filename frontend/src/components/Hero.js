import React from 'react';
import { MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { templeInfo } from '../mockData';

const Hero = () => {
  const { language } = useLanguage();

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://customer-assets.emergentagent.com/job_areraj-mandir/artifacts/uvvbv5y7_shiv1.jpg"
          alt="Someshwar Nath Mandir"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="mb-6 inline-block">
          <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-5xl shadow-2xl">
            ॐ
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-4 drop-shadow-lg">
          {templeInfo.name[language]}
        </h1>

        <div className="inline-block bg-gradient-to-r from-orange-400 to-amber-500 px-6 py-2 rounded-full mb-6">
          <p className="text-xl sm:text-2xl font-semibold text-white">
            {templeInfo.nickname[language]}
          </p>
        </div>

        <div className="flex items-center justify-center space-x-2 text-white text-lg mb-8">
          <MapPin className="h-5 w-5 text-orange-400" />
          <p className="drop-shadow-md">
            {templeInfo.location[language]} • {templeInfo.distance[language]}
          </p>
        </div>

        <p className="text-xl sm:text-2xl text-white/90 max-w-3xl mx-auto mb-8 leading-relaxed drop-shadow-md">
          {language === 'en' 
            ? '2000+ Years of Divine Heritage • Panchmukhi Swayambhu Shivling • Ancient Siddh Peeth'
            : '2000+ वर्षों की दिव्य विरासत • पंचमुखी स्वयंभू शिवलिंग • प्राचीन सिद्धपीठ'}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => document.querySelector('#darshan').scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
          >
            {language === 'en' ? 'Darshan Timings' : 'दर्शन समय'}
          </button>
          <button
            onClick={() => document.querySelector('#about').scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 bg-white/20 backdrop-blur-md text-white font-semibold rounded-lg border-2 border-white/50 hover:bg-white/30 transition-all"
          >
            {language === 'en' ? 'Learn More' : 'और जानें'}
          </button>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent z-10"></div>
    </section>
  );
};

export default Hero;
