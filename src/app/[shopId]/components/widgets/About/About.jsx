"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Star, Award, ArrowRight, CheckCircle2 } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase'; // Ensure this points to your central firebase config
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

export default function About({ shopId }) {
  const [expCount, setExpCount] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const sectionRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  // Dynamic content states with fallback values
  const [aboutData, setAboutData] = useState({
    title: "True",
    italicTitle: "Craft.",
    paragraphs: [
      "Step into a world where classic grooming meets contemporary style.",
      "Our artisans are passionate about their craft, utilizing time-honored techniques and premium products to ensure you always put your best face forward."
    ],
    features: [
      "Artisan Barbers",
      "Bespoke Grooming Products",
      "Unparalleled Atmosphere"
    ],
    imageUrl: "https://images.unsplash.com/photo-1619216313450-866406ac6bb9?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
  });

  const [targetExp, setTargetExp] = useState(15);
  const [targetRating, setTargetRating] = useState(4.6);

  const [discoverAction, setDiscoverAction] = useState({ 
    text: 'Discover More', 
    url: '#gallery', 
    targetMode: '_self' 
  });

  // 1. Fetch data from Firebase dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    // Pointing to the new multi-tenant structure
    const shopRef = doc(db, 'shops', shopId);
    
    const unsubscribe = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Fetch about section content
        if (data.about) {
          setAboutData(prevData => ({ ...prevData, ...data.about }));
        }
        
        // Fetch global stats from shopInfo
        if (data.shopInfo) {
          if (data.shopInfo.establishedYear) {
            const currentYear = new Date().getFullYear();
            const yearsOfExperience = currentYear - Number(data.shopInfo.establishedYear);
            setTargetExp(yearsOfExperience > 0 ? yearsOfExperience : 1);
          }
          if (data.shopInfo.averageRating) {
            setTargetRating(Number(data.shopInfo.averageRating));
          }
        }
      }
    });

    return () => unsubscribe();
  }, [shopId]);

  // 2. Scroll Intersection Observer for animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, [hasAnimated]);

  // 3. Experience Counter Animation
  useEffect(() => {
    if (hasAnimated && targetExp > 0) {
      let currentExp = 0;
      const expStepTime = Math.max(20, Math.floor(1500 / targetExp)); 
      
      const expTimer = setInterval(() => {
        currentExp += 1;
        if (currentExp >= targetExp) {
          setExpCount(targetExp);
          clearInterval(expTimer);
        } else {
          setExpCount(currentExp);
        }
      }, expStepTime);

      return () => clearInterval(expTimer);
    }
  }, [hasAnimated, targetExp]);

  // 4. Rating Counter Animation
  useEffect(() => {
    if (hasAnimated && targetRating > 0) {
      let currentRating = 0;
      const ratingTimer = setInterval(() => {
        currentRating += 0.1;
        if (currentRating >= targetRating) {
          setRatingCount(Number(targetRating).toFixed(1));
          clearInterval(ratingTimer);
        } else {
          setRatingCount(Number(currentRating.toFixed(1)));
        }
      }, 40);

      return () => clearInterval(ratingTimer);
    }
  }, [hasAnimated, targetRating]);

  useEffect(() => {
    if (!shopId) return;

    const themeRef = doc(db, 'shops', shopId, 'theme', 'frontend');
    const unsubscribeTheme = onSnapshot(themeRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const sections = data.sections || [];
        const actions = data.actions || {};
        
        // About সেকশনটি খুঁজে বের করা
        const aboutSection = sections.find(sec => sec.code && sec.code.includes('WIDGET: About'));
        
        // যদি About সেকশন এবং তার আন্ডারে discoverBtn থাকে, তবে State আপডেট করা
        if (aboutSection && actions[aboutSection.id]?.discoverBtn) {
          setDiscoverAction({
            text: actions[aboutSection.id].discoverBtn.text || 'Discover More',
            url: actions[aboutSection.id].discoverBtn.url || '#gallery',
            targetMode: actions[aboutSection.id].discoverBtn.targetMode || '_self'
          });
        }
      }
    });

    return () => unsubscribeTheme();
  }, [shopId]);

  return (
    // Premium Ash Color Background
    <section id="about" ref={sectionRef} className="py-24 bg-[#E2E4E5] text-[#1A1917] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        <div className="flex flex-col lg:flex-row items-stretch gap-16 lg:gap-24">
          
          {/* Left Side: Image with Thick Borders & Cards */}
          <div className="w-full lg:w-1/2 relative mt-10 lg:mt-0 flex flex-col">
            
            {/* Image Wrapper (সবার প্রথমে আসবে) */}
            <ScrollReveal delay={0} className="relative flex-grow flex flex-col h-full">
              <div className="relative border-l-[16px] md:border-l-[24px] border-b-[16px] md:border-b-[24px] border-[#1A1917] pb-4 pl-4 rounded-bl-2xl group flex-grow flex flex-col h-full">
                <div className="relative overflow-hidden rounded-tr-2xl rounded-bl-sm flex-grow min-h-[400px] w-full">
                   <img
                      src={aboutData.imageUrl}
                      alt="Premium Barbershop"
                      className="absolute inset-0 w-full h-full object-cover shadow-xl hover:grayscale-0 grayscale transition-transform duration-1000 group-hover:scale-105"
                   />
                </div>
              </div>
            </ScrollReveal>

            {/* Dynamic Experience Card (একটু পরে ভাসতে ভাসতে আসবে) */}
            <ScrollReveal delay={150} className="absolute -top-4 -right-2 md:-top-10 md:-right-10 z-20 scale-90 md:scale-100">
              <div className="bg-white p-4 md:p-8 rounded-xl shadow-2xl border border-black/5 flex flex-col items-center animate-bounce-slow">
                <Award className="w-6 h-6 md:w-8 md:h-8 text-[#9C8465] mb-1 md:mb-2" />
                <span className="text-3xl md:text-5xl font-black text-[#1A1917] leading-none">
                  {expCount}+
                </span>
                <span className="text-[8px] md:text-xs font-bold text-gray-500 uppercase tracking-[0.2em] text-center mt-1 md:mt-2">
                  Years Of<br/>Experience
                </span>
              </div>
            </ScrollReveal>

            {/* Dynamic Rating Card (সবশেষে আসবে) */}
            <ScrollReveal delay={300} className="absolute bottom-6 -left-4 md:bottom-10 md:-left-12 z-20 scale-90 md:scale-100">
              <div className="bg-white p-3 md:p-6 rounded-xl shadow-2xl border border-black/5 flex items-center gap-3 md:gap-4">
                <div className="p-2 md:p-4 bg-[#9C8465]/10 rounded-full flex-shrink-0">
                  <Star className="fill-[#9C8465] text-[#9C8465] w-5 h-5 md:w-8 md:h-8" />
                </div>
                <div>
                  <p className="text-xl md:text-3xl font-black text-[#1A1917] leading-none">
                    {ratingCount}/5
                  </p>
                  <div className="flex text-[#9C8465] mt-1 mb-1">
                    {[1, 2, 3, 4, 5].map((starIdx) => (
                      <Star 
                        key={starIdx} 
                        className={`fill-current w-2 h-2 md:w-3 md:h-3 ${
                          starIdx <= Math.round(ratingCount) ? 'opacity-100' : 'opacity-30'
                        }`} 
                      />
                    ))}
                  </div>
                  <p className="text-[8px] md:text-[10px] font-bold text-gray-500 uppercase tracking-widest">Client Reviews</p>
                </div>
              </div>
            </ScrollReveal>

          </div>

          {/* Right Side: Text Content with Top-Left Border */}
          <div className="w-full lg:w-1/2 flex flex-col">
            
            <div className="relative border-l-[16px] md:border-l-[24px] border-t-[16px] md:border-t-[24px] border-[#1A1917] pt-8 pl-6 md:pt-12 md:pl-10 rounded-tl-2xl flex-grow flex flex-col justify-center">

              {/* Dynamic Titles */}
              <ScrollReveal delay={100}>
                <h2 className="text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight leading-[1.1] mb-8 text-[#1A1917]">
                  {aboutData.title} <span className="font-serif italic font-light text-[#73634B] capitalize">{aboutData.italicTitle}</span>
                </h2>
              </ScrollReveal>

              {/* Dynamic Paragraphs */}
              <ScrollReveal delay={200}>
                <div className="space-y-6 text-[#1A1917]/70 font-medium text-base md:text-lg leading-relaxed mb-10 max-w-lg">
                  {aboutData.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </ScrollReveal>

              {/* Dynamic Features List */}
              <ScrollReveal delay={300}>
                <ul className="space-y-5 mb-12 text-sm md:text-base font-bold text-[#1A1917] uppercase tracking-wider">
                  {aboutData.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-4 group">
                      <div className="p-2 bg-[#9C8465]/10 rounded-full group-hover:bg-[#9C8465]/20 transition-colors">
                          <CheckCircle2 className="text-[#9C8465] w-5 h-5 shrink-0" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </ScrollReveal>

              {/* Action Button */}
              <ScrollReveal delay={400}>
                <div className="mt-auto md:mt-0">
                  <a 
                    href={discoverAction.url} 
                    target={discoverAction.targetMode === '_blank' ? '_blank' : '_self'}
                    className="group flex items-center gap-3 px-8 py-4 bg-[#1A1917] text-white hover:bg-[#9C8465] active:bg-[#9C8465] active:scale-[0.98] transition-all duration-300 font-bold uppercase tracking-[0.15em] text-sm rounded-sm shadow-xl w-max cursor-pointer"
                  >
                    <span>{discoverAction.text}</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 group-active:translate-x-1 transition-transform" />
                  </a>
                </div>
              </ScrollReveal>

            </div>
            
          </div>

        </div>

      </div>
    </section>
  );
}