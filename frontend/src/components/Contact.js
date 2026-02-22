import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { useLanguage } from '../context/LanguageContext';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Contact = () => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/contact`, formData);
      
      if (response.data.success) {
        toast.success(
          language === 'en' 
            ? 'Thank you! Your message has been received.' 
            : 'धन्यवाद! आपका संदेश प्राप्त हो गया है।'
        );
        setFormData({ name: '', email: '', phone: '', message: '' });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error(
        language === 'en' 
          ? 'Failed to send message. Please try again.' 
          : 'संदेश भेजने में विफल। कृपया पुनः प्रयास करें।'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <section id="contact" className="py-20 bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            {language === 'en' ? 'Contact Us' : 'संपर्क करें'}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-400 to-amber-500 mx-auto rounded-full"></div>
          <p className="mt-4 text-gray-600 text-lg">
            {language === 'en' 
              ? 'Get in touch with us for any queries or assistance'
              : 'किसी भी प्रश्न या सहायता के लिए हमसे संपर्क करें'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-8">
              {language === 'en' ? 'Temple Information' : 'मंदिर की जानकारी'}
            </h3>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    {language === 'en' ? 'Address' : 'पता'}
                  </h4>
                  <p className="text-gray-700">
                    {language === 'en' 
                      ? 'Someshwar Nath Mandir\nAreraj, East Champaran\nBihar - 845301'
                      : 'सोमेश्वर नाथ मंदिर\nअरेराज, पूर्वी चंपारण\nबिहार - 845301'}
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    {language === 'en' ? 'Phone' : 'फोन'}
                  </h4>
                  <p className="text-gray-700">+91 XXXXX XXXXX</p>
                  <p className="text-gray-700">+91 XXXXX XXXXX</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Mail className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    {language === 'en' ? 'Email' : 'ईमेल'}
                  </h4>
                  <p className="text-gray-700">info@someshwarnath.org</p>
                </div>
              </div>
            </div>

            {/* Temple Image */}
            <div className="mt-8 rounded-xl overflow-hidden shadow-lg">
              <img
                src="https://customer-assets.emergentagent.com/job_areraj-mandir/artifacts/j6vkfrpk_shiv%203.jpg"
                alt="Temple"
                className="w-full h-64 object-cover"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              {language === 'en' ? 'Send us a Message' : 'हमें संदेश भेजें'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  {language === 'en' ? 'Name' : 'नाम'} *
                </label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder={language === 'en' ? 'Your name' : 'आपका नाम'}
                  className="w-full"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  {language === 'en' ? 'Email' : 'ईमेल'} *
                </label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder={language === 'en' ? 'your@email.com' : 'आपका@ईमेल.com'}
                  className="w-full"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  {language === 'en' ? 'Phone' : 'फोन'}
                </label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={language === 'en' ? 'Your phone number' : 'आपका फोन नंबर'}
                  className="w-full"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  {language === 'en' ? 'Message' : 'संदेश'} *
                </label>
                <Textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder={language === 'en' ? 'Your message...' : 'आपका संदेश...'}
                  className="w-full"
                  disabled={isSubmitting}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold py-6 rounded-lg hover:shadow-lg transition-all flex items-center justify-center space-x-2"
              >
                <Send className="h-5 w-5" />
                <span>
                  {isSubmitting 
                    ? (language === 'en' ? 'Sending...' : 'भेजा जा रहा है...')
                    : (language === 'en' ? 'Send Message' : 'संदेश भेजें')
                  }
                </span>
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
