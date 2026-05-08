"use client";
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, ChevronRight } from 'lucide-react';

// Import initialized db from your central firebase configuration
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase'; 

const heroImages = [
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2000&auto=format&fit=crop", 
  "https://images.unsplash.com/photo-1599351431247-f13294764782?q=80&w=2000&auto=format&fit=crop"  
];

const Hero = ({ shopId }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(0); 
  const [isLoaded, setIsLoaded] = useState(false); 
  const [todayHours, setTodayHours] = useState("Loading...");
  const [operatingHours, setOperatingHours] = useState([]);

  // Dynamic state variables for UI content
  const [heroData, setHeroData] = useState({
    title: "Mastering The Art Of Grooming",
    subtitle: "Experience world-class haircuts, classic hot towel shaves, and premium styling in an atmosphere designed for the modern man.",
    buttonText: "Make Appointment"
  });
  const [contactData, setContactData] = useState({
    address: "Loading address...",
    phone: ""
  });
  const [shopName, setShopName] = useState("The Gentlemen's Club");

  const [heroActions, setHeroActions] = useState({
    primaryBtn: { text: 'Make Appointment', url: '#booking' },
    secondaryBtn: { text: 'Explore Services', url: '#services' }
  });

  // Fetch dynamic data based on the specific shopId
  useEffect(() => {
    if (!shopId) return;

    // Pointing to the new multi-tenant structure
    const shopRef = doc(db, 'shops', shopId);
    
    const unsubscribe = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        if (data.hero) setHeroData(data.hero);
        if (data.contact) setContactData(data.contact);
        if (data.shopInfo && data.shopInfo.name) setShopName(data.shopInfo.name);
        
        // We preserve your operating hours logic for dashboard compatibility
        if (data.operatingHours) {
          setOperatingHours(data.operatingHours);
        } else {
          setOperatingHours([]); // Reset if not found in demo data
        }
      }
    });

    return () => unsubscribe();
  }, [shopId]);

  // --- Dynamic Action Fetch Logic (Theme/Frontend) ---
  useEffect(() => {
    if (!shopId) return;

    const themeRef = doc(db, 'shops', shopId, 'theme', 'frontend');
    const unsubscribeTheme = onSnapshot(themeRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const sections = data.sections || [];
        const actions = data.actions || {};
        
        // Hero সেকশনটি খুঁজে বের করা
        const heroSection = sections.find(sec => sec.code && sec.code.includes('WIDGET: Hero'));
        
        // যদি Hero সেকশন এবং তার আন্ডারে বাটনগুলো থাকে, তবে State আপডেট করা
        if (heroSection && actions[heroSection.id]) {
          setHeroActions({
            primaryBtn: {
              // Priority: ১. CTA Tab-এর ডাটা, ২. Branding Tab-এর ডাটা, ৩. Default Text
              text: actions[heroSection.id].primaryBtn?.text || heroData.buttonText || 'Make Appointment',
              url: actions[heroSection.id].primaryBtn?.url || '#booking'
            },
            secondaryBtn: {
              text: actions[heroSection.id].secondaryBtn?.text || 'Explore Services',
              url: actions[heroSection.id].secondaryBtn?.url || '#services'
            }
          });
        }
      }
    });

    return () => unsubscribeTheme();
  }, [shopId, heroData.buttonText]); // heroData.buttonText যুক্ত করা হলো যেন লেটেস্ট ডাটা সিঙ্ক হয়

  // Initial load animation effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Dynamic Operating Hours Logic
  useEffect(() => {
    if (!operatingHours || operatingHours.length === 0) {
      setTodayHours("Schedule not set");
      return;
    }

    const todayDate = new Date();
    const jsDayIndex = todayDate.getDay(); 

    const JS_TO_SINGLE = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const JS_TO_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const SETTINGS_DAYS_SHORT = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]; 

    const todaySingle = JS_TO_SINGLE[jsDayIndex];
    const todayShort = JS_TO_SHORT[jsDayIndex];
    const todayIndexForRange = SETTINGS_DAYS_SHORT.indexOf(todayShort);

    let matchedRule = null;

    for (const rule of operatingHours) {
      if (rule.type === 'single' && rule.singleDay === todaySingle) {
        matchedRule = rule;
        break; 
      } else if (rule.type === 'range') {
        const startIndex = SETTINGS_DAYS_SHORT.indexOf(rule.startDay);
        const endIndex = SETTINGS_DAYS_SHORT.indexOf(rule.endDay);
        
        if (startIndex <= endIndex) {
          if (todayIndexForRange >= startIndex && todayIndexForRange <= endIndex) {
            matchedRule = rule;
            break;
          }
        } 
        else {
          if (todayIndexForRange >= startIndex || todayIndexForRange <= endIndex) {
            matchedRule = rule;
            break;
          }
        }
      }
    }

    if (matchedRule) {
      if (matchedRule.isClosed) {
        setTodayHours("Closed Today");
      } else {
        setTodayHours(`Open Today: ${matchedRule.openHour}:${matchedRule.openMin} ${matchedRule.openAmPm} - ${matchedRule.closeHour}:${matchedRule.closeMin} ${matchedRule.closeAmPm}`);
      }
    } else {
      setTodayHours("Closed Today"); 
    }

  }, [operatingHours]);

  // Image Slider Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setPrevSlide(currentSlide); 
      setCurrentSlide((currentSlide + 1) % heroImages.length); 
    }, 5000); 
    
    return () => clearInterval(timer);
  }, [currentSlide]);

  const handleDotClick = (idx) => {
    setPrevSlide(currentSlide);
    setCurrentSlide(idx);
  };

  // Helper function to keep your premium typography styling intact dynamically
  const formatPremiumTitle = (title) => {
    if (!title) return null;
    const words = title.split(" ");
    if (words.length <= 2) return <>{title}</>; // Fallback for very short titles
    
    const firstPart = words.slice(0, -2).join(" ");
    const lastPart = words.slice(-2).join(" ");
    
    return (
      <>
        {firstPart} <br className="hidden md:block" />
        <span className="font-serif font-light italic text-white/90 tracking-wide capitalize">
          {lastPart}
        </span>
      </>
    );
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      
      {/* Background Images Layering */}
      {heroImages.map((img, index) => {
        const isActive = index === currentSlide;
        const isPrev = index === prevSlide;

        let zIndex = "z-0";
        let opacity = "opacity-0";

        if (isActive) {
          zIndex = "z-20"; 
          opacity = "opacity-100";
        } else if (isPrev) {
          zIndex = "z-10"; 
          opacity = "opacity-100"; 
        }

        return (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${zIndex} ${opacity}`}
          >
            <img
              src={img}
              alt={`Barbershop view ${index + 1}`}
              className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                isActive ? "scale-110" : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Lighter Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/80 z-30"></div>

      {/* Hero Content */}
      <div className="relative z-40 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col items-center text-center mt-20">
        
        {/* Premium Tagline with Animated Moving Star Border */}
        <div className={`relative inline-flex overflow-hidden rounded-full p-[1.5px] mb-8 shadow-[0_0_20px_rgba(255,255,255,0.05)] transform transition-all duration-1000 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_40%,#ffffff_50%,transparent_50%,transparent_90%,#ffffff_100%)] blur-[3px]" />
          <span className="relative flex items-center justify-center px-6 py-2 rounded-full border border-white/5 bg-black/60 backdrop-blur-xl text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em]">
            Welcome to {shopName}
          </span>
        </div>
        
        {/* Premium Typography: Dynamic Formatting */}
        <h1 className={`text-5xl md:text-7xl lg:text-8xl font-black text-white uppercase tracking-tighter leading-[1.1] mb-6 transform transition-all duration-1000 delay-300 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {formatPremiumTitle(heroData.title)}
        </h1>
        
        <p className={`text-base md:text-lg text-white/80 max-w-2xl mx-auto font-light leading-relaxed mb-12 tracking-wide transform transition-all duration-1000 delay-500 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {heroData.subtitle}
        </p>

        {/* Premium Buttons */}
        <div className={`flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto mt-2 transform transition-all duration-1000 delay-700 ease-out ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          
          {/* Button 1: Dynamic Contact/Appointment Action */}
          <a href={heroActions.primaryBtn.url} className="group relative flex items-center gap-3 px-8 py-4 bg-white text-black font-bold uppercase tracking-[0.2em] text-sm hover:bg-transparent hover:text-white active:scale-95 active:bg-transparent active:text-white border border-white transition-all duration-300 cursor-pointer">
            <Calendar size={18} className="transition-colors duration-300" />
            <span>{heroActions.primaryBtn.text}</span>
          </a>
          
          {/* Button 2: Explore Services Anchor */}
          <a href={heroActions.secondaryBtn.url} className="group flex items-center gap-4 px-8 py-4 bg-transparent text-white/80 hover:text-white active:text-white active:scale-95 active:border-white active:bg-white/10 font-bold uppercase tracking-[0.2em] text-sm border border-white/10 hover:border-white hover:bg-white/5 hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-300 cursor-pointer">
            <span className="transition-all duration-300 group-hover:scale-110 origin-left">{heroActions.secondaryBtn.text}</span>
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full border border-white/30 group-hover:border-white group-hover:shadow-[0_0_8px_rgba(255,255,255,0.5)] transition-all duration-300">
              <ChevronRight size={16} className="text-white/70 group-hover:text-white group-hover:translate-x-0.5 transition-all duration-300" />
            </div>
          </a>
          
        </div>

      </div>

      {/* Bottom Info Bar */}
      <div className="absolute bottom-0 w-full z-40 border-t border-white/10 bg-black/20 backdrop-blur-lg hidden md:block">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center text-white/90 text-sm font-medium">
          <div className="flex items-center gap-3">
            <MapPin size={18} className="text-white/70 shrink-0" />
            <span className="uppercase tracking-[0.2em] text-[11px] font-bold truncate max-w-[250px] lg:max-w-[400px]">
              {contactData.address}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Clock size={18} className="text-white/70" />
            <span className={`uppercase tracking-[0.2em] text-[11px] font-bold ${todayHours === "Closed Today" ? 'text-red-400' : ''}`}>
              {todayHours}
            </span>
          </div>
        </div>
      </div>
      
      {/* Slide Indicators */}
      <div className="absolute bottom-8 md:bottom-28 z-40 flex gap-3 justify-center w-full">
        {heroImages.map((_, idx) => (
          <button
            key={idx}
            onClick={() => handleDotClick(idx)}
            className={`transition-all duration-500 rounded-full ${
              idx === currentSlide ? "w-10 h-1.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" : "w-1.5 h-1.5 bg-white/30 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

    </div>
  );
};

export default Hero;