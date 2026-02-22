import React from "react";
import "@/App.css";
import { LanguageProvider } from "./context/LanguageContext";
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
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    <LanguageProvider>
      <div className="App">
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
        <Toaster position="top-right" />
      </div>
    </LanguageProvider>
  );
}

export default App;
