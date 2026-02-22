import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, User, ArrowLeft, BookOpen, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { LanguageProvider, useLanguage } from '../context/LanguageContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const BlogPageContent = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/admin/blogs`, {
        params: { limit: 100, status_filter: 'published' }
      });
      
      if (response.data.success) {
        // Filter only published blogs
        const publishedBlogs = response.data.data.filter(blog => blog.status === 'published');
        setBlogs(publishedBlogs);
      }
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">Loading articles...</div>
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
            {language === 'en' ? 'Temple Blog' : 'मंदिर ब्लॉग'}
          </h1>
          <p className="text-xl text-orange-100">
            {language === 'en' 
              ? 'Spiritual insights, temple stories, and divine wisdom'
              : 'आध्यात्मिक अंतर्दृष्टि, मंदिर की कहानियां और दिव्य ज्ञान'
            }
          </p>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="container mx-auto px-4 py-12">
        {blogs.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {language === 'en' ? 'No Articles Yet' : 'अभी तक कोई लेख नहीं'}
            </h3>
            <p className="text-gray-600">
              {language === 'en' 
                ? 'Please check back later for spiritual insights and temple stories'
                : 'आध्यात्मिक अंतर्दृष्टि और मंदिर की कहानियों के लिए बाद में देखें'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <article
                key={blog.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
              >
                {/* Featured Image */}
                {blog.featured_image && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={blog.featured_image}
                      alt={language === 'en' ? blog.title : blog.title_hi}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}

                <div className="p-6">
                  {/* Category Badge */}
                  {blog.category && (
                    <span className="inline-block bg-orange-100 text-orange-800 text-xs px-3 py-1 rounded-full font-medium mb-3">
                      {blog.category}
                    </span>
                  )}

                  {/* Blog Title */}
                  <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-orange-600 transition-colors">
                    {language === 'en' ? blog.title : blog.title_hi}
                  </h2>

                  {/* Excerpt */}
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {language === 'en' ? blog.excerpt : blog.excerpt_hi}
                  </p>

                  {/* Tags */}
                  {blog.tags && blog.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {blog.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                        >
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Meta Information */}
                  <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{formatDate(blog.published_at || blog.created_at)}</span>
                    </div>
                    {blog.author && (
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        <span className="line-clamp-1">{blog.author}</span>
                      </div>
                    )}
                  </div>

                  {/* Read More Link */}
                  <div className="mt-4">
                    <a
                      href={`#blog-${blog.slug || blog.id}`}
                      className="text-orange-600 hover:text-orange-700 font-medium text-sm inline-flex items-center"
                    >
                      {language === 'en' ? 'Read More' : 'और पढ़ें'}
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

const BlogPage = () => (
  <LanguageProvider>
    <BlogPageContent />
  </LanguageProvider>
);

export default BlogPage;
