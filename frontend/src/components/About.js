import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { aboutContent } from '../mockData';

const About = () => {
  const { language } = useLanguage();
  const content = aboutContent[language];

  return (
    <section id="about" className="py-20 bg-gradient-to-b from-white to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {content.title}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://customer-assets.emergentagent.com/job_areraj-mandir/artifacts/pma9e577_shiv4.jpg"
                alt="Temple Complex"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl -z-10"></div>
          </div>

          {/* Content */}
          <div>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              {content.description}
            </p>

            <div className="space-y-4">
              {content.features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-orange-500 flex-shrink-0 mt-1" />
                  <p className="text-gray-800 text-lg">{feature}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-gradient-to-r from-orange-100 to-amber-100 rounded-xl border-l-4 border-orange-500">
              <p className="text-gray-800 font-medium">
                {language === 'en' 
                  ? 'The temple is a sacred confluence of faith, mythology, and cultural heritage, attracting millions of devotees annually.'
                  : 'यह मंदिर आस्था, पौराणिक कथाओं और सांस्कृतिक विरासत का एक पवित्र संगम है, जो सालाना लाखों श्रद्धालुओं को आकर्षित करता है।'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
