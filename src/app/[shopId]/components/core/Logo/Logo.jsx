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
  shopName = "Barber Shop", // Added dynamic prop with default fallback
  logoImage = null // Added for custom image logo support
}) {
  
  // Track touch and hover states for animations
  const [isHovered, setIsHovered] = useState(false);

  // Smart logic to split the shop name to maintain the two-tone typography design
  const formatLogoText = (name) => {
    if (!name) return { firstPart: "Barber", secondPart: "Shop" };
    
    const words = name.trim().split(" ");
    if (words.length === 1) {
      // If it's a single word but explicitly "BarberShop", split it for the legacy look
      if (name.toLowerCase() === "barbershop") return { firstPart: "Barber", secondPart: "Shop" };
      return { firstPart: name, secondPart: "" };
    }
    
    const secondPart = words.pop(); // Extract the last word
    const firstPart = words.join(" "); // Keep the rest as the first part
    
    return { firstPart, secondPart };
  };

  const { firstPart, secondPart } = formatLogoText(shopName);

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
            className="h-10 w-auto md:h-12 object-contain transition-transform duration-300 group-hover:scale-105" 
          />
          {/* Screen Reader Only text for SEO & Accessibility (Visually Hidden) */}
          <span className="sr-only">
            {firstPart} {secondPart}
          </span>
        </>
      ) : (
        // ==========================================
        // DEFAULT ICON + TEXT LOGO RENDER (100% Original)
        // ==========================================
        <>
          {/* Logo Icon */}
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

          {/* Logo Text */}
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