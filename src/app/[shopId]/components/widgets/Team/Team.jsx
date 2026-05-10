"use client";
import React, { useState, useEffect, useRef } from 'react';

// ScrollReveal Import
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

// Import initialized db from your central firebase configuration
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase'; // Ensure this points to your central config

// Custom Inline SVG Icons
const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="md:w-[14px] md:h-[14px] xl:w-[18px] xl:h-[18px]"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

const ScissorsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/><path d="M8.12 15.88 12 12"/><path d="M14.8 9.2 20 4"/></svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="md:w-[10px] md:h-[10px] xl:w-[12px] xl:h-[12px]"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M16 14h.01"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
);

export default function Team({ shopId }) {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  
  const [teamData, setTeamData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const timerRef = useRef(null);
  const cardRefs = useRef([]); 

  // Screen Size Detection
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768); 
    };
    
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch Team Data from Firebase based on shopId
  useEffect(() => {
    if (!shopId) return;

    const teamRef = collection(db, 'shops', shopId, 'team');
    const unsubscribe = onSnapshot(teamRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // Priority বা Idx অনুযায়ী ছোট থেকে বড় (Ascending) ক্রমে সাজানো হচ্ছে
      const sortedData = data.sort((a, b) => (a.priority || 999) - (b.priority || 999));

      setTeamData(sortedData);
      setLoading(false);
      
    }, (error) => {
      console.error("Team Fetch Error:", error);
      setTeamData([]); // Error হলেও ডাটা ফাঁকা করে দিবে, যাতে Empty Board শো করে
      setLoading(false);
    });

    return () => unsubscribe();
  }, [shopId]);

  // Logic 1: Auto-hover timer for Desktop & Tablet
  useEffect(() => {
    if (isMobileView || isUserInteracting || teamData.length === 0) return;

    timerRef.current = setInterval(() => {
      setActiveCardIndex((prevIndex) => (prevIndex + 1) % teamData.length);
    }, 2000); 

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isUserInteracting, teamData.length, isMobileView]);

  // Logic 2: Central focus detection for Mobile
  useEffect(() => {
    if (!isMobileView || teamData.length === 0) return;

    const handleScroll = () => {
      const centerY = window.innerHeight / 2; 
      let closestIndex = 0;
      let minDistance = Infinity;

      cardRefs.current.forEach((ref, index) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          const cardCenter = rect.top + rect.height / 2; 
          const distance = Math.abs(centerY - cardCenter); 

          if (distance < minDistance) {
            minDistance = distance;
            closestIndex = index;
          }
        }
      });

      if (minDistance < window.innerHeight * 0.4) {
        setActiveCardIndex(closestIndex);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); 

    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileView, teamData]);

  // Manual Interaction (PC & Tablet)
  const handleManualInteraction = (index) => {
    if (isMobileView) return; 
    setIsUserInteracting(true);
    setActiveCardIndex(index);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleInteractionEnd = () => {
    if (isMobileView) return;
    setIsUserInteracting(false);
  };

  return (
    <div id="team" className="bg-[#F4F4F4] text-[#1A1917] md:pb-24 relative overflow-visible font-sans scroll-mt-20">
      
      <section className="relative w-full px-6 md:px-12 max-w-7xl mx-auto z-10">
        
        {/* Section Header */}
        <ScrollReveal delay={0}>
          <div className="flex flex-col items-center text-center mb-16 md:mb-20">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-10 h-[2px] bg-[#9C8465]"></span>
              <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#9C8465]">
                The Elite Crew
              </span>
              <span className="w-10 h-[2px] bg-[#9C8465]"></span>
            </div>
            
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-6 text-[#1A1917]">
              Meet Our <span className="font-serif italic font-light text-[#73634B] capitalize tracking-normal">Masters.</span>
            </h2>
            
            <p className="max-w-xl text-[#1A1917]/60 font-medium text-sm md:text-base italic">
              Crafting traditional excellence with a modern edge. Our master barbers are here to redefine your style.
            </p>
          </div>
        </ScrollReveal>

        {/* Loading Animation */}
        {loading && (
          <ScrollReveal delay={150}>
            <div className="flex flex-col justify-center items-center py-20 text-[#9C8465]">
              <div className="animate-spin mb-4"><ScissorsIcon /></div>
              <p className="font-bold uppercase tracking-widest text-xs opacity-70">Summoning Artisans...</p>
            </div>
          </ScrollReveal>
        )}

        {/* Empty State Board (যদি ডাটাবেস খালি থাকে) */}
        {!loading && teamData.length === 0 && (
          <ScrollReveal delay={150}>
            <div className="text-center py-20 bg-white border-2 border-dashed border-[#1A1917]/10 rounded-2xl mx-0 md:mx-6">
              <p className="font-bold uppercase tracking-widest text-sm text-[#1A1917]/40">Artisans are getting ready. Check back soon.</p>
            </div>
          </ScrollReveal>
        )}

        {/* Team Flexbox */}
        {!loading && teamData.length > 0 && (
          <div className="flex flex-wrap justify-center gap-6 md:gap-4 lg:gap-8 xl:gap-10">
            {teamData.map((member, index) => {
              const isActive = activeCardIndex === index;
              
              return (
                // ScrollReveal Wrapper with dynamic z-index for safe overlapping
                <ScrollReveal 
                  key={member.id}
                  delay={(index % 4) * 100}
                  className={`relative flex-shrink-0 w-full md:w-[calc(33.333%-0.667rem)] lg:w-[calc(33.333%-1.333rem)] xl:w-[calc(25%-1.875rem)] transition-all duration-300 ${isActive ? 'z-50' : 'z-10'}`}
                >
                  <div 
                    ref={el => cardRefs.current[index] = el}
                    data-index={index}
                    tabIndex="0"
                    onMouseEnter={() => handleManualInteraction(index)}
                    onMouseLeave={handleInteractionEnd}
                    onTouchStart={() => handleManualInteraction(index)} 
                    className={`group relative w-full aspect-[3/4] border-[4px] md:border-[3px] lg:border-[6px] border-[#1A1917] bg-[#1A1917] rounded-[24px] md:rounded-[20px] lg:rounded-[32px] transition-all duration-700 ease-in-out overflow-visible outline-none
                      ${isActive ? 'scale-110 md:scale-105 xl:scale-110 shadow-[0px_30px_60px_rgba(0,0,0,0.3)]' : 'scale-100 shadow-none'}
                    `}
                  >
                    {/* Member Image Container */}
                    <div className="relative w-full h-full overflow-hidden rounded-[18px] md:rounded-[15px] lg:rounded-[26px]">
                      <img 
                        src={member.image} 
                        alt={member.name} 
                        className={`w-full h-full object-cover transition-all duration-700 
                          ${isActive ? 'grayscale-0 opacity-100' : 'grayscale opacity-70'}
                        `}
                      />
                      
                      {/* Golden Corner Accent */}
                      <div className={`absolute top-4 right-4 md:top-3 md:right-3 lg:top-4 lg:right-4 w-10 h-10 md:w-6 md:h-6 lg:w-10 lg:h-10 border-t-[2.5px] border-r-[2.5px] z-30 transition-all duration-500
                        ${isActive ? 'border-[#9C8465] scale-110' : 'border-[#9C8465]/40 scale-100'}
                      `}></div>

                      {/* Info Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1917]/95 via-[#1A1917]/30 to-transparent flex flex-col justify-end overflow-hidden">
                        
                        {/* Content Container */}
                        <div className={`p-5 md:p-4 lg:p-6 xl:p-8 transition-transform duration-700 ease-out pb-6 md:pb-5 lg:pb-8
                          ${isActive ? 'translate-y-0' : 'translate-y-[60px] md:translate-y-[45px] lg:translate-y-[70px]'}
                        `}>
                          
                          {/* Name and Role Block */}
                          <div className="mb-5 md:mb-3 lg:mb-6">
                            <span className="text-[#9C8465] text-[8px] md:text-[7px] lg:text-[8px] font-black uppercase tracking-[0.2em] block mb-1">
                              {member.role}
                            </span>
                            <h3 className="text-sm md:text-sm lg:text-base font-black uppercase tracking-tighter text-[#F4F4F4] leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                              {member.name}
                            </h3>
                          </div>

                          {/* Social & Action Button */}
                          <div className={`flex items-center gap-3 md:gap-2 lg:gap-4 transition-opacity duration-500 delay-100
                            ${isActive ? 'opacity-100' : 'opacity-0'}
                          `}>
                            
                            {/* Instagram Link */}
                            <a 
                              href={member.socials?.instagram !== "#" ? member.socials?.instagram : undefined} 
                              className={`text-[#F4F4F4] transition-all p-2 md:p-1 lg:p-2 active:scale-90 ${member.socials?.instagram !== "#" ? "hover:text-[#9C8465] active:text-[#9C8465]" : "opacity-50 cursor-not-allowed"}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                if(member.socials?.instagram === "#") e.preventDefault();
                              }}
                              target="_blank"
                              rel="noreferrer"
                              aria-label="Instagram Link"
                            >
                              <InstagramIcon />
                            </a>
                            
                            <div className={`h-[2.5px] md:h-[2px] lg:h-[2.5px] flex-1 transition-all duration-700
                              ${isActive ? 'bg-[#9C8465]' : 'bg-[#9C8465]/40'}
                            `}></div>

                            {/* Reserve Link Button */}
                            <a 
                              href={member.reserveLink && member.reserveLink !== "#" ? member.reserveLink : undefined} 
                              onClick={(e) => {
                                e.stopPropagation();
                                if(!member.reserveLink || member.reserveLink === "#") e.preventDefault();
                              }}
                              target={member.reserveLink && member.reserveLink !== "#" ? "_blank" : undefined}
                              rel="noreferrer"
                              className={`backdrop-blur-xl bg-white/10 text-[#F4F4F4] px-4 py-2 md:px-2 md:py-1.5 lg:px-5 lg:py-2.5 text-[8px] md:text-[7px] lg:text-[9px] font-black uppercase tracking-widest border border-white/20 transition-all active:scale-95 flex items-center gap-2 md:gap-1 lg:gap-2 rounded-full shadow-lg ${member.reserveLink && member.reserveLink !== "#" ? "hover:bg-[#9C8465] hover:border-[#9C8465] active:bg-[#9C8465] active:border-[#9C8465] cursor-pointer" : "opacity-50 cursor-not-allowed"}`}
                            >
                              <CalendarIcon />
                              <span>Reserve</span>
                            </a>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}

      </section>

    </div>
  );
}