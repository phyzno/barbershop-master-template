"use client";
import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Scissors, Brush, Sparkles, Droplets, Gift, ChevronLeft, ChevronRight, Loader2, Clock } from 'lucide-react';

// Import initialized db from your central firebase configuration
import { doc, collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase'; 

// Base Categories and Icon Mapping
const baseCategories = [
  { name: "Hair", icon: Scissors },
  { name: "Beard", icon: Brush },
  { name: "Face", icon: Sparkles },
  { name: "Body", icon: Droplets },
  { name: "Packages", icon: Gift }
];

// Fallback Default Services for Demo (If Firebase has no services yet)
const defaultServices = [
  { id: 'def-1', category: 'Hair', name: "Classic Haircut", description: "A traditional haircut tailored to your personal style, finished with a precise neck shave and styling.", price: "35", duration: "30 Min", image: "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?q=80&w=400", priority: 1 },
  { id: 'def-2', category: 'Beard', name: "Hot Towel Shave", description: "Experience a classic hot towel shave with a straight razor, essential oils, and a relaxing facial massage.", price: "25", duration: "20 Min", image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=400", priority: 2 },
  { id: 'def-3', category: 'Packages', name: "The Gentleman", description: "Our premium package including a bespoke haircut, luxury hot towel shave, and revitalizing facial treatment.", price: "80", duration: "1 Hour", image: "https://images.unsplash.com/photo-1619216313450-866406ac6bb9?q=80&w=400", priority: 3 }
];

// Single Service Card Component
const ServiceCard = ({ service, currency }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [btnHover, setBtnHover] = useState(false); // Track touch/hover for button

  // Character Limit
  const MAX_CHARS = 105; 
  const description = service.description || "";
  const isLongText = description.length > MAX_CHARS;
  
  let truncatedText = description;
  if (isLongText) {
     truncatedText = description.slice(0, MAX_CHARS);
     const lastSpace = truncatedText.lastIndexOf(' ');
     if (lastSpace > 0) {
        truncatedText = truncatedText.slice(0, lastSpace);
     }
  }

  // Smart Currency & Badge Logic
  const rawPrice = service.price?.trim() || "";
  const cleanPrice = rawPrice.replace(/^[$€£৳₹\s]+/, '');
  const isNumericPrice = /^\d/.test(cleanPrice);

  return (
    <div className="w-[85vw] sm:w-[350px] lg:w-[380px] flex-shrink-0 snap-center bg-white shadow-lg hover:shadow-2xl overflow-hidden group/card transition-all duration-500 hover:-translate-y-2 flex flex-col rounded-xl">
      
      {/* Service Image */}
      <div className="relative h-[280px] w-full overflow-hidden shrink-0">
        <img 
            src={service.image || "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?q=80&w=400"} 
            alt={service.name} 
            className="w-full h-full object-cover transition-all duration-700 [@media(hover:hover)]:grayscale [@media(hover:hover)]:opacity-90 group-hover/card:scale-105 group-hover/card:grayscale-0 group-hover/card:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1917]/80 to-transparent opacity-60"></div>
        
        {/* Dynamic Price Tag */}
        {isNumericPrice ? (
           // Regular Numeric Price (Golden Badge)
           <div className="absolute top-4 right-4 bg-[#9C8465] text-[#1A1917] font-black text-xl px-4 py-2 border-[2px] border-[#1A1917] shadow-[4px_4px_0px_0px_#1A1917] z-20 transform rotate-6 transition-transform group-hover/card:rotate-12 flex items-center">
              {currency}{cleanPrice}
           </div>
        ) : (
           // Text Price like "Free" or "Varies" (Dark Premium Badge)
           <div className="absolute top-4 right-4 bg-[#1A1917] text-white font-black text-sm uppercase tracking-widest px-4 py-2 border-[2px] border-[#9C8465] shadow-[4px_4px_0px_0px_#9C8465] z-20 transform -rotate-3 transition-transform group-hover/card:rotate-0 flex items-center">
              {rawPrice}
           </div>
        )}

      </div>
      
      {/* Card Body */}
      <div className="p-6 lg:p-8 relative z-10 flex flex-col flex-grow bg-white h-[280px]">
        
        {/* Title */}
        <h3 className="text-2xl font-black uppercase tracking-tighter text-[#9C8465] shrink-0">
            {service.name}
        </h3>
        
        {/* Golden Divider */}
        <div className="h-[2px] w-16 bg-[#9C8465] mt-3 mb-4 transition-all duration-300 group-hover/card:w-24 shrink-0"></div>
        
        {/* Inline Description Area */}
        <div className="flex flex-col flex-grow overflow-hidden mb-5">
            <div className={`text-sm text-[#1A1917]/70 font-medium leading-relaxed w-full h-full ${isExpanded ? 'overflow-y-auto pr-2 custom-scrollbar' : ''}`}>
                {!isExpanded && isLongText ? (
                    <span className="inline">
                        {truncatedText}... 
                        <button 
                            onClick={() => setIsExpanded(true)}
                            className="text-[#9C8465] font-black uppercase text-[10px] tracking-widest hover:text-[#1A1917] transition-colors inline-block ml-1 outline-none"
                        >
                            Read More
                        </button>
                    </span>
                ) : (
                    <span className="block">
                        {description}
                        {isLongText && (
                            <button 
                                onClick={() => setIsExpanded(false)}
                                className="text-[#9C8465] font-black uppercase text-[10px] tracking-widest hover:text-[#1A1917] transition-colors block mt-4 outline-none w-full text-left pb-1"
                            >
                                Read Less
                            </button>
                        )}
                    </span>
                )}
            </div>
        </div>
        
        {/* Action Button & Duration */}
        <div className="mt-auto shrink-0 pt-4 border-t border-gray-100 flex items-center justify-between">
            <button 
              onMouseEnter={() => setBtnHover(true)}
              onMouseLeave={() => setBtnHover(false)}
              onTouchStart={() => setBtnHover(true)}
              onTouchEnd={() => setTimeout(() => setBtnHover(false), 200)}
              className={`w-fit flex items-center justify-center gap-3 active:scale-95 px-5 py-3 font-black uppercase tracking-widest text-[9px] md:text-[10px] transition-all duration-300 rounded-lg cursor-pointer ${
                btnHover ? "bg-[#9C8465] text-[#1A1917]" : "bg-[#1A1917] text-[#F4F4F4]"
              }`}
            >
              Book Service
              <ArrowRight size={14} className={`transition-transform duration-300 ${btnHover ? "translate-x-2" : ""}`} />
            </button>
            
            {/* Dynamic Duration */}
            {service.duration && (
                <div className="flex items-center gap-1.5 text-gray-400" title="Service Duration">
                    <Clock size={14} className="text-[#9C8465]" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1917]/60">
                        {service.duration}
                    </span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const Services = ({ shopId }) => {
  const [activeCategory, setActiveCategory] = useState("Hair");
  const [showArrows, setShowArrows] = useState(false);
  const [servicesData, setServicesData] = useState([]);
  const [currency, setCurrency] = useState("$"); 
  const [loading, setLoading] = useState(true);
  
  const carouselRef = useRef(null); 
  const tabsContainerRef = useRef(null);

  // Fetch real-time services and settings from Firebase based on shopId
  useEffect(() => {
    if (!shopId) return;

    // 1. Fetch Services from Shop Subcollection
    const servicesRef = collection(db, 'shops', shopId, 'services');
    const unsubscribeServices = onSnapshot(servicesRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      
      let sortedData = [];
      
      if (data.length > 0) {
        sortedData = data.sort((a, b) => (a.priority || 999) - (b.priority || 999));
      } else {
        // Apply fallback if no services exist in the database
        sortedData = defaultServices;
      }
      
      setServicesData(sortedData);
      
      if (sortedData.length > 0) {
        // Prevent stale state by using functional update for active category
        setActiveCategory(currentCat => {
            const hasActiveCategoryData = sortedData.some(s => s.category === currentCat);
            return hasActiveCategoryData ? currentCat : sortedData[0].category;
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Services Fetch Error:", error);
      setServicesData(defaultServices); // Fallback on error
      setLoading(false);
    });

    // 2. Fetch Settings for Currency from Shop Document
    const shopRef = doc(db, 'shops', shopId);
    const unsubscribeSettings = onSnapshot(shopRef, (snapshot) => {
      if (snapshot.exists()) {
        const shopData = snapshot.data();
        if (shopData.shopInfo && shopData.shopInfo.currency) {
          setCurrency(shopData.shopInfo.currency.trim() || "$");
        }
      }
    });

    return () => {
      unsubscribeServices();
      unsubscribeSettings();
    };
  }, [shopId]);

  // Filter services for the currently selected category
  const activeServices = servicesData.filter(s => s.category === activeCategory);

  // Extract only available categories that have services
  const availableCategories = baseCategories.filter(cat => 
    servicesData.some(s => s.category === cat.name)
  );

  // Check if carousel overflows its container
  const checkOverflow = () => {
    if (carouselRef.current) {
      const { scrollWidth, clientWidth } = carouselRef.current;
      setShowArrows(scrollWidth > clientWidth + 2);
    }
  };

  useEffect(() => {
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [activeCategory, servicesData]);

  const handleCategoryClick = (cat, e) => {
    setActiveCategory(cat);
    
    if (window.innerWidth < 1024 && tabsContainerRef.current) {
        const buttonElement = e.currentTarget;
        const container = tabsContainerRef.current;
        
        const buttonLeft = buttonElement.offsetLeft;
        const buttonWidth = buttonElement.offsetWidth;
        const containerWidth = container.offsetWidth;
        
        const scrollPosition = buttonLeft - (containerWidth / 2) + (buttonWidth / 2);
        
        container.scrollTo({
            left: scrollPosition,
            behavior: 'smooth'
        });
    }

    if(carouselRef.current) {
        carouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = window.innerWidth * 0.85; 
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="services" className="py-24 bg-[#F4F4F4] px-0 md:px-6 overflow-hidden relative font-sans">
      
      {/* Custom CSS for internal scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #9C8465;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #1A1917;
        }
      `}} />

      <div className="max-w-7xl mx-auto">
        
        {/* Editorial Header */}
        <div className="flex flex-col items-center text-center mb-10 px-6">
          <div className="inline-flex items-center justify-center p-2.5 border-[3px] border-[#1A1917] mb-4 bg-[#E2E4E5] shadow-[6px_6px_0px_0px_rgba(156,132,101,0.4)]">
            <Scissors size={24} className="text-[#1A1917]" />
          </div>
          <div className="flex items-center gap-3 mb-6">
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
            <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#9C8465]">
              Our Offerings
            </span>
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter text-[#1A1917] leading-tight">
            Choose Your <br className="hidden md:block" />
            <span className="font-serif italic font-light capitalize text-[#9C8465] tracking-normal">
              Style
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 w-full">
            <Loader2 className="animate-spin text-[#9C8465] mb-4" size={40} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Loading Experiences...</span>
          </div>
        ) : servicesData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white/50 border-4 border-dashed border-[#1A1917]/10 rounded-xl mx-6">
             <Scissors size={48} className="text-[#1A1917]/20 mb-4" />
             <h3 className="text-lg font-black uppercase tracking-widest text-[#1A1917]/40 mb-2">Service Menu is updating</h3>
             <p className="text-sm font-medium text-[#1A1917]/40 italic text-center max-w-sm">
               Our master barbers are currently curating our service offerings. Please check back shortly.
             </p>
          </div>
        ) : (
          <>
            {/* Category Selector Tabs */}
            <div 
              ref={tabsContainerRef}
              className="flex justify-center gap-3 md:gap-4 overflow-x-auto px-6 pb-6 pt-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-smooth "
            >
              {availableCategories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={(e) => handleCategoryClick(cat.name, e)}
                  className={`snap-center flex-shrink-0 group flex items-center justify-center gap-2 px-6 py-3.5 md:px-8 transition-all duration-300 whitespace-nowrap rounded-lg font-bold uppercase tracking-widest text-[10px] md:text-xs select-none active:scale-95 cursor-pointer ${
                    activeCategory === cat.name 
                    ? "bg-[#1A1917] text-[#F4F4F4] border-[2px] border-[#1A1917] shadow-[0_10px_20px_rgba(26,25,23,0.3)] -translate-y-1" 
                    : "bg-white border-[2px] border-gray-200 text-[#1A1917]/60 hover:border-[#9C8465] hover:text-[#1A1917] hover:shadow-[0_10px_20px_rgba(156,132,101,0.15)] hover:-translate-y-1"
                  }`}
                >
                  <cat.icon size={16} className={activeCategory === cat.name ? "text-[#9C8465]" : "group-hover:text-[#9C8465] transition-colors"} />
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Carousel Section */}
            <div className="relative group">
                
                {/* Left Scroll Button */}
                <button 
                    onClick={() => scrollCarousel('left')}
                    className={`absolute left-3 md:left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-[#1A1917] text-[#F4F4F4] hover:bg-[#9C8465] shadow-xl opacity-90 group-hover:opacity-100 transition-all items-center justify-center rounded-full cursor-pointer ${showArrows ? 'flex' : 'hidden'}`}
                    aria-label="Scroll Left"
                >
                    <ChevronLeft size={20} className="md:w-6 md:h-6" />
                </button>

                <div 
                    ref={carouselRef}
                    key={activeCategory} 
                    className={`flex flex-nowrap gap-6 lg:gap-8 overflow-x-auto px-6 pb-16 pt-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-smooth max-w-7xl mx-auto ${
                      !showArrows ? 'md:justify-center' : 'md:justify-start'
                    }`}
                >
                  {/* Render Service Cards */}
                  {activeServices.map((service) => (
                      <ServiceCard key={service.id} service={service} currency={currency} />
                  ))}
                </div>

                {/* Right Scroll Button */}
                <button 
                    onClick={() => scrollCarousel('right')}
                    className={`absolute right-3 md:right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-[#1A1917] text-[#F4F4F4] hover:bg-[#9C8465] shadow-xl opacity-90 group-hover:opacity-100 transition-all items-center justify-center rounded-full cursor-pointer ${showArrows ? 'flex' : 'hidden'}`}
                    aria-label="Scroll Right"
                >
                    <ChevronRight size={20} className="md:w-6 md:h-6" />
                </button>
            </div>
          </>
        )}

      </div>
    </section>
  );
};

export default Services;