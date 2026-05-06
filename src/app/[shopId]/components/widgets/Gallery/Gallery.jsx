"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { X, Maximize2, Loader2, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';

// Import initialized db from central firebase config
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Fallback Data if the shop has no gallery items yet
const defaultGalleryItems = [
  { id: 'def-g1', url: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=600", title: "Precision Fade", category: "Hair Cuts", priority: 1, aspect: "aspect-square" },
  { id: 'def-g2', url: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=600", title: "Classic Shave", category: "Beard Styles", priority: 2, aspect: "aspect-square" },
  { id: 'def-g3', url: "https://images.unsplash.com/photo-1599351431247-f13294764782?q=80&w=600", title: "Modern Styling", category: "Hair Cuts", priority: 3, aspect: "aspect-square" },
  { id: 'def-g4', url: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=600", title: "Beard Sculpting", category: "Beard Styles", priority: 4, aspect: "aspect-square" }
];

export default function Gallery({ shopId }) {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [instagramLink, setInstagramLink] = useState("#");
  const [featuredCategory, setFeaturedCategory] = useState("");

  const [filter, setFilter] = useState(""); 
  const [isFilterInitialized, setIsFilterInitialized] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);

  const [scale, setScale] = useState(1);
  const [initialPinchDist, setInitialPinchDist] = useState(null);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);

  // New state for hover effect on touch devices
  const [instaHover, setInstaHover] = useState(false);

  // Fetch data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const galleryRef = collection(db, 'shops', shopId, 'gallery');
    const shopRef = doc(db, 'shops', shopId);
    
    const unsubGallery = onSnapshot(galleryRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      
      if (data.length > 0) {
        data.sort((a, b) => a.priority - b.priority);
        setGalleryItems(data);
      } else {
        setGalleryItems(defaultGalleryItems);
      }
      setLoading(false);
    }, (error) => {
      console.error("Gallery Fetch Error:", error);
      setGalleryItems(defaultGalleryItems); // Fallback on error
      setLoading(false);
    });

    const unsubSettings = onSnapshot(shopRef, (docSnap) => {
       if (docSnap.exists()) {
         const data = docSnap.data();
         
         // Safely extract social links and gallery settings
         if (data.socials && data.socials.instagram) {
           setInstagramLink(data.socials.instagram);
         } else {
           setInstagramLink("#");
         }

         if (data.shopInfo && data.shopInfo.featuredGalleryCategory) {
           setFeaturedCategory(data.shopInfo.featuredGalleryCategory);
         } else {
           setFeaturedCategory("");
         }
       }
    });

    return () => { unsubGallery(); unsubSettings(); };
  }, [shopId]);

  const uniqueCategories = Array.from(new Set(galleryItems.map(item => item.category))).filter(Boolean);
  const categories = [...uniqueCategories, "All"];
  
  useEffect(() => {
      if (!loading && !isFilterInitialized && uniqueCategories.length > 0) {
          const defaultFilter = (featuredCategory && uniqueCategories.includes(featuredCategory)) 
              ? featuredCategory 
              : uniqueCategories[0];
          setFilter(defaultFilter);
          setIsFilterInitialized(true);
      }
  }, [loading, isFilterInitialized, uniqueCategories, featuredCategory]);

  const filteredItems = filter === "All" 
    ? galleryItems 
    : galleryItems.filter(item => item.category === filter);

  const handlePrevImage = useCallback((e) => {
    if(e) e.stopPropagation();
    if (selectedImageIndex !== null) {
      setScale(1); 
      setSelectedImageIndex((prevIndex) => (prevIndex === 0 ? filteredItems.length - 1 : prevIndex - 1));
    }
  }, [selectedImageIndex, filteredItems.length]);

  const handleNextImage = useCallback((e) => {
    if(e) e.stopPropagation();
    if (selectedImageIndex !== null) {
      setScale(1); 
      setSelectedImageIndex((prevIndex) => (prevIndex === filteredItems.length - 1 ? 0 : prevIndex + 1));
    }
  }, [selectedImageIndex, filteredItems.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'ArrowLeft') handlePrevImage();
      if (e.key === 'ArrowRight') handleNextImage();
      if (e.key === 'Escape') setSelectedImageIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, handlePrevImage, handleNextImage]);

  // Disable page scroll when image is open in Lightbox
  useEffect(() => {
    if (selectedImageIndex !== null) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    // Restore scroll when component unmounts
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedImageIndex]);

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setInitialPinchDist(dist);
    } else if (e.touches.length === 1) {
      setTouchStartX(e.touches[0].clientX);
      setTouchEndX(null);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && initialPinchDist) {
      const currentDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const newScale = Math.min(Math.max(1, scale * (currentDist / initialPinchDist)), 4); 
      setScale(newScale);
      setInitialPinchDist(currentDist); 
    } else if (e.touches.length === 1 && scale === 1) {
      setTouchEndX(e.touches[0].clientX);
    }
  };

  const handleTouchEnd = (e) => {
    if (e.touches.length < 2) {
      setInitialPinchDist(null);
    }
    if (touchStartX && touchEndX && scale === 1) {
      const distance = touchStartX - touchEndX;
      if (distance > 50) handleNextImage(e);
      if (distance < -50) handlePrevImage(e);
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  return (
    <section id="gallery" className="py-24 bg-[#F4F4F4] text-[#1A1917] relative">
      
      {/* Background Curvy Shape with Gradient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
         <svg className="absolute w-full h-full opacity-40" preserveAspectRatio="none" viewBox="0 0 1440 800" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,150 C300,450 700,-50 1440,250 L1440,800 C1000,500 400,900 0,700 Z" fill="url(#curve_gradient)"/>
            <defs>
               <linearGradient id="curve_gradient" x1="0" y1="0" x2="1440" y2="800" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#9C8465" stopOpacity="0.4" />
                  <stop offset="1" stopColor="#1A1917" stopOpacity="0.05" />
               </linearGradient>
            </defs>
         </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative">
        
        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-end mb-16 gap-8">
          <div className="shrink-0">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[1.1] text-[#1A1917]">
              The <br className="hidden md:block" />
              <span className="font-serif italic font-light text-[#73634B] capitalize">Lookbook</span>
            </h2>
          </div>
          
          {!loading && galleryItems.length > 0 && (
            <div className="flex flex-wrap items-center justify-start md:justify-end gap-y-4 gap-x-3 md:gap-x-6 w-full md:w-auto">
              {categories.map((cat, index) => (
                <React.Fragment key={cat}>
                  <button
                    onClick={() => setFilter(cat)}
                    className={`relative group px-2 py-1 font-bold uppercase text-[10px] md:text-xs tracking-[0.2em] transition-colors duration-300 cursor-pointer ${filter === cat ? "text-[#1A1917]" : "text-[#1A1917]/40 hover:text-[#1A1917]"}`}
                  >
                    <span className="relative z-10">{cat}</span>
                    <span className={`absolute inset-0 m-auto w-full h-[1.5px] bg-[#9C8465] -rotate-12 transform origin-center transition-transform duration-500 ${filter === cat ? "scale-x-125" : "scale-x-0 group-hover:scale-x-125"}`}></span>
                  </button>
                  {index < categories.length - 1 && <span className="text-[#1A1917]/20 font-light">|</span>}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 size={40} className="animate-spin text-[#9C8465] mb-4" />
            <span className="text-xs font-black uppercase tracking-widest text-[#1A1917]/40">Loading Lookbook...</span>
          </div>
        ) : galleryItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white/50 border-4 border-dashed border-[#1A1917]/10 rounded-xl">
             <ImageIcon size={48} className="text-[#1A1917]/20 mb-4" />
             <h3 className="text-lg font-black uppercase tracking-widest text-[#1A1917]/40 mb-2">Gallery is currently empty</h3>
             <p className="text-sm font-medium text-[#1A1917]/40 italic text-center max-w-sm">Our latest cuts and styling works will be showcased here soon.</p>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {filteredItems.map((item, index) => (
              <div 
                key={item.id} 
                tabIndex="0"
                className={`relative flex-shrink-0 w-[calc(50%-0.5rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)] group cursor-pointer animate-in fade-in zoom-in duration-500 outline-none ${item.aspect || 'aspect-square'}`}
                onClick={() => {
                  setScale(1);
                  setSelectedImageIndex(index);
                }}
              >
                {/* Unique Frame Design */}
                <div className="relative w-full h-full p-2.5 bg-white border border-[#1A1917]/10 shadow-[5px_5px_0_0_#9C8465] transition-all duration-300 group-hover:shadow-[8px_8px_0_0_#1A1917] group-hover:-translate-y-1 group-focus:shadow-[8px_8px_0_0_#1A1917] group-focus:-translate-y-1">
                  
                  {/* Corner Accents */}
                  <div className="absolute top-0 left-0 w-3 h-3 border-t-[2.5px] border-l-[2.5px] border-[#1A1917]" />
                  <div className="absolute top-0 right-0 w-3 h-3 border-t-[2.5px] border-r-[2.5px] border-[#1A1917]" />
                  <div className="absolute bottom-0 left-0 w-3 h-3 border-b-[2.5px] border-l-[2.5px] border-[#1A1917]" />
                  <div className="absolute bottom-0 right-0 w-3 h-3 border-b-[2.5px] border-r-[2.5px] border-[#1A1917]" />

                  {/* Image Container */}
                  <div className="relative w-full h-full overflow-hidden bg-[#E2E4E5]">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105 group-focus:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-[#1A1917]/80 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-all duration-500 flex flex-col items-center justify-center text-white p-4 text-center">
                      <Maximize2 size={28} className="mb-4 text-[#9C8465] translate-y-4 group-hover:translate-y-0 group-focus:translate-y-0 transition-transform duration-500" />
                      <h3 className="font-bold uppercase tracking-widest text-sm translate-y-4 group-hover:translate-y-0 group-focus:translate-y-0 transition-transform duration-500 delay-75 line-clamp-2 break-all px-2 w-full" title={item.title}>
                        {item.title}
                      </h3>
                      <span className="text-[10px] uppercase text-[#9C8465] mt-2 translate-y-4 group-hover:translate-y-0 group-focus:translate-y-0 transition-transform duration-500 delay-100 tracking-[0.2em]">{item.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full Image View (Lightbox) */}
        {selectedImageIndex !== null && (
          <div 
            className="fixed inset-0 z-[9999] bg-[#1A1917]/98 flex items-center justify-center animate-in fade-in duration-300 backdrop-blur-md touch-none"
            onClick={() => setSelectedImageIndex(null)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Close Button */}
            <button 
              className="fixed top-4 right-4 md:top-6 md:right-6 text-white/70 hover:text-white bg-white/10 hover:bg-red-500/80 rounded-full p-2.5 transition-all z-[99999] backdrop-blur-md shadow-lg cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImageIndex(null);
              }}
              title="Close (Esc)"
            >
              <X size={24} className="md:w-7 md:h-7" />
            </button>

            {/* Previous Button */}
            <button 
              className="absolute left-2 md:left-8 text-white/50 hover:text-white bg-black/40 hover:bg-[#9C8465] rounded-full p-2 md:p-4 transition-all z-[150] backdrop-blur-sm cursor-pointer"
              onClick={handlePrevImage}
              title="Previous (Left Arrow)"
            >
              <ChevronLeft size={24} className="md:w-9 md:h-9" />
            </button>

            {/* Next Button */}
            <button 
              className="absolute right-2 md:right-8 text-white/50 hover:text-white bg-black/40 hover:bg-[#9C8465] rounded-full p-2 md:p-4 transition-all z-[150] backdrop-blur-sm cursor-pointer"
              onClick={handleNextImage}
              title="Next (Right Arrow)"
            >
              <ChevronRight size={24} className="md:w-9 md:h-9" />
            </button>

            {/* Main Image Container */}
            <div className="relative w-full h-full p-4 md:p-12 flex flex-col items-center justify-center pointer-events-none animate-in zoom-in-95 duration-500">
               <img 
                 src={filteredItems[selectedImageIndex].url} 
                 alt={filteredItems[selectedImageIndex].title} 
                 className="max-w-full max-h-[75vh] md:max-h-[85vh] object-contain rounded-sm shadow-2xl pointer-events-auto"
                 style={{ 
                    transform: `scale(${scale})`, 
                    transition: initialPinchDist ? 'none' : 'transform 0.2s ease-out' 
                 }}
                 onClick={(e) => e.stopPropagation()} 
               />
               
               {/* Image Title & Category */}
               <div className="absolute bottom-6 w-full px-6 text-center pointer-events-auto" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-white font-bold uppercase tracking-widest text-sm sm:text-base line-clamp-2 break-all max-w-2xl mx-auto">
                    {filteredItems[selectedImageIndex].title}
                  </h3>
                  <p className="text-[#9C8465] font-black uppercase tracking-[0.2em] text-[10px] mt-2">
                    {filteredItems[selectedImageIndex].category} • {selectedImageIndex + 1} / {filteredItems.length}
                  </p>
               </div>
            </div>
          </div>
        )}

        {/* Dynamic Instagram CTA */}
        <div className="mt-16 md:mt-24 flex justify-center px-4">
            <a 
              href={instagramLink !== "#" ? instagramLink : undefined} 
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setInstaHover(true)}
              onMouseLeave={() => setInstaHover(false)}
              onTouchStart={() => setInstaHover(true)}
              onTouchEnd={() => setTimeout(() => setInstaHover(false), 200)}
              onClick={(e) => { if (instagramLink === "#") e.preventDefault(); }}
              className={`group flex items-center justify-center gap-2.5 md:gap-3 px-6 py-3.5 md:px-8 md:py-4 border border-[#1A1917] transition-all duration-300 font-bold uppercase tracking-[0.1em] md:tracking-[0.15em] text-[10px] sm:text-xs md:text-sm rounded-sm w-full sm:w-auto max-w-[280px] sm:max-w-none 
                ${instagramLink !== "#" 
                  ? (instaHover ? "bg-[#1A1917] text-white scale-[0.98]" : "bg-transparent text-[#1A1917]") 
                  : "opacity-50 cursor-not-allowed bg-transparent text-[#1A1917]"}
              `}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 w-4 h-4 md:w-[18px] md:h-[18px] ${instaHover ? 'scale-110' : ''}`}>
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                </svg>
                <span className="whitespace-nowrap">Follow Our Instagram</span>
            </a>
        </div>

      </div>
    </section>
  );
}