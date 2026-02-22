import React, { useState } from 'react';
import { ArrowLeft, Video, Clock, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';

const LiveDarshanPageContent = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  
  // You can configure this YouTube Live Stream ID from admin panel or env
  const YOUTUBE_LIVE_ID = "jfKfPfyJRdk"; // Replace with actual live stream ID
  const isLiveNow = false; // This can be toggled from backend/admin panel

  const aartiTimings = [
    { name: language === 'en' ? 'Morning Aarti' : 'प्रातः आरती', name_hi: 'प्रातः आरती', time: '06:00 AM' },
    { name: language === 'en' ? 'Afternoon Aarti' : 'दोपहर आरती', name_hi: 'दोपहर आरती', time: '12:00 PM' },
    { name: language === 'en' ? 'Evening Aarti' : 'संध्या आरती', name_hi: 'संध्या आरती', time: '06:00 PM' },
    { name: language === 'en' ? 'Night Aarti' : 'रात्रि आरती', name_hi: 'रात्रि आरती', time: '08:00 PM' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <Header />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
          <div className="flex items-center gap-3 mb-4">
            <Video className="h-8 w-8" />
            <h1 className="text-4xl md:text-5xl font-bold">
              {language === 'en' ? 'Live Darshan' : 'लाइव दर्शन'}
            </h1>
          </div>
          <p className="text-xl text-orange-100">
            {language === 'en' 
              ? 'Experience divine blessings from anywhere, anytime'
              : 'कहीं से भी, किसी भी समय दिव्य आशीर्वाद का अनुभव करें'
            }
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Live Stream */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Live Status Badge */}
              {isLiveNow && (
                <div className="bg-red-600 text-white px-4 py-2 flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                  </span>
                  <span className="font-semibold">
                    {language === 'en' ? 'LIVE NOW' : 'अभी लाइव'}
                  </span>
                </div>
              )}

              {/* YouTube Embed */}
              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${YOUTUBE_LIVE_ID}?autoplay=0&rel=0`}
                  title="Live Darshan - Someshwar Nath Mandir"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Stream Info */}
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {language === 'en' ? 'Someshwar Nath Mandir - Live Darshan' : 'सोमेश्वर नाथ मंदिर - लाइव दर्शन'}
                </h2>
                <p className="text-gray-600">
                  {language === 'en' 
                    ? 'Watch live darshan and aarti ceremonies from the holy temple of Someshwar Nath, Areraj. Connect with the divine energy and receive blessings from Lord Shiva.'
                    : 'सोमेश्वर नाथ मंदिर, अरेराज से लाइव दर्शन और आरती समारोह देखें। दिव्य ऊर्जा से जुड़ें और भगवान शिव का आशीर्वाद प्राप्त करें।'
                  }
                </p>
              </div>
            </div>

            {/* About Live Darshan */}
            <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {language === 'en' ? 'About Live Darshan' : 'लाइव दर्शन के बारे में'}
              </h3>
              <div className="space-y-4 text-gray-600">
                <p>
                  {language === 'en'
                    ? 'Our live darshan service brings the divine presence of Lord Someshwar Nath directly to your home. Whether you are unable to visit the temple physically or wish to stay connected throughout the day, our live stream ensures you never miss the sacred moments.'
                    : 'हमारी लाइव दर्शन सेवा भगवान सोमेश्वर नाथ की दिव्य उपस्थिति सीधे आपके घर तक लाती है। चाहे आप मंदिर में भौतिक रूप से जाने में असमर्थ हों या पूरे दिन जुड़े रहना चाहते हों, हमारी लाइव स्ट्रीम सुनिश्चित करती है कि आप पवित्र क्षणों को न चूकें।'
                  }
                </p>
                <div className="bg-orange-50 p-4 rounded-lg border-l-4 border-orange-500">
                  <p className="font-semibold text-orange-900 mb-2">
                    {language === 'en' ? '📿 How to get the most from Live Darshan:' : '📿 लाइव दर्शन से अधिकतम कैसे प्राप्त करें:'}
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    <li>{language === 'en' ? 'Find a quiet, clean space' : 'एक शांत, स्वच्छ स्थान खोजें'}</li>
                    <li>{language === 'en' ? 'Light a diya or incense if possible' : 'यदि संभव हो तो दीया या अगरबत्ती जलाएं'}</li>
                    <li>{language === 'en' ? 'Sit with devotion and focus' : 'भक्ति और ध्यान के साथ बैठें'}</li>
                    <li>{language === 'en' ? 'Chant "Om Namah Shivaya"' : '"ॐ नमः शिवाय" का जाप करें'}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Aarti Timings */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="h-5 w-5 text-orange-600" />
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'en' ? 'Daily Aarti Timings' : 'दैनिक आरती समय'}
                </h3>
              </div>
              <div className="space-y-3">
                {aartiTimings.map((aarti, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-orange-50 rounded-lg"
                  >
                    <span className="font-medium text-gray-900">{aarti.name}</span>
                    <span className="text-orange-600 font-semibold">{aarti.time}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-4 text-center">
                {language === 'en' 
                  ? '* Timings may vary during festivals'
                  : '* त्योहारों के दौरान समय बदल सकता है'
                }
              </p>
            </div>

            {/* Notification Reminder */}
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-2 mb-3">
                <Bell className="h-5 w-5" />
                <h3 className="text-lg font-bold">
                  {language === 'en' ? 'Never Miss a Moment' : 'एक पल भी न चूकें'}
                </h3>
              </div>
              <p className="text-orange-100 mb-4 text-sm">
                {language === 'en'
                  ? 'Subscribe to our YouTube channel to get notified when we go live for aarti and special ceremonies.'
                  : 'आरती और विशेष समारोहों के लिए लाइव होने पर सूचना पाने के लिए हमारे YouTube चैनल को सब्सक्राइब करें।'
                }
              </p>
              <Button
                className="w-full bg-white text-orange-600 hover:bg-orange-50"
                onClick={() => window.open('https://youtube.com/@someshwarnathmandir', '_blank')}
              >
                <Bell className="mr-2 h-4 w-4" />
                {language === 'en' ? 'Subscribe Now' : 'अभी सब्सक्राइब करें'}
              </Button>
            </div>

            {/* Donate CTA */}
            <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-orange-200">
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {language === 'en' ? 'Support the Temple' : 'मंदिर का समर्थन करें'}
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                {language === 'en'
                  ? 'Help us maintain the temple and continue providing free live darshan to devotees worldwide.'
                  : 'मंदिर को बनाए रखने और दुनिया भर के भक्तों को मुफ्त लाइव दर्शन प्रदान करने में हमारी मदद करें।'
                }
              </p>
              <Button
                className="w-full bg-orange-600 hover:bg-orange-700"
                onClick={() => navigate('/donate')}
              >
                {language === 'en' ? '🙏 Donate Now' : '🙏 अभी दान करें'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

const LiveDarshanPage = () => (
  <LanguageProvider>
    <LiveDarshanPageContent />
  </LanguageProvider>
);

export default LiveDarshanPage;
