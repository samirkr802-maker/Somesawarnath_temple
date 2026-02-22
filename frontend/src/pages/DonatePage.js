import React, { useState } from 'react';
import axios from 'axios';
import { Heart, CreditCard, DollarSign, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const DonatePageContent = () => {
  const { language } = useLanguage();
  const [step, setStep] = useState(1); // 1: Form, 2: Payment, 3: Success
  const [loading, setLoading] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState('razorpay');
  const [receiptNumber, setReceiptNumber] = useState('');
  
  const [formData, setFormData] = useState({
    donor_name: '',
    email: '',
    phone: '',
    amount: '',
    category: 'general',
    message: '',
    is_anonymous: false
  });

  const categories = {
    en: [
      { value: 'general', label: 'General Donation', desc: 'Support overall temple operations' },
      { value: 'annadanam', label: 'Annadanam', desc: 'Provide free meals to devotees' },
      { value: 'construction', label: 'Temple Construction', desc: 'Support temple infrastructure' },
      { value: 'festival', label: 'Festival Celebration', desc: 'Support festival events' },
      { value: 'prasad', label: 'Prasad Distribution', desc: 'Distribute sacred prasad' }
    ],
    hi: [
      { value: 'general', label: 'सामान्य दान', desc: 'मंदिर संचालन में सहायता' },
      { value: 'annadanam', label: 'अन्नदानम', desc: 'भक्तों को मुफ्त भोजन' },
      { value: 'construction', label: 'मंदिर निर्माण', desc: 'मंदिर बुनियादी ढांचे का समर्थन' },
      { value: 'festival', label: 'त्योहार उत्सव', desc: 'त्योहार आयोजन का समर्थन' },
      { value: 'prasad', label: 'प्रसाद वितरण', desc: 'पवित्र प्रसाद वितरण' }
    ]
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (parseFloat(formData.amount) < 1) {
      toast.error(language === 'en' ? 'Minimum donation amount is ₹1' : 'न्यूनतम दान राशि ₹1 है');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/donations/create-order`, {
        ...formData,
        amount: parseFloat(formData.amount),
        gateway: selectedGateway
      });

      if (response.data.success) {
        const orderData = response.data.data;
        processPayment(orderData);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create donation order');
      setLoading(false);
    }
  };

  const processPayment = (orderData) => {
    if (selectedGateway === 'razorpay') {
      // Razorpay Payment
      const options = {
        key: orderData.razorpay_key,
        amount: orderData.amount * 100,
        currency: orderData.currency,
        name: 'Someshwar Nath Mandir',
        description: `Donation - ${formData.category}`,
        order_id: orderData.order_id,
        handler: async function (response) {
          await verifyPayment({
            donation_id: orderData.donation_id,
            payment_id: response.razorpay_payment_id,
            order_id: response.razorpay_order_id,
            signature: response.razorpay_signature
          });
        },
        prefill: {
          name: formData.donor_name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#f97316'
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            toast.error(language === 'en' ? 'Payment cancelled' : 'भुगतान रद्द किया गया');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } else {
      // Stripe Payment
      // In production, you would use Stripe Elements or Checkout Session
      toast.info('Stripe integration - Redirecting to payment page...');
      // Implement Stripe checkout flow here
      setLoading(false);
    }
  };

  const verifyPayment = async (paymentData) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/donations/verify-payment`, paymentData);
      
      if (response.data.success) {
        setReceiptNumber(response.data.data.receipt_number);
        setStep(3);
        toast.success(language === 'en' ? 'Donation successful!' : 'दान सफल रहा!');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Payment verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center border-2 border-green-500">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="h-12 w-12 text-white" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {language === 'en' ? 'Thank You for Your Donation!' : 'आपके दान के लिए धन्यवाद!'}
            </h1>
            
            <p className="text-gray-600 text-lg mb-6">
              {language === 'en' 
                ? 'Your generous contribution will help us serve better.'
                : 'आपका उदार योगदान हमें बेहतर सेवा करने में मदद करेगा।'}
            </p>

            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">
                {language === 'en' ? 'Receipt Number' : 'रसीद नंबर'}
              </p>
              <p className="text-2xl font-bold text-orange-600">{receiptNumber}</p>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              {language === 'en' 
                ? 'A confirmation email with your donation receipt has been sent to your email address.'
                : 'आपके दान रसीद के साथ एक पुष्टिकरण ईमेल आपके ईमेल पते पर भेजा गया है।'}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => window.print()}
                variant="outline"
                className="flex items-center space-x-2"
              >
                <span>{language === 'en' ? 'Print Receipt' : 'रसीद प्रिंट करें'}</span>
              </Button>
              <Button
                onClick={() => window.location.href = '/'}
                className="bg-gradient-to-r from-orange-500 to-amber-500"
              >
                {language === 'en' ? 'Back to Home' : 'होम पेज पर वापस जाएं'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-4xl mx-auto mb-4 shadow-lg">
            ॐ
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {language === 'en' ? 'Make a Donation' : 'दान करें'}
          </h1>
          <p className="text-gray-600 text-lg">
            {language === 'en' 
              ? 'Support Someshwar Nath Mandir and contribute to our sacred mission'
              : 'सोमेश्वर नाथ मंदिर का समर्थन करें और हमारे पवित्र मिशन में योगदान दें'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-orange-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {language === 'en' ? 'Personal Information' : 'व्यक्तिगत जानकारी'}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {language === 'en' ? 'Full Name' : 'पूरा नाम'} *
                  </label>
                  <Input
                    name="donor_name"
                    value={formData.donor_name}
                    onChange={handleChange}
                    required
                    placeholder={language === 'en' ? 'Your name' : 'आपका नाम'}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {language === 'en' ? 'Email' : 'ईमेल'} *
                  </label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder={language === 'en' ? 'your@email.com' : 'आपका@ईमेल.com'}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">
                  {language === 'en' ? 'Phone Number' : 'फ़ोन नंबर'}
                </label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={language === 'en' ? 'Your phone number' : 'आपका फोन नंबर'}
                />
              </div>
            </div>

            {/* Donation Category */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {language === 'en' ? 'Donation Category' : 'दान श्रेणी'}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {categories[language].map((cat) => (
                  <label
                    key={cat.value}
                    className={`flex items-start space-x-3 p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      formData.category === cat.value
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 hover:border-orange-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.value}
                      checked={formData.category === cat.value}
                      onChange={handleChange}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-semibold text-gray-900">{cat.label}</p>
                      <p className="text-sm text-gray-600">{cat.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {language === 'en' ? 'Donation Amount' : 'दान राशि'}
              </h3>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {[100, 500, 1000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setFormData({ ...formData, amount: amt.toString() })}
                    className={`py-3 rounded-lg font-semibold transition-all ${
                      formData.amount === amt.toString()
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
              <Input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                required
                min="1"
                placeholder={language === 'en' ? 'Enter custom amount' : 'कस्टम राशि दर्ज करें'}
                className="text-lg"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {language === 'en' ? 'Message (Optional)' : 'संदेश (वैकल्पिक)'}
              </label>
              <Textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={3}
                placeholder={language === 'en' ? 'Your message...' : 'आपका संदेश...'}
              />
            </div>

            {/* Anonymous */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                name="is_anonymous"
                checked={formData.is_anonymous}
                onChange={handleChange}
                className="w-4 h-4"
              />
              <label className="text-sm font-medium">
                {language === 'en' ? 'Make this donation anonymous' : 'इस दान को गुमनाम बनाएं'}
              </label>
            </div>

            {/* Payment Gateway Selection */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {language === 'en' ? 'Payment Method' : 'भुगतान विधि'}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <label
                  className={`flex items-center justify-center space-x-3 p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedGateway === 'razorpay'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    value="razorpay"
                    checked={selectedGateway === 'razorpay'}
                    onChange={(e) => setSelectedGateway(e.target.value)}
                  />
                  <div className="text-center">
                    <CreditCard className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="font-semibold">Razorpay</p>
                    <p className="text-xs text-gray-600">UPI, Cards, NetBanking</p>
                  </div>
                </label>

                <label
                  className={`flex items-center justify-center space-x-3 p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    selectedGateway === 'stripe'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    value="stripe"
                    checked={selectedGateway === 'stripe'}
                    onChange={(e) => setSelectedGateway(e.target.value)}
                  />
                  <div className="text-center">
                    <DollarSign className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <p className="font-semibold">Stripe</p>
                    <p className="text-xs text-gray-600">International Cards</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold py-6 text-lg"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{language === 'en' ? 'Processing...' : 'प्रक्रिया हो रही है...'}</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Heart className="h-6 w-6" />
                  <span>
                    {language === 'en' ? 'Proceed to Payment' : 'भुगतान के लिए आगे बढ़ें'}
                  </span>
                </div>
              )}
            </Button>

            <p className="text-xs text-center text-gray-600">
              {language === 'en' 
                ? '🔒 Your payment information is secure and encrypted'
                : '🔒 आपकी भुगतान जानकारी सुरक्षित और एन्क्रिप्टेड है'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

const DonatePage = () => (
  <LanguageProvider>
    <DonatePageContent />
  </LanguageProvider>
);

export default DonatePage;
