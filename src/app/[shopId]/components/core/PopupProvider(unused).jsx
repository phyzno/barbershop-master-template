"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { X, ExternalLink, Loader2 } from 'lucide-react';

const PopupContext = createContext();

export const usePopup = () => useContext(PopupContext);

export default function PopupProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [popupUrl, setPopupUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [renderIframe, setRenderIframe] = useState(false);

  const openPopup = (url) => {
    setPopupUrl(url);
    setIsOpen(true);
    setIsLoading(true);
    document.body.style.overflow = 'hidden';
    
    // উইন্ডোটি স্মুথলি উপরে ওঠার পর Iframe লোড শুরু হবে (Performance Boost)
    setTimeout(() => {
      setRenderIframe(true);
    }, 450); 
  };

  const closePopup = () => {
    setIsOpen(false);
    document.body.style.overflow = 'unset';
    setRenderIframe(false);
    setTimeout(() => setPopupUrl(''), 500); 
  };

  return (
    <PopupContext.Provider value={{ openPopup, closePopup }}>
      {children}

      <div 
        className={`fixed inset-0 z-[9999] flex flex-col justify-end transform transition-all duration-500 ease-in-out ${isOpen ? 'translate-y-0 visible' : 'translate-y-full invisible'}`}
      >
        <div 
          className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
          onClick={closePopup}
        ></div>

        {/* Height সেট করা হয়েছে h-[98vh] যাতে উপরের গ্যাপ একদম মিনিমাল থাকে */}
        <div className="relative h-[96vh] md:h-[98vh] w-full max-w-[1500px] mx-auto bg-white rounded-t-[32px] shadow-[0_-25px_60px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between px-5 md:px-8 py-3.5 border-b border-gray-200 bg-gray-50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full md:hidden"></div> 
              <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#1A1917] hidden sm:block">
                In-App Browsing
              </span>
            </div>

            <div className="flex items-center gap-3 md:gap-6">
              <a 
                href={popupUrl} 
                target="_blank" 
                rel="noreferrer" 
                className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-[#9C8465] flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink size={14} /> <span className="hidden sm:inline">New Tab</span>
              </a>
              
              <button 
                onClick={closePopup}
                className="flex items-center gap-2 bg-[#1A1917] text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-600 transition-all active:scale-95 shadow-lg"
              >
                <X size={14} /> Return
              </button>
            </div>
          </div>

          {/* Web Content Container */}
          <div className="relative flex-grow bg-white w-full h-full">
            {isLoading && isOpen && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10">
                <Loader2 size={36} className="animate-spin text-[#9C8465] mb-4" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Syncing Connection...</span>
              </div>
            )}
            
            {/* Iframe Render Logic Update: Ultimate Permissions */}
            {renderIframe && popupUrl && (
              <iframe 
                src={popupUrl}
                className="w-full h-full border-none bg-white"
                onLoad={() => setIsLoading(false)}
                // ব্রাউজারের সব ধরনের হার্ডওয়্যার ও এপিআই পারমিশন
                allow="camera; microphone; geolocation; payment; clipboard-write; autoplay; fullscreen; display-capture"
                // অরিজিনাল ওয়েবসাইটের মত কাজ করার জন্য রেফারার হাইড করা
                referrerPolicy="no-referrer"
                // স্যান্ডবক্সের সর্বোচ্চ পারমিশন (যাতে থার্ড-পার্টি স্ক্রিপ্ট রান হতে পারে)
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                title="Secure Browsing Window"
              />
            )}
          </div>

        </div>
      </div>
    </PopupContext.Provider>
  );
}