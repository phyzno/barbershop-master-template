"use client";
import React, { useState } from 'react';

export default function Logo({ 
  iconSize = 20,                          
  textSizeClass = "text-xl xl:text-2xl",
  iconBgClass = "bg-white",
  iconColorClass = "text-black",
  titleColorClass = "text-white",
  spanColorClass = "opacity-50",
  scrolledIconBgClass = "bg-[#1A1917]",
  scrolledIconColorClass = "text-white",
  scrolledTitleColorClass = "text-[#1A1917]",
  isScrolled = false,
  className = "",
  shopName = "Gents & Rascals", // ডাইনামিক নাম আপডেট করা হলো
  logoImage = "https://images.squarespace-cdn.com/content/v1/688434dfe01a24018646c133/aa666f1b-5288-4404-9948-040d0e7dc11a/gents+and+rascals+logo+.png?format=1500w" // আপনার দেওয়া লোগো ডিফল্ট হিসেবে সেট করা হলো
}) {
  
  // টাচ ও হোভার স্টেট ট্র্যাক করার জন্য
  const [isHovered, setIsHovered] = useState(false);

  // এসইও এবং অ্যাক্সেসিবিলিটির জন্য নাম স্প্লিট করার লজিক
  const formatLogoText = (name) => {
    if (!name) return { firstPart: "Barber", secondPart: "Shop" };
    
    const words = name.trim().split(" ");
    if (words.length === 1) {
      if (name.toLowerCase() === "barbershop") return { firstPart: "Barber", secondPart: "Shop" };
      return { firstPart: name, secondPart: "" };
    }
    
    const secondPart = words.pop(); 
    const firstPart = words.join(" "); 
    
    return { firstPart, secondPart };
  };

  const { firstPart, secondPart } = formatLogoText(shopName);

  // স্মার্ট লজিক: টেক্সটের কালার সাদা হলে লোগো ইনভার্ট করে সাদা বানাবে
  const currentTextColor = isScrolled ? scrolledTitleColorClass : titleColorClass;
  const shouldInvert = currentTextColor.includes('white');

  return (
    <a 
      href="#" 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={() => setIsHovered(true)}
      onTouchEnd={() => setTimeout(() => setIsHovered(false), 200)}
      className={`flex items-center gap-2 z-50 cursor-pointer group outline-none ${className}`}
    >
      
      {logoImage ? (
        // ==========================================
        // CUSTOM IMAGE LOGO RENDER
        // ==========================================
        <>
          <img 
            src={logoImage} 
            alt={shopName} 
            // shouldInvert ট্রু হলে কালো লোগো সাদা হয়ে যাবে
            className={`h-10 w-auto md:h-12 object-contain transition-all duration-300 group-hover:scale-105 ${shouldInvert ? 'brightness-0 invert' : ''}`} 
          />
          {/* স্ক্রিন রিডার এবং এসইও এর জন্য (চোখে দেখা যাবে না) */}
          <span className="sr-only">
            {firstPart} {secondPart}
          </span>
        </>
      ) : (
        // ==========================================
        // DEFAULT ICON + TEXT LOGO RENDER
        // ==========================================
        <>
          <div className={`p-2 rounded-lg shadow-md transition-all duration-300 group-hover:rotate-12 ${isHovered ? 'rotate-12' : ''} ${
            isScrolled ? `${scrolledIconBgClass} ${scrolledIconColorClass}` : `${iconBgClass} ${iconColorClass}`
          }`}>
            <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform -rotate-45">
              <circle cx="6" cy="6" r="3"/>
              <path d="M8.12 8.12 12 12"/>
              <circle cx="6" cy="18" r="3"/>
              <path d="M14.8 14.8 20 20"/>
              <path d="M8.12 15.88 12 12"/>
              <path d="M14.8 9.2 20 4"/>
            </svg>
          </div>

          <div className={`${textSizeClass} font-black uppercase tracking-tighter transition-colors duration-300 ${
            isScrolled ? scrolledTitleColorClass : `${titleColorClass} drop-shadow-md`
          }`}>
            {firstPart}
            {secondPart && <span className={spanColorClass}>{secondPart}</span>}
          </div>
        </>
      )}
      
    </a>
  );
}