import React from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { festivalsData } from '../mockData';

const Festivals = () => {
  const { language } = useLanguage();
  const content = festivalsData[language];

  return (
    <section id="festivals" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {content.festivals.map((festival, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-white to-orange-50 rounded-2xl shadow-lg hover:shadow-2xl transition-all p-8 border border-orange-200 hover:scale-105"
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center mr-4">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {festival.name}
                </h3>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-4">
                {festival.description}
              </p>
              
              <div className="pt-4 border-t border-orange-200">
                <p className="text-orange-600 font-semibold flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  {festival.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Festival Image */}
        <div className="mt-16 relative rounded-2xl overflow-hidden shadow-2xl">
          <img
            src="https://customer-assets.emergentagent.com/job_areraj-mandir/artifacts/uhqvy6qb_shiv7.jpg"
            alt="Festival Crowd"
            className="w-full h-96 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center pb-8">
            <p className="text-white text-2xl sm:text-3xl font-bold text-center px-4">
              {language === 'en' 
                ? 'Millions Gather During Shravan & Mahashivratri'
                : 'श्रावण और महाशिवरात्रि में लाखों श्रद्धालु'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Festivals;
