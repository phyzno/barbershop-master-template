"use client";
import React from 'react';

export default function LogoV2({ 
  shopName = "Barber Shop", 
  logoImage = "https://i.ibb.co/L5Qh8M8/demo-scissors.png", // একটি ডেমো কাঁচির আইকন 
  isScrolled = false,
  className = ""
}) {
  return (
    <a href="#" className={`flex items-center gap-3 z-50 cursor-pointer group outline-none ${className}`}>
      {/* বাম পাশে একটি গোল ইমেজ/আইকন */}
      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-[3px] border-[#9C8465] p-1 overflow-hidden group-hover:rotate-12 transition-transform duration-300 bg-white">
        <img 
          src={logoImage} 
          alt="Brand Icon" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* ডান পাশে স্ট্যাক করা টেক্সট */}
      <div className="flex flex-col">
        <span className={`text-lg md:text-xl font-black uppercase leading-none tracking-tight transition-colors duration-300 ${
          isScrolled ? 'text-[#1A1917]' : 'text-white drop-shadow-md'
        }`}>
          {shopName}
        </span>
        <span className="text-[9px] md:text-[10px] text-[#9C8465] font-bold tracking-[0.25em] uppercase mt-0.5">
          Premium Edition
        </span>
      </div>
    </a>
  );
}