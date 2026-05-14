"use client";

import React, { useEffect, useRef, useState } from 'react';

export default function ProcessTimelineTA({ shopId, shopData, pageSlug }) {
  const containerRef = useRef(null);
  const pathRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [arrowPoint, setArrowPoint] = useState({ x: 50, y: 0 }); 
  const [arrowStyle, setArrowStyle] = useState({ display: 'none', left: '50%', top: '0%', transform: 'rotate(90deg)' });

  const snakePath = "M 50 0 C 120 40, 120 126, 50 166.6 C -20 206, -20 293, 50 333.3 C 120 373, 120 460, 50 500 C -20 540, -20 626, 50 666.6 C 120 706, 120 793, 50 833.3 C -20 873, -20 960, 50 1000";

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !pathRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const start = rect.top - (windowHeight / 2) + 100; 
      const total = rect.height;

      let currentProgress = -start / total;
      currentProgress = Math.max(0, Math.min(1, currentProgress));
      
      setProgress(currentProgress);

      const length = pathRef.current.getTotalLength();
      const point = pathRef.current.getPointAtLength(length * currentProgress);
      
      setArrowPoint({ x: point.x, y: point.y });

      let angle = 90;
      if (currentProgress < 0.99) {
        const nextPoint = pathRef.current.getPointAtLength(length * (currentProgress + 0.01));
        const ratioX = (rect.width * 0.16) / 100;
        const ratioY = rect.height / 1000;
        const dx = (nextPoint.x - point.x) * ratioX;
        const dy = (nextPoint.y - point.y) * ratioY;
        angle = Math.atan2(dy, dx) * (180 / Math.PI);
      }

      setArrowStyle({
        display: 'flex',
        left: `${point.x}%`,
        top: `${(point.y / 1000) * 100}%`,
        transform: `translate(-50%, -50%) rotate(${angle}deg)`
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    setTimeout(handleScroll, 100);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const steps = [
    {
      id: 1, title: "Consultation & Assessment",
      desc: "Checking eligibility, passport status, and exact requirements for your journey.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    },
    {
      id: 2, title: "Service Selection",
      desc: "Curating the finest Hajj, Umrah, or Visa packages perfectly aligned with your budget.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
    },
    {
      id: 3, title: "Documentation & Medical",
      desc: "Complete arrangement of necessary paperwork and swift medical processing.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.675.27a6 6 0 01-3.86.517l-3.158-.632a2 2 0 01-1.465-1.943V4.943a2 2 0 011.465-1.943l3.158-.632a6 6 0 013.86.517l.675.27a6 6 0 003.86-.517l2.387.477a2 2 0 011.022.547V15.428z" />
    },
    {
      id: 4, title: "Visa Processing",
      desc: "Fast-tracked embassy submissions to ensure the highest approval rates.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    },
    {
      id: 5, title: "Flight & Accommodation",
      desc: "Securing premium airline tickets and world-class hotel accommodations globally.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    },
    {
      id: 6, title: "Departure & Support",
      desc: "Seamless fly-off with our continuous 24/7 dedicated support team.",
      icon: <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    }
  ];

  let activeIndex = Math.floor(progress * 6);
  if (activeIndex > 5) activeIndex = 5;

  return (
    <section id="workflow" className="py-32 bg-[#fafafa] dark:bg-[#050810] transition-colors duration-300 overflow-hidden font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        <div className="text-center mb-24">
          <h2 className="text-4xl font-extrabold text-[#0f172a] dark:text-white mb-4 tracking-tight">Our Workflow</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto font-medium">
            A seamless, transparent, and step-by-step process designed for corporate excellence.
          </p>
        </div>

        <div className="relative" ref={containerRef}>
          
          <div className="hidden md:block absolute left-[42%] right-[42%] top-0 bottom-0 z-0">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 100 1000" preserveAspectRatio="none">
              <defs>
                <clipPath id="glow-line-clip-premium">
                  <rect x="-10" y="-10" width="120" height={arrowPoint.y + 10} />
                </clipPath>
              </defs>
              <path d={snakePath} fill="none" className="stroke-gray-200 dark:stroke-gray-800" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path ref={pathRef} d={snakePath} fill="none" className="stroke-[#c5a059] dark:stroke-[#c5a059] drop-shadow-[0_0_10px_rgba(197,160,89,0.6)]" strokeWidth="3" vectorEffect="non-scaling-stroke" clipPath="url(#glow-line-clip-premium)" />
            </svg>

            <div style={arrowStyle} className="absolute w-8 h-8 flex items-center justify-center z-20 transition-opacity duration-300">
              <div className="absolute w-2 h-2 bg-white rounded-full shadow-[0_0_15px_4px_rgba(197,160,89,0.8)] z-10" />
              <svg className="absolute w-6 h-6 text-[#c5a059] drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 6 15 12 9 18" />
              </svg>
            </div>
          </div>

          <div className="md:hidden absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-800 z-0">
            <div className="w-full bg-[#c5a059] shadow-[0_0_10px_rgba(197,160,89,0.8)] transition-all duration-100" style={{ height: `${progress * 100}%` }} />
            <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center z-20 transition-all duration-100" style={{ top: `${progress * 100}%` }}>
              <div className="absolute w-2 h-2 bg-white rounded-full shadow-[0_0_15px_4px_rgba(197,160,89,0.8)] z-10" />
              <svg className="absolute w-6 h-6 text-[#c5a059] drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(90deg)' }}>
                <polyline points="9 6 15 12 9 18" />
              </svg>
            </div>
          </div>

          <div className="relative z-10 flex flex-col space-y-12 md:space-y-24">
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              const isCurrentlyFocused = activeIndex === index;
              const isPastCard = activeIndex > index;

              return (
                <div key={step.id} className={`relative w-full md:w-[42%] pl-14 md:pl-0 ${isEven ? 'self-start' : 'self-end'}`}>
                  <div 
                    className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-[2px] bg-[#c5a059] shadow-[0_0_8px_rgba(197,160,89,0.6)] transition-all duration-500 ease-in-out z-0 ${isEven ? 'right-0' : 'left-0'}`}
                    style={{
                      width: isCurrentlyFocused ? '4rem' : '0',
                      opacity: isCurrentlyFocused ? 1 : 0,
                      transform: isEven ? 'translateX(100%) translateY(-50%)' : 'translateX(-100%) translateY(-50%)' 
                    }}
                  />

                  <div 
                    className={`md:hidden absolute top-1/2 -translate-y-1/2 left-0 h-[2px] bg-[#c5a059] shadow-[0_0_8px_rgba(197,160,89,0.6)] transition-all duration-500 ease-in-out z-0`}
                    style={{
                      width: isCurrentlyFocused ? '1.5rem' : '0',
                      opacity: isCurrentlyFocused ? 1 : 0,
                      transform: 'translateX(-100%) translateY(-50%)'
                    }}
                  />

                  <div 
                    className={`relative p-8 rounded-2xl border transition-all duration-700 bg-white dark:bg-[#0f172a] backdrop-blur-xl group z-10
                      ${isCurrentlyFocused 
                        ? 'border-[#c5a059]/80 shadow-[0_10px_40px_-10px_rgba(197,160,89,0.3)] scale-[1.02]' 
                        : isPastCard
                          ? 'border-[#c5a059]/20 shadow-sm opacity-100 scale-100' 
                          : 'border-gray-200 dark:border-gray-800 opacity-50 scale-100'
                      }
                    `}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-all duration-700
                      ${isCurrentlyFocused || isPastCard 
                        ? 'bg-[#c5a059] text-[#0f172a] shadow-lg shadow-[#c5a059]/30' 
                        : 'bg-gray-100 dark:bg-gray-900 text-gray-400'
                      }
                    `}>
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        {step.icon}
                      </svg>
                    </div>

                    <h3 className={`text-xl font-bold mb-3 tracking-tight transition-colors duration-500 
                      ${isCurrentlyFocused || isPastCard ? 'text-[#0f172a] dark:text-white' : 'text-gray-400 dark:text-gray-600'}`}>
                      {step.id}. {step.title}
                    </h3>
                    <p className={`text-sm leading-relaxed transition-colors duration-500 
                      ${isCurrentlyFocused || isPastCard ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-600'}`}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}