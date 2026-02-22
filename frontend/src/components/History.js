import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { historyContent } from '../mockData';

const History = () => {
  const { language } = useLanguage();
  const content = historyContent[language];

  return (
    <section id="history" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {content.sections.map((section, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border border-orange-100"
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-xl mr-4">
                  {index + 1}
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {section.heading}
                </h3>
              </div>
              <p className="text-gray-700 leading-relaxed text-lg">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Additional Visual Element */}
        <div className="mt-16 relative">
          <div className="rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="https://customer-assets.emergentagent.com/job_areraj-mandir/artifacts/qxuf8gdw_shiv2.png"
              alt="Sacred Shivling"
              className="w-full h-96 object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl flex items-end justify-center pb-8">
            <p className="text-white text-2xl font-bold text-center px-4">
              {language === 'en' 
                ? 'Panchmukhi Swayambhu Shivling - A Divine Marvel'
                : 'पंचमुखी स्वयंभू शिवलिंग - एक दिव्य चमत्कार'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default History;
