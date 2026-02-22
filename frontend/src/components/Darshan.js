import React from 'react';
import { Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { darshanTimings } from '../mockData';

const Darshan = () => {
  const { language } = useLanguage();
  const content = darshanTimings[language];

  return (
    <section id="darshan" className="py-20 bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-orange-200">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-6">
              <div className="flex items-center justify-center space-x-3">
                <Clock className="h-8 w-8 text-white" />
                <h3 className="text-2xl font-bold text-white">
                  {language === 'en' ? 'Temple Schedule' : 'मंदिर का समय'}
                </h3>
              </div>
            </div>

            <div className="p-8">
              <div className="space-y-4">
                {content.schedule.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <span className="text-lg font-semibold text-gray-900">
                        {item.time}
                      </span>
                    </div>
                    <span className="text-lg font-medium text-orange-600">
                      {item.timing}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl border-l-4 border-orange-500">
                <p className="text-gray-800 leading-relaxed">
                  <span className="font-bold">{language === 'en' ? 'Special Note:' : 'विशेष नोट:'}</span> {content.note}
                </p>
              </div>
            </div>
          </div>

          {/* Additional Info Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-orange-200">
              <h4 className="text-xl font-bold text-gray-900 mb-3">
                {language === 'en' ? 'Abhishek Timings' : 'अभिषेक समय'}
              </h4>
              <p className="text-gray-700">
                {language === 'en' 
                  ? 'Morning: 5:00 AM - 11:00 AM\nEvening: 5:00 PM - 8:00 PM'
                  : 'प्रातः: सुबह 5:00 - 11:00\nसंध्या: शाम 5:00 - 8:00'}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-orange-200">
              <h4 className="text-xl font-bold text-gray-900 mb-3">
                {language === 'en' ? 'Prasad Distribution' : 'प्रसाद वितरण'}
              </h4>
              <p className="text-gray-700">
                {language === 'en' 
                  ? 'After Morning Aarti: 5:30 AM\nAfter Evening Aarti: 7:30 PM'
                  : 'प्रातः आरती के बाद: 5:30\nसंध्या आरती के बाद: 7:30'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Darshan;
