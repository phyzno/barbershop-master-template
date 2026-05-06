"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Zap, Sparkles, Flower2, ShieldCheck, Loader2, Gift } from 'lucide-react';

// Import initialized db from central firebase config
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Fallback Default Pricing for Demo (If Firebase has no pricing yet)
const defaultPricing = [
  { category: "Hair Cuts", name: "Executive Haircut", price: "45", duration: "45 Min", priority: 1 },
  { category: "Hair Cuts", name: "Classic Trim", price: "30", duration: "30 Min", priority: 2 },
  { category: "Beard & Shave", name: "Hot Towel Shave", price: "25", duration: "30 Min", priority: 1 },
  { category: "Beard & Shave", name: "Beard Trim & Shape", price: "20", duration: "20 Min", priority: 2 },
  { category: "Face & Skin", name: "Charcoal Face Mask", price: "35", duration: "30 Min", priority: 1 },
  { category: "Face & Skin", name: "Premium Facial", price: "50", duration: "45 Min", priority: 2 },
  { category: "Packages", name: "The Gentleman", price: "90", duration: "1.5 Hrs", priority: 1 },
  { category: "Packages", name: "Father & Son", price: "65", duration: "1 Hour", priority: 2 }
];

export default function Pricing({ shopId }) {
  const [pricingCategories, setPricingCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Focus and Device Detection State
  const [activeCardIndex, setActiveCardIndex] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState('$');
  
  const cardRefs = useRef([]);

  // 1. Check screen size (Mobile/Tablet vs PC)
  useEffect(() => {
    const handleResize = () => {
      // Below lg breakpoint (1024px) is treated as 1 column, hence mobile view
      setIsMobileView(window.innerWidth < 1024);
    };
    
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 2. Fetch Currency Settings dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const shopRef = doc(db, 'shops', shopId);
    const unsubscribeSettings = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.shopInfo && data.shopInfo.currency) {
          setCurrencySymbol(data.shopInfo.currency.trim() || '$');
        }
      }
    });

    return () => unsubscribeSettings();
  }, [shopId]);

  // 3. Fetch Pricing Data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const pricingRef = collection(db, 'shops', shopId, 'pricing');
    
    const unsubscribePricing = onSnapshot(pricingRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Use fallback if no pricing data exists in DB
      const currentData = data.length > 0 ? data : defaultPricing;

      const baseCategories = [
        { title: "Hair Cuts", icon: <Scissors className="w-5 h-5" /> },
        { title: "Beard & Shave", icon: <Zap className="w-5 h-5" /> },
        { title: "Face & Skin", icon: <Sparkles className="w-5 h-5" /> },
        { title: "Body & Spa", icon: <Flower2 className="w-5 h-5" /> },
        { title: "Packages", icon: <Gift className="w-5 h-5" /> }
      ];

      const populatedCategories = baseCategories.map(cat => ({
        ...cat,
        services: currentData.filter(item => item.category === cat.title).sort((a, b) => (a.priority || 999) - (b.priority || 999))
      })).filter(cat => cat.services.length > 0); 

      setPricingCategories(populatedCategories);
      setLoading(false);
    }, (error) => {
      console.error("Pricing Fetch Error:", error);
      // Fallback formatting on error
      const errorCategories = [
        { title: "Hair Cuts", icon: <Scissors className="w-5 h-5" /> },
        { title: "Beard & Shave", icon: <Zap className="w-5 h-5" /> },
        { title: "Face & Skin", icon: <Sparkles className="w-5 h-5" /> },
        { title: "Body & Spa", icon: <Flower2 className="w-5 h-5" /> },
        { title: "Packages", icon: <Gift className="w-5 h-5" /> }
      ].map(cat => ({
        ...cat,
        services: defaultPricing.filter(item => item.category === cat.title)
      })).filter(cat => cat.services.length > 0);

      setPricingCategories(errorCategories);
      setLoading(false);
    });

    return () => unsubscribePricing();
  }, [shopId]);

  // 4. Smart Focus Detection for Animation (Only for Mobile/Single Column)
  useEffect(() => {
    // If not mobile view (multiple columns), disable scroll observer
    if (!isMobileView || pricingCategories.length === 0) {
      setActiveCardIndex(null); // Defaults to no focus on PC
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: "-45% 0px -45% 0px", 
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const index = Number(entry.target.dataset.index);
        if (entry.isIntersecting) {
          setActiveCardIndex(index);
        } else {
          setActiveCardIndex((prev) => (prev === index ? null : prev));
        }
      });
    }, observerOptions);

    cardRefs.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, [isMobileView, pricingCategories]);

  return (
    <section id="pricing" className="py-24 bg-[#E2E4E5] text-[#1A1917]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-20">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
            <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#9C8465]">
              Full Service Menu
            </span>
            <span className="w-10 h-[2px] bg-[#9C8465]"></span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none mb-6">
            Rate <span className="font-serif italic font-light text-[#73634B] capitalize">Card.</span>
          </h2>
          <p className="max-w-xl text-[#1A1917]/60 font-medium text-sm md:text-base italic">
            Transparent pricing for the modern man. We offer a comprehensive range of grooming and relaxation treatments tailored to your needs.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 size={40} className="animate-spin text-[#9C8465] mb-4" />
            <span className="text-xs font-black uppercase tracking-widest text-[#1A1917]/40">Loading Menu...</span>
          </div>
        ) : pricingCategories.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-32 bg-white/50 border-4 border-dashed border-[#1A1917]/10 rounded-xl">
             <Scissors size={48} className="text-[#1A1917]/20 mb-4" />
             <h3 className="text-lg font-black uppercase tracking-widest text-[#1A1917]/40 mb-2">Menu is currently being updated</h3>
             <p className="text-sm font-medium text-[#1A1917]/40 italic text-center max-w-sm">
               Our master barbers are currently refining our service offerings. Please check back shortly for our updated rate card.
             </p>
          </div>
        ) : (
          /* Pricing Grid - Dynamic Data */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-x-16 lg:gap-y-20 w-full">
            {pricingCategories.map((cat, idx) => {
              // Mobile view uses scroll index, PC uses hover state natively via tailwind group
              const isActive = isMobileView && activeCardIndex === idx;
              const isLastOdd = pricingCategories.length % 2 !== 0 && idx === pricingCategories.length - 1;
              
              return (
                <div 
                  key={idx} 
                  ref={(el) => (cardRefs.current[idx] = el)}
                  data-index={idx}
                  className={`relative group w-full max-w-full outline-none focus:outline-none ${isLastOdd ? 'lg:col-span-2 lg:w-[calc(50%-2rem)] lg:mx-auto' : ''}`}
                  // Manual focus fallback for PC touch interactions
                  tabIndex={isMobileView ? undefined : "0"}
                >
                  
                  {/* Category Heading */}
                  <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                    <div className={`p-2 sm:p-3 bg-[#1A1917] text-[#9C8465] rounded-full shadow-lg transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'} lg:group-hover:scale-110 lg:group-focus:scale-110`}>
                      {cat.icon}
                    </div>
                    <h3 className="text-lg sm:text-2xl font-black uppercase tracking-widest text-[#1A1917]">{cat.title}</h3>
                  </div>

                  {/* Thick Border Container */}
                  <div className={`relative border-[8px] sm:border-[14px] md:border-[20px] border-[#1A1917] p-4 sm:p-6 md:p-10 rounded-sm bg-white transition-all duration-500 w-full box-border
                    ${isActive 
                      ? '-translate-y-2 shadow-[15px_15px_0px_rgba(156,132,101,0.1)] md:shadow-[25px_25px_0px_rgba(156,132,101,0.1)]' 
                      : 'translate-y-0 shadow-[10px_10px_0px_rgba(26,25,23,0.05)] md:shadow-[20px_20px_0px_rgba(26,25,23,0.05)]'
                    } 
                    lg:group-hover:-translate-y-2 lg:group-hover:shadow-[25px_25px_0px_rgba(156,132,101,0.1)]
                    lg:group-focus:-translate-y-2 lg:group-focus:shadow-[25px_25px_0px_rgba(156,132,101,0.1)]
                  `}>
                    
                    <div className="space-y-6 sm:space-y-8">
                      {cat.services.map((service, sIdx) => (
                        <div key={sIdx} className="flex flex-col gap-1 w-full">
                          <div className="flex justify-between items-end group/item w-full">
                            {/* Service Name */}
                            <span className="text-[10px] sm:text-xs md:text-sm lg:text-[15px] font-bold uppercase tracking-wider text-[#1A1917] pr-2 sm:pr-0">
                              {service.name}
                            </span>
                            
                            {/* Dynamic Leader Dots */}
                            <div className="flex-grow border-b border-dotted border-[#1A1917]/20 mx-2 sm:mx-4 mb-1.5 h-0 min-w-[10px] sm:min-w-[20px]"></div>
                            
                            {/* Smart Price & Highlight Rendering */}
                            <div className="flex-shrink-0">
                              {(() => {
                                const rawPrice = service.price.trim();
                                const cleanPrice = rawPrice.replace(/^[$€£৳₹\s]+/, '');
                                const isNumeric = /^\d/.test(cleanPrice);
                                
                                if (isNumeric) {
                                  return (
                                    <span className="text-sm sm:text-lg font-black text-[#9C8465] tabular-nums">
                                      {currencySymbol}{cleanPrice}
                                    </span>
                                  );
                                } else {
                                  return (
                                    <span className="inline-block bg-[#1A1917] text-white px-2 py-1 rounded-sm text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-sm">
                                      {rawPrice}
                                    </span>
                                  );
                                }
                              })()}
                            </div>
                          </div>
                          
                          {/* Duration Tag */}
                          <span className="text-[8px] sm:text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                            {service.duration} Session
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Decorative Element */}
                    <div className={`absolute -top-2 -right-2 sm:-top-3 sm:-right-3 w-6 h-6 sm:w-10 sm:h-10 border-t-4 border-r-4 border-[#9C8465] transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-0'} lg:group-hover:opacity-100 lg:group-focus:opacity-100`}></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Note Section */}
        <div className="mt-24 flex flex-col items-center">
            <div className="flex flex-col md:flex-row items-center gap-6 p-8 border-2 border-dashed border-[#1A1917]/10 rounded-xl bg-white/50 max-w-3xl">
                <ShieldCheck className="text-[#9C8465] shrink-0" size={40} />
                <div className="text-center md:text-left">
                  <h4 className="font-black uppercase tracking-widest text-xs mb-2">The Quality Assurance</h4>
                  <p className="text-xs font-medium text-[#1A1917]/60 leading-relaxed italic">
                    We use premium dermatologically tested products for all skin and face treatments. Please inform our artisans of any allergies before the session begins.
                  </p>
                </div>
            </div>
        </div>

      </div>
    </section>
  );
}