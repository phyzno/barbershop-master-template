"use client";
import React, { useState, useEffect } from 'react';
import { Quote, Star, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

// Import initialized db from central firebase config
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Fallback Default Reviews for Demo (If Firebase has no reviews yet)
const defaultReviews = [
  { 
    id: 'def-r1', 
    name: "Alexander Wright", 
    role: "Regular Client", 
    text: "The attention to detail here is unparalleled. From the moment you walk in, the atmosphere is classic yet modern. The hot towel shave is an absolute must-try experience.", 
    rating: 5, 
    priority: 1,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
  },
  { 
    id: 'def-r2', 
    name: "James Sterling", 
    role: "First-time Visitor", 
    text: "Finding a barber who truly understands how to work with your hair texture is rare. These guys are true artisans. I left feeling more confident than ever. Highly recommended for anyone looking for premium grooming.", 
    rating: 5, 
    priority: 2,
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop"
  },
  { 
    id: 'def-r3', 
    name: "Michael Chen", 
    role: "Groom-to-be", 
    text: "Booked the Gentleman package before my wedding. The entire team made sure I looked my absolute best. The precision of the fade and the quality of products used were top-notch.", 
    rating: 5, 
    priority: 3,
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
  }
];

export default function Review({ shopId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  
  // State for See More logic
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Hover/Touch states for navigation buttons
  const [prevBtnHover, setPrevBtnHover] = useState(false);
  const [nextBtnHover, setNextBtnHover] = useState(false);

  // Fetch Reviews dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const reviewsRef = collection(db, 'shops', shopId, 'reviews');
    const unsubscribe = onSnapshot(reviewsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      
      // Use fallback if no reviews exist in DB
      if (data.length > 0) {
        // Sort by Priority
        data.sort((a, b) => a.priority - b.priority);
        setReviews(data);
      } else {
        setReviews(defaultReviews);
      }
      setLoading(false);
    }, (error) => {
      console.error("Reviews Fetch Error:", error);
      setReviews(defaultReviews); // Fallback on error
      setLoading(false);
    });

    return () => unsubscribe();
  }, [shopId]);

  // Reset Expanded state when slide changes
  useEffect(() => {
    setIsExpanded(false);
  }, [activeIndex]);

  // Auto-play Logic
  useEffect(() => {
    let interval;
    if (!isHovered && reviews.length > 1) {
      interval = setInterval(() => {
        setActiveIndex((current) => (current === reviews.length - 1 ? 0 : current + 1));
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isHovered, reviews.length]);

  const handlePrev = () => {
    if (reviews.length <= 1) return;
    setActiveIndex((current) => (current === 0 ? reviews.length - 1 : current - 1));
  };

  const handleNext = () => {
    if (reviews.length <= 1) return;
    setActiveIndex((current) => (current === reviews.length - 1 ? 0 : current + 1));
  };

  return (
    <section id="reviews" className="py-24 md:py-32 bg-[#F4F4F4] text-[#1A1917] overflow-hidden relative">
      
      {/* Custom Scrollbar CSS for expanded review */}
      <style dangerouslySetInnerHTML={{__html: `
        .review-scroll::-webkit-scrollbar { width: 4px; }
        .review-scroll::-webkit-scrollbar-track { background: transparent; }
        .review-scroll::-webkit-scrollbar-thumb { background: #9C8465; border-radius: 4px; }
        .review-scroll::-webkit-scrollbar-thumb:hover { background: #1A1917; }
      `}} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          
          {/* Left Column: Header & Navigation */}
          <div className="lg:col-span-5 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="flex items-center gap-3 mb-6">
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
            <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#9C8465]">
              Word of Mouth 
            </span>
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
          </div>
            
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] mb-6 text-[#1A1917]">
              Client <br className="hidden lg:block" />
              <span className="font-serif italic font-light text-[#73634B] capitalize tracking-normal">Diaries.</span>
            </h2>
            
            <p className="text-[#1A1917]/60 font-medium text-sm md:text-base leading-relaxed max-w-sm mb-12 italic">
              Don't just take our word for it. Discover what our distinguished gentlemen have to say about their grooming experiences.
            </p>

            {/* Custom Navigation Buttons */}
            <div className="flex items-center gap-4">
              <button 
                onClick={handlePrev}
                disabled={reviews.length <= 1}
                onMouseEnter={() => setPrevBtnHover(true)}
                onMouseLeave={() => setPrevBtnHover(false)}
                onTouchStart={() => setPrevBtnHover(true)}
                onTouchEnd={() => setTimeout(() => setPrevBtnHover(false), 200)}
                className={`w-12 h-12 flex items-center justify-center border-2 border-[#1A1917] transition-all duration-300 rounded-none group active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                  prevBtnHover && reviews.length > 1 ? 'bg-[#1A1917] text-white' : 'bg-transparent text-[#1A1917]'
                }`}
              >
                <ArrowLeft size={20} className={`transition-transform duration-300 ${prevBtnHover && reviews.length > 1 ? '-translate-x-1' : ''}`} />
              </button>
              
              <button 
                onClick={handleNext}
                disabled={reviews.length <= 1}
                onMouseEnter={() => setNextBtnHover(true)}
                onMouseLeave={() => setNextBtnHover(false)}
                onTouchStart={() => setNextBtnHover(true)}
                onTouchEnd={() => setTimeout(() => setNextBtnHover(false), 200)}
                className={`w-12 h-12 flex items-center justify-center border-2 border-[#1A1917] transition-all duration-300 rounded-none group active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                  nextBtnHover && reviews.length > 1 ? 'bg-[#1A1917] text-white' : 'bg-transparent text-[#1A1917]'
                }`}
              >
                <ArrowRight size={20} className={`transition-transform duration-300 ${nextBtnHover && reviews.length > 1 ? 'translate-x-1' : ''}`} />
              </button>
            </div>
          </div>

          {/* Right Column: The Review Display Card */}
          <div className="lg:col-span-7 relative w-full mt-8 lg:mt-0">
            
            <div className="absolute -top-10 -left-4 md:-top-16 md:-left-8 text-[#9C8465] opacity-20 z-20 pointer-events-none">
              <Quote size={100} className="transform rotate-180" />
            </div>

            <div 
              className="relative z-10 bg-white border-[8px] md:border-[12px] border-[#1A1917] p-8 md:p-12 rounded-sm shadow-[15px_15px_0px_rgba(26,25,23,0.05)] md:shadow-[25px_25px_0px_rgba(26,25,23,0.05)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[20px_20px_0px_rgba(156,132,101,0.1)] w-full min-h-[300px] flex flex-col justify-center"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onTouchStart={() => setIsHovered(true)}
              onTouchEnd={() => setIsHovered(false)}
            >
              {loading ? (
                <div className="flex flex-col items-center justify-center w-full">
                  <Loader2 size={32} className="animate-spin text-[#9C8465] mb-2" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1917]/40">Loading Reviews...</span>
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center">
                  <Quote size={32} className="mx-auto text-[#1A1917]/20 mb-4" />
                  <p className="text-lg font-serif italic text-[#1A1917]/40">No reviews yet.</p>
                </div>
              ) : (
                <>
                  <div key={activeIndex} className="animate-in fade-in zoom-in-95 duration-500 ease-out">
                    
                    {/* Truncate & Scroll Logic */}
                    {(() => {
                      const text = reviews[activeIndex].text || "";
                      const charLimit = 150; // Standard Limit
                      const shouldTruncate = text.length > charLimit;
                      
                      return (
                        <div className={`mb-10 transition-all duration-300 ${isExpanded ? 'max-h-[180px] overflow-y-auto pr-4 review-scroll' : ''}`}>
                          <p className="text-lg md:text-xl lg:text-2xl font-serif italic font-medium leading-relaxed text-[#1A1917] inline">
                            "{!isExpanded && shouldTruncate ? text.slice(0, charLimit).trim() + '...' : text}"
                          </p>
                          
                          {!isExpanded && shouldTruncate && (
                            <button 
                              onClick={() => setIsExpanded(true)} 
                              className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#9C8465] hover:text-[#1A1917] transition-colors ml-2 inline"
                            >
                              See More
                            </button>
                          )}
                          
                          {isExpanded && shouldTruncate && (
                            <button 
                              onClick={() => setIsExpanded(false)} 
                              className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#9C8465] hover:text-[#1A1917] transition-colors block mt-4"
                            >
                              See Less
                            </button>
                          )}
                        </div>
                      );
                    })()}
                    
                    <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 border-t-2 border-dotted border-[#1A1917]/20 pt-8">
                      <div className="flex items-center gap-5 text-center sm:text-left">
                        <div className="relative shrink-0">
                           <img 
                             src={reviews[activeIndex].image || `https://ui-avatars.com/api/?name=${encodeURIComponent(reviews[activeIndex].name || 'User')}&background=1A1917&color=fff&size=150`} 
                             alt={reviews[activeIndex].name} 
                             className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover grayscale"
                           />
                           <div className="absolute bottom-0 right-0 w-4 h-4 bg-[#9C8465] rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <h4 className="font-black uppercase tracking-widest text-sm md:text-base text-[#1A1917] truncate max-w-[150px] sm:max-w-xs">
                            {reviews[activeIndex].name}
                          </h4>
                          <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#1A1917]/50 block mt-1">
                            {reviews[activeIndex].role || 'Client'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {[...Array(Number(reviews[activeIndex].rating))].map((_, i) => (
                          <Star key={i} size={14} className="fill-[#9C8465] text-[#9C8465]" />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 w-full h-1 bg-[#1A1917]/5">
                     <div 
                       className="h-full bg-[#9C8465] transition-all duration-500" 
                       style={{ width: `${((activeIndex + 1) / reviews.length) * 100}%` }}
                     ></div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}