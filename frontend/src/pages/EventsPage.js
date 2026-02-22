import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Clock, Users, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const EventsPageContent = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/events`, {
        params: { limit: 100, status_filter: 'published' }
      });
      
      if (response.data.success) {
        // Filter only upcoming and published events
        const upcomingEvents = response.data.data.filter(event => {
          const eventDate = new Date(event.date);
          return eventDate >= new Date() && event.status === 'published';
        });
        setEvents(upcomingEvents);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">Loading events...</div>
        </div>
        <Footer />
      </div>
    );
  }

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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {language === 'en' ? 'Upcoming Events' : 'आगामी कार्यक्रम'}
          </h1>
          <p className="text-xl text-orange-100">
            {language === 'en' 
              ? 'Join us in celebrating divine festivals and spiritual gatherings'
              : 'दिव्य त्योहारों और आध्यात्मिक सभाओं को मनाने में हमारे साथ शामिल हों'
            }
          </p>
        </div>
      </div>

      {/* Events Grid */}
      <div className="container mx-auto px-4 py-12">
        {events.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {language === 'en' ? 'No Upcoming Events' : 'कोई आगामी कार्यक्रम नहीं'}
            </h3>
            <p className="text-gray-600">
              {language === 'en' 
                ? 'Please check back later for new events and festivals'
                : 'नए कार्यक्रमों और त्योहारों के लिए बाद में देखें'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
              >
                {/* Event Image */}
                {event.image_url && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={event.image_url}
                      alt={language === 'en' ? event.title : event.title_hi}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}

                <div className="p-6">
                  {/* Event Title */}
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                    {language === 'en' ? event.title : event.title_hi}
                  </h3>

                  {/* Event Description */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {language === 'en' ? event.description : event.description_hi}
                  </p>

                  {/* Event Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-700">
                      <Calendar className="h-4 w-4 mr-2 text-orange-500" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-700">
                      <Clock className="h-4 w-4 mr-2 text-orange-500" />
                      <span>{formatTime(event.date)}</span>
                    </div>

                    {event.location && (
                      <div className="flex items-center text-sm text-gray-700">
                        <MapPin className="h-4 w-4 mr-2 text-orange-500" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                    )}

                    {event.registration_required && (
                      <div className="flex items-center text-sm text-orange-600 font-medium">
                        <Users className="h-4 w-4 mr-2" />
                        <span>
                          {language === 'en' ? 'Registration Required' : 'पंजीकरण आवश्यक'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full font-medium">
                      {language === 'en' ? 'Upcoming' : 'आगामी'}
                    </span>
                    
                    {event.max_participants && (
                      <span className="text-xs text-gray-500">
                        {language === 'en' ? 'Limited Seats' : 'सीमित सीटें'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

const EventsPage = () => (
  <LanguageProvider>
    <EventsPageContent />
  </LanguageProvider>
);

export default EventsPage;
