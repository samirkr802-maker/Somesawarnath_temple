import React from 'react';
import { Plane, Train, Bus, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { directionsData } from '../mockData';

const Directions = () => {
  const { language } = useLanguage();
  const content = directionsData[language];

  const iconMap = {
    Plane: Plane,
    Train: Train,
    Bus: Bus
  };

  return (
    <section id="directions" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
        </div>

        {/* Transportation Methods */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {content.methods.map((method, index) => {
            const IconComponent = iconMap[method.icon];
            return (
              <div
                key={index}
                className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-orange-200"
              >
                <div className="flex items-center justify-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center">
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">
                  {method.mode}
                </h3>
                <p className="text-gray-700 leading-relaxed text-center">
                  {method.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Nearby Places */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {language === 'en' ? 'Nearby Major Cities' : 'निकटतम प्रमुख शहर'}
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {content.nearbyPlaces.map((place, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-5 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow border border-orange-100"
              >
                <div className="flex items-center space-x-3">
                  <MapPin className="h-6 w-6 text-orange-500" />
                  <span className="text-lg font-semibold text-gray-900">
                    {place.name}
                  </span>
                </div>
                <span className="text-orange-600 font-bold text-lg">
                  {place.distance}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="mt-16 rounded-2xl overflow-hidden shadow-2xl border-2 border-orange-200">
          <div className="bg-gradient-to-r from-orange-100 to-amber-100 p-12 text-center">
            <MapPin className="h-16 w-16 text-orange-600 mx-auto mb-4" />
            <h4 className="text-2xl font-bold text-gray-900 mb-2">
              {language === 'en' ? 'Temple Location' : 'मंदिर का स्थान'}
            </h4>
            <p className="text-gray-700 text-lg">
              {language === 'en' 
                ? 'Someshwar Nath Mandir, Areraj, East Champaran, Bihar - 845301'
                : 'सोमेश्वर नाथ मंदिर, अरेराज, पूर्वी चंपारण, बिहार - 845301'}
            </p>
            <a
              href="https://maps.google.com/?q=Someshwar+Nath+Mandir+Areraj"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-6 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg hover:shadow-lg transition-all"
            >
              {language === 'en' ? 'Open in Google Maps' : 'गूगल मैप्स में खोलें'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Directions;
