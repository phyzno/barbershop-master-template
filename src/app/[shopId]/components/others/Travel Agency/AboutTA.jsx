"use client";

import React, { useEffect, useRef, useState } from 'react';

// ডাইনামিক অ্যানিমেটেড কাউন্টার কম্পোনেন্ট
const AnimatedCounter = ({ endValue, suffix }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const counterRef = useRef(null);

  useEffect(() => {
    // স্ক্রল করে ভিউপোর্টে এলে কাউন্টিং শুরু করার লজিক
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.5 } // ৫০% ভিজিবল হলে শুরু হবে
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => {
      if (counterRef.current) {
        observer.unobserve(counterRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isVisible) {
      let start = 0;
      const duration = 1000; // ১ সেকেন্ড ধরে কাউন্ট হবে
      const increment = endValue / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if (start >= endValue) {
          setCount(endValue);
          clearInterval(timer);
        } else {
          setCount(Math.ceil(start));
        }
      }, 16);

      return () => clearInterval(timer);
    }
  }, [isVisible, endValue]);

  return (
    <span ref={counterRef}>
      {count}<span className="text-inherit">{suffix}</span>
    </span>
  );
};

export default function AboutTA({ shopId, shopData, pageSlug }) {
  
  // সাফল্যের মাইলফলক (ভ্যালু এবং সাফিক্স আলাদা করা হয়েছে অ্যানিমেশনের জন্য)
  const milestones = [
    { 
      id: 1, 
      title: "Years of Excellence", 
      endValue: 12, 
      suffix: "+",
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /> 
    },
    { 
      id: 2, 
      title: "Successful Visas", 
      endValue: 15, 
      suffix: "K+",
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> 
    },
    { 
      id: 3, 
      title: "Happy Travelers", 
      endValue: 20, 
      suffix: "K+",
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /> 
    },
    { 
      id: 4, 
      title: "Global Partners", 
      endValue: 50, 
      suffix: "+",
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /> 
    }
  ];

  return (
    <section id="about" className="py-28 bg-[#fafafa] dark:bg-[#050810] transition-colors duration-500 overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side: Premium Image Composition */}
          <div className="relative">
            {/* Main Image */}
            <div className="relative rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-xl aspect-[4/5] lg:aspect-auto lg:h-[600px] group">
              <img 
                src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1200&auto=format&fit=crop" 
                alt="About TravelPro" 
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/80 via-transparent to-transparent opacity-80" />
            </div>

            {/* Floating Experience Badge (Animated) */}
            <div className="absolute -bottom-8 -right-8 md:-right-10 bg-white dark:bg-[#0f172a] p-2 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 animate-fade-in-up z-10">
              <div className="bg-[#c5a059] text-[#0f172a] rounded-2xl p-6 md:p-8 text-center flex flex-col justify-center items-center h-full min-w-[140px]">
                <span className="text-4xl md:text-5xl font-black mb-1">
                  <AnimatedCounter endValue={12} suffix="+" />
                </span>
                <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#0f172a]/90">Years of<br/>Trust</span>
              </div>
            </div>
          </div>

          {/* Right Side: Text Content & Milestones */}
          <div className="space-y-10 lg:pl-8">
            
            {/* Section Heading */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="h-[2px] w-8 bg-[#c5a059]" />
                <span className="text-[#c5a059] font-bold tracking-[0.2em] text-xs uppercase">Who We Are</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-[#0f172a] dark:text-white mb-6 tracking-tight leading-tight">
                A Legacy of Trust & <br className="hidden md:block"/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c5a059] to-[#dfc38a]">Excellence Globally</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed font-medium">
                At TravelPro, we don't just process visas or book flights; we craft seamless journeys. With over a decade of dedicated service in Hajj & Umrah, Global Tourism, and Corporate Manpower, we ensure your global aspirations are met with uncompromising standards.
              </p>
            </div>

            {/* Milestones Grid (Animated Counters) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              {milestones.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-white dark:bg-[#0f172a] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg hover:border-[#c5a059]/40 border-l-4 border-l-[#c5a059] transition-all duration-300 group flex items-center gap-5"
                >
                  <div className="flex-shrink-0 w-14 h-14 bg-[#c5a059]/10 rounded-xl flex items-center justify-center text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-[#0f172a] transition-all duration-300">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      {item.icon}
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-3xl font-black text-[#0f172a] dark:text-white mb-1 group-hover:text-[#c5a059] transition-colors">
                      <AnimatedCounter endValue={item.endValue} suffix={item.suffix} />
                    </h4>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {item.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="pt-4">
              <button className="group bg-[#0f172a] dark:bg-white text-white dark:text-[#0f172a] hover:bg-[#c5a059] dark:hover:bg-[#c5a059] hover:text-[#0f172a] font-black px-10 py-4 rounded-full transition-all duration-300 shadow-lg transform active:scale-95 flex items-center gap-3 cursor-pointer">
                <span>READ OUR STORY</span>
                <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}