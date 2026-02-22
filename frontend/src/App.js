import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import History from "./components/History";
import Darshan from "./components/Darshan";
import Festivals from "./components/Festivals";
import Gallery from "./components/Gallery";
import Directions from "./components/Directions";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import DashboardHome from "./components/admin/DashboardHome";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import { Toaster } from "./components/ui/sonner";

// Public Website Component
const PublicWebsite = () => (
  <LanguageProvider>
    <Header />
    <Hero />
    <About />
    <History />
    <Darshan />
    <Festivals />
    <Gallery />
    <Directions />
    <Contact />
    <Footer />
  </LanguageProvider>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Routes>
            {/* Public Website */}
            <Route path="/" element={<PublicWebsite />} />
            
            {/* Admin Login */}
            <Route path="/admin/login" element={<AdminLogin />} />
            
            {/* Protected Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<DashboardHome />} />
              <Route path="events" element={<div className="p-8 bg-white rounded-lg shadow">Events Management (Coming in next update)</div>} />
              <Route path="blogs" element={<div className="p-8 bg-white rounded-lg shadow">Blog Management (Coming in next update)</div>} />
              <Route path="gallery" element={<div className="p-8 bg-white rounded-lg shadow">Gallery Management (Coming in next update)</div>} />
              <Route path="aarti-timings" element={<div className="p-8 bg-white rounded-lg shadow">Aarti Timings (Coming in next update)</div>} />
              <Route path="announcements" element={<div className="p-8 bg-white rounded-lg shadow">Announcements (Coming in next update)</div>} />
              <Route path="volunteers" element={<div className="p-8 bg-white rounded-lg shadow">Volunteers (Coming in next update)</div>} />
              <Route path="donations" element={<div className="p-8 bg-white rounded-lg shadow">Donations (Coming in next update)</div>} />
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Routes>
          <Toaster position="top-right" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
