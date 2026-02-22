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
import DonatePage from "./pages/DonatePage";
import EventsPage from "./pages/EventsPage";
import BlogPage from "./pages/BlogPage";
import LiveDarshanPage from "./pages/LiveDarshanPage";
import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import DashboardHome from "./components/admin/DashboardHome";
import EventsManagement from "./components/admin/EventsManagement";
import BlogManagement from "./components/admin/BlogManagement";
import DonationsManagement from "./components/admin/DonationsManagement";
import AartiTimingsManagement from "./components/admin/AartiTimingsManagement";
import AnnouncementsManagement from "./components/admin/AnnouncementsManagement";
import VolunteersManagement from "./components/admin/VolunteersManagement";
import GalleryManagement from "./components/admin/GalleryManagement";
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
            
            {/* Public Donation Page */}
            <Route path="/donate" element={<DonatePage />} />
            
            {/* Public Events Page */}
            <Route path="/events" element={<EventsPage />} />
            
            {/* Public Blog Page */}
            <Route path="/blog" element={<BlogPage />} />
            
            {/* Public Live Darshan Page */}
            <Route path="/live-darshan" element={<LiveDarshanPage />} />
            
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
              <Route path="events" element={<EventsManagement />} />
              <Route path="blogs" element={<BlogManagement />} />
              <Route path="donations" element={<DonationsManagement />} />
              <Route path="aarti-timings" element={<AartiTimingsManagement />} />
              <Route path="announcements" element={<AnnouncementsManagement />} />
              <Route path="volunteers" element={<VolunteersManagement />} />
              <Route path="gallery" element={<GalleryManagement />} />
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
