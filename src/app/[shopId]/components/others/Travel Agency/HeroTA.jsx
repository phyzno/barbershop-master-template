"use client";

import React, { useState, useEffect, useRef } from 'react';

export default function HeroTA({ shopId, shopData, pageSlug }) {
    const [service, setService] = useState('');
    const [country, setCountry] = useState('');
    
    // Custom dropdown states
    const [isServiceOpen, setIsServiceOpen] = useState(false);
    const [isCountryOpen, setIsCountryOpen] = useState(false);
    const [dropdownDirection, setDropdownDirection] = useState('down'); // 'down' or 'up'
    
    const dropdownRef = useRef(null);

    const servicesList = ["Hajj & Umrah", "Tourist Visa", "Student Visa", "Manpower Visa", "Visa Processing"];
    const countriesList = [
        "United States", "United Kingdom", "Canada", "Australia",
        "UAE", "Malaysia", "Singapore", "Schengen Area", "Japan", "South Korea"
    ];

    // Click outside to close dropdowns
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsServiceOpen(false);
                setIsCountryOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Function to calculate available space and determine dropdown direction
    const checkDropdownDirection = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        
        // 280px is roughly the max height of our dropdown
        if (spaceBelow < 280 && rect.top > 280) {
            setDropdownDirection('up');
        } else {
            setDropdownDirection('down');
        }
    };

    const handleServiceSelect = (selectedService) => {
        setService(selectedService);
        setIsServiceOpen(false);
        
        if (selectedService === 'Hajj & Umrah') {
            setCountry('Saudi Arabia');
        } else {
            setCountry(''); 
        }
    };

    const handleCountrySelect = (selectedCountry) => {
        setCountry(selectedCountry);
        setIsCountryOpen(false);
    };

    // লজিক: কান্ট্রি ফিল্ড কখন ডিজেবল থাকবে
    const isCountryDisabled = service === '' || service === 'Hajj & Umrah';

    return (
        <div className="relative w-full min-h-screen flex items-center justify-center bg-[#0f172a] z-50 font-sans">

            {/* Premium Video Background */}
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/80 via-[#0f172a]/40 to-[#0f172a]/30 z-10" />
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover opacity-60 -scale-x-100"
                >
                    <source src="https://www.pexels.com/download/video/15622227-uhd_2560_1440_24fps.mp4" type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            </div>

            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 lg:px-8 pt-20">
                <div className="max-w-3xl">

                    {/* Animated Star Border Box (Top Badge) */}
                    <div className="relative inline-flex items-center justify-center p-[2px] rounded-full overflow-hidden mb-8 animate-fade-in shadow-[0_0_20px_rgba(197,160,89,0.15)]">
                        <span className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,#c5a059_50%,transparent_100%)]" />
                        
                        <div className="inline-flex h-full w-full items-center justify-center rounded-full bg-[#0f172a] px-6 py-2.5 gap-2.5 relative z-10">
                            <svg className="w-4 h-4 text-[#c5a059]" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                            </svg>
                            <span className="text-[#c5a059] font-bold tracking-[0.2em] text-xs uppercase">
                                Elite Travel & Career Solutions
                            </span>
                        </div>
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-8 leading-[1.1] tracking-tight">
                        Global Opportunities <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c5a059] to-[#dfc38a]">
                            Without Boundaries
                        </span>
                    </h1>

                    <p className="text-gray-300 text-lg md:text-xl mb-12 max-w-2xl leading-relaxed">
                        Premium step-by-step processing for Hajj & Umrah, International Tourism, and professional Manpower placement worldwide.
                    </p>

                    {/* Premium Search / Filter Widget */}
                    <div ref={dropdownRef} className="bg-white/10 backdrop-blur-xl p-3 rounded-3xl md:rounded-full border border-white/20 flex flex-col md:flex-row gap-3 max-w-4xl shadow-2xl relative">

                        {/* 1. Custom Service Category Dropdown */}
                        <div className="flex-1 relative">
                            <button
                                type="button"
                                onClick={(e) => {
                                    checkDropdownDirection(e);
                                    setIsServiceOpen(!isServiceOpen);
                                    setIsCountryOpen(false);
                                }}
                                className={`w-full px-6 py-4 rounded-full flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 border border-transparent transition-colors font-medium
                                    ${service === '' ? 'bg-white/5 text-gray-400 cursor-pointer' : 'bg-white/5 text-white hover:bg-white/10 cursor-pointer'}`}
                            >
                                <span className="truncate">{service || "Select Service"}</span>
                                <svg className={`w-5 h-5 text-[#c5a059] transition-transform duration-300 ${isServiceOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {/* Service Dropdown Menu (Flexible Position) */}
                            {isServiceOpen && (
                                <div className={`absolute left-0 w-full bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden z-50 animate-fade-in-up 
                                    ${dropdownDirection === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
                                >
                                    <div className="py-2 max-h-70 overflow-y-auto custom-scrollbar">
                                        {servicesList.map((item) => (
                                            <div
                                                key={item}
                                                onClick={() => handleServiceSelect(item)}
                                                className={`px-6 py-3 cursor-pointer transition-colors font-medium flex items-center
                                                    ${service === item ? 'bg-[#c5a059]/10 text-[#c5a059]' : 'text-slate-700 hover:bg-slate-50 hover:text-[#c5a059]'}`}
                                            >
                                                {item}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 2. Custom Country Selection Dropdown */}
                        <div className="flex-1 relative">
                            <button
                                type="button"
                                onClick={(e) => {
                                    if (!isCountryDisabled) {
                                        checkDropdownDirection(e);
                                        setIsCountryOpen(!isCountryOpen);
                                        setIsServiceOpen(false);
                                    }
                                }}
                                disabled={isCountryDisabled}
                                className={`w-full px-6 py-4 rounded-full flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 border border-transparent transition-colors font-medium
                                    ${isCountryDisabled 
                                        ? 'bg-white/5 text-gray-400 cursor-not-allowed opacity-70' 
                                        : 'bg-white/5 text-white hover:bg-white/10 cursor-pointer'}
                                `}
                            >
                                <span className="truncate">{country || "Select Country"}</span>
                                <svg className={`w-5 h-5 text-[#c5a059] transition-transform duration-300 ${isCountryOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {/* Country Dropdown Menu (Flexible Position) */}
                            {isCountryOpen && (
                                <div className={`absolute left-0 w-full bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] overflow-hidden z-50 animate-fade-in-up 
                                    ${dropdownDirection === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
                                >
                                    <div className="py-2 max-h-70 overflow-y-auto custom-scrollbar">
                                        {countriesList.map((item) => (
                                            <div
                                                key={item}
                                                onClick={() => handleCountrySelect(item)}
                                                className={`px-6 py-3 cursor-pointer transition-colors font-medium flex items-center
                                                    ${country === item ? 'bg-[#c5a059]/10 text-[#c5a059]' : 'text-slate-700 hover:bg-slate-50 hover:text-[#c5a059]'}`}
                                            >
                                                {item}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3. Search / Action Button */}
                        <button className="group bg-[#c5a059] hover:bg-[#b38f4d] text-[#0f172a] font-black px-10 py-4 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer z-10">
                            <span>EXPLORE</span>
                            <svg
                                className="w-5 h-5 transition-transform duration-300 transform group-hover:translate-x-1.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
}