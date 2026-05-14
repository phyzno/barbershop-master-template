"use client";

import React, { useState } from 'react';

export default function FaqTA({ shopId, shopData, pageSlug }) {
  // কোন প্রশ্নটি ওপেন আছে তা ট্র্যাক করার জন্য State
  const [activeIndex, setActiveIndex] = useState(0); // ডিফল্টভাবে প্রথমটি ওপেন থাকবে

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  // ডেমো প্রশ্নোত্তর লিস্ট (পরবর্তীতে shopData থেকে ডাইনামিক করতে পারবেন)
  const faqs = [
    {
      question: "What specific services do you provide?",
      answer: "We offer a comprehensive range of services including premium Hajj & Umrah packages, global tourist & student visa processing, corporate manpower supply, and complete flight & accommodation management."
    },
    {
      question: "How long does the visa processing take?",
      answer: "Processing times vary depending on the destination country and visa type. However, our fast-tracked embassy submissions ensure the highest approval rates in the shortest possible time. Typically, it takes between 7 to 15 working days."
    },
    {
      question: "Can I customize my travel or Umrah package?",
      answer: "Absolutely. We understand that every traveler has unique needs. Our expert consultants will work closely with you to tailor flights, 5-star hotel accommodations, and local guided tours according to your budget and preferences."
    },
    {
      question: "Do you handle medical clearance for manpower visas?",
      answer: "Yes, we manage the entire documentation process, including embassy-approved medical clearances and health checkups, ensuring a seamless and hassle-free procedure for overseas corporate placements."
    },
    {
      question: "Is there any hidden cost in your packages?",
      answer: "Transparency is our core principle. We provide a detailed breakdown of all costs during the initial consultation. There are no hidden fees or surprise charges at any step of our workflow."
    }
  ];

  return (
    <section id="faq" className="py-28 bg-white dark:bg-[#0f172a] transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="h-[2px] w-8 bg-[#c5a059]" />
            <span className="text-[#c5a059] font-bold tracking-[0.2em] text-xs uppercase">
              Knowledge Base
            </span>
            <span className="h-[2px] w-8 bg-[#c5a059]" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-[#0f172a] dark:text-white mb-6 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            Find quick answers to common queries regarding our travel packages, visa processing, and corporate services.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index;

            return (
              <div 
                key={index} 
                className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                  isOpen 
                    ? 'border-[#c5a059] bg-[#fafafa] dark:bg-[#050810] shadow-[0_10px_30px_-10px_rgba(197,160,89,0.15)]' 
                    : 'border-gray-100 dark:border-gray-800/60 bg-white dark:bg-[#0f172a] hover:border-[#c5a059]/40'
                }`}
              >
                {/* Question Header (Clickable) */}
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none cursor-pointer"
                >
                  <h3 className={`text-lg font-bold pr-8 transition-colors duration-300 ${
                    isOpen ? 'text-[#c5a059]' : 'text-[#0f172a] dark:text-white'
                  }`}>
                    {faq.question}
                  </h3>
                  
                  {/* Plus/Minus Icon */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 hover:border-[#c5a059] ${
                    isOpen 
                      ? 'border-[#c5a059] bg-[#c5a059] text-[#0f172a]' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                  }`}>
                    <svg 
                      className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor" 
                      strokeWidth="2.5"
                    >
                      {isOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /> // Minus
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /> // Plus
                      )}
                    </svg>
                  </div>
                </button>

                {/* Answer Content (Animated Expansion) */}
                <div 
                  className={`transition-all duration-500 ease-in-out ${
                    isOpen ? 'max-h-96 opacity-100 pb-6 px-6' : 'max-h-0 opacity-0 overflow-hidden px-6'
                  }`}
                >
                  <p className="text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}