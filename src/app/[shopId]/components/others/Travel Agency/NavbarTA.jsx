"use client";

import React, { useState, useEffect } from 'react';

export default function NavbarTA({ shopId, shopData, pageSlug }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'About Us', href: '#about' },
    { name: 'Services', href: '#services' },
    { name: 'Packages', href: '#packages' },
    { name: 'WorkFlow', href: '#workflow' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <nav className={`fixed w-full z-[100] transition-all duration-500 ${
      isScrolled 
      ? 'bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 py-4 shadow-xl' 
      : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex justify-between items-center">
        
        {/* Logo */}
        <a href="#" className="flex items-center gap-2 group cursor-pointer">
          <div className="w-10 h-10 bg-[#c5a059] rounded-lg flex items-center justify-center rotate-45 group-hover:rotate-0 transition-all duration-500 shadow-lg shadow-[#c5a059]/20">
            <span className="text-white font-bold text-xl -rotate-45 group-hover:rotate-0 transition-all duration-500">HT</span>
          </div>
          <span className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${
            isScrolled ? 'text-[#0f172a] dark:text-white' : 'text-white'
          }`}>
            Hafeez<span className="text-[#c5a059]">Travels</span>
          </span>
        </a>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <a 
              key={link.name}
              href={link.href}
              className={`relative py-1 text-sm font-semibold tracking-wide transition-colors duration-300 group
                ${isScrolled ? 'text-gray-700 dark:text-gray-200' : 'text-gray-100'}
              `}
            >
              {link.name}
              {/* Left to Right Underline Animation */}
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#c5a059] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          
          <a href="#map1" className="bg-[#c5a059] hover:bg-[#b38f4d] text-white px-7 py-3 rounded-full text-sm font-bold transition-all duration-300 transform active:scale-95 shadow-lg shadow-[#c5a059]/30 cursor-pointer">
            CONSULT NOW
          </a>
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-[#c5a059]">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white dark:bg-[#0f172a] shadow-2xl animate-fade-in-down border-t border-gray-100 dark:border-gray-800">
          <div className="p-6 space-y-4">
            {navLinks.map((link) => (
              <a key={link.name} href={link.href} className="block text-lg font-medium text-gray-800 dark:text-gray-100">{link.name}</a>
            ))}
            <button className="w-full bg-[#c5a059] text-white py-4 rounded-xl font-bold">GET STARTED</button>
          </div>
        </div>
      )}
    </nav>
  );
}