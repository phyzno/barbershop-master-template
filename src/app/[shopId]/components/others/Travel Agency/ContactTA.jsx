"use client";

import React from 'react';

export default function ContactTA({ shopId, shopData, pageSlug }) {

    const whatsappNumber = "+8801330738001";
    const whatsappLink = `https://wa.me/${whatsappNumber.replace('+', '')}`;

    return (
        <section id="contact" className="py-28 bg-white dark:bg-[#0f172a] transition-colors duration-500 font-sans relative">

            <div className="max-w-7xl mx-auto px-6 lg:px-8">

                {/* Section Header */}
                <div className="text-center mb-16">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <span className="h-[2px] w-8 bg-[#c5a059]" />
                        <span className="text-[#c5a059] font-bold tracking-[0.2em] text-xs uppercase">Connect With Us</span>
                        <span className="h-[2px] w-8 bg-[#c5a059]" />
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-[#0f172a] dark:text-white mb-6 tracking-tight">
                        Start Your Journey
                    </h2>
                    <p id="map1" className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-medium">
                        Have questions about Hajj, Visa, or Manpower? Our expert consultants are ready to assist you.
                    </p>
                </div>

                {/* 2-Column Main Layout - Perfect Alignment Tiling */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

                    {/* Left Side: Premium Contact Form */}
                    <div className="bg-gray-50 dark:bg-[#050810] p-8 md:p-10 rounded-[2.5rem] border border-gray-100 dark:border-gray-800 shadow-sm relative z-10 flex flex-col h-full">
                        <form className="space-y-5 flex-1 flex flex-col" onSubmit={(e) => e.preventDefault()}>
                            
                            {/* Row 1: Name & Mobile */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#c5a059] uppercase tracking-widest ml-1">Full Name</label>
                                    <input type="text" placeholder="John Doe" className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 transition-all text-gray-900 dark:text-white font-medium" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#c5a059] uppercase tracking-widest ml-1">Mobile Number</label>
                                    <input type="tel" placeholder="+880 1..." className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 transition-all text-gray-900 dark:text-white font-medium" />
                                </div>
                            </div>

                            {/* Row 2: Email & Service */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#c5a059] uppercase tracking-widest ml-1">Email Address</label>
                                    <input type="email" placeholder="john@company.com" className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 transition-all text-gray-900 dark:text-white font-medium" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#c5a059] uppercase tracking-widest ml-1">Service Interest</label>
                                    <div className="relative">
                                        <select className="w-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 transition-all text-gray-900 dark:text-white appearance-none cursor-pointer font-medium pr-12">
                                            <option>Hajj & Umrah</option>
                                            <option>Visa Processing</option>
                                            <option>Manpower Supply</option>
                                            <option>Flight Booking</option>
                                        </select>
                                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[#c5a059]">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Info Note for User */}
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 italic ml-1 mb-2">
                                * Please provide at least your Mobile number or Email address.
                            </p>

                            {/* Expanding Textarea */}
                            <div className="space-y-2 flex-1 flex flex-col">
                                <label className="text-xs font-bold text-[#c5a059] uppercase tracking-widest ml-1">Your Message</label>
                                <textarea placeholder="How can we help you?" className="w-full flex-1 bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/50 transition-all text-gray-900 dark:text-white resize-none font-medium min-h-[120px]"></textarea>
                            </div>

                            <button id="map_mobile" className="group w-full bg-[#c5a059] hover:bg-[#b38f4d] text-[#0f172a] font-black py-5 rounded-xl transition-all duration-300 shadow-lg shadow-[#c5a059]/20 flex items-center justify-center gap-3 active:scale-[0.98] mt-2">
                                <span>SEND MESSAGE</span>
                                <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </button>
                        </form>
                    </div>

                    {/* Right Side: Map & Contact Info */}
                    <div className="space-y-6 flex flex-col h-full">

                        {/* Google Map Integration */}
                        <div className="w-full h-[350px] md:h-[380px] rounded-[2.5rem] overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm relative group z-0">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d115967.79649416124!2d91.6842179!3d24.7270986!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x375105d7cbf38a4d%3A0x11c15190f6a26092!2sHafiz%20Travels!5e0!3m2!1sen!2sbd!4v1778709695688!5m2!1sen!2sbd"
                                className="w-full h-full grayscale-[0.6] contrast-[1.1] group-hover:grayscale-0 transition-all duration-700"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                            ></iframe>

                            <div className="absolute top-4 right-4 z-10 max-w-xs bg-white/90 dark:bg-[#050810]/90 backdrop-blur-sm p-4 rounded-xl border-5 border-[#c5a059] shadow-xl flex items-start gap-3">
                                <div className="flex-shrink-0 text-[#c5a059] mt-0.5">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                </div>
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-snug">
                                    North Goala bazar, Osmani nagar, Sylhet, Bangladesh, 3124
                                </p>
                            </div>
                        </div>

                        {/* Vertically Stacked Contact Info Cards */}
                        <div className="space-y-5">

                            {/* WhatsApp Card */}
                            <a href={whatsappLink} target="_blank" rel="noreferrer" className="flex items-center p-6 bg-white dark:bg-[#0f172a] border border-gray-100 dark:border-gray-800 rounded-2xl hover:border-[#c5a059]/40 hover:shadow-xl transition-all duration-300 group">
                                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 group-hover:bg-green-500 group-hover:text-white transition-all duration-300 border border-green-500/20 group-hover:border-transparent">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                </div>
                                <div className="ml-5 flex-1">
                                    <p className="text-[10px] font-black text-[#c5a059] uppercase tracking-widest mb-0.5">WhatsApp Connect</p>
                                    <p className="text-sm md:text-base font-bold text-gray-800 dark:text-white leading-snug">{whatsappNumber}</p>
                                </div>
                                <svg className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-[#c5a059] transform group-hover:translate-x-1.5 transition-all duration-300 ml-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                            </a>

                            {/* Email Card */}
                            <a href="mailto:support@travelpro.com" className="flex items-center p-6 bg-white dark:bg-[#0f172a] border border-gray-100 dark:border-gray-800 rounded-2xl hover:border-[#c5a059]/40 hover:shadow-xl transition-all duration-300 group">
                                <div className="w-12 h-12 bg-[#c5a059]/10 rounded-xl flex items-center justify-center text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-[#0f172a] transition-all duration-300 border border-[#c5a059]/20 group-hover:border-transparent">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                                <div className="ml-5 flex-1">
                                    <p className="text-[10px] font-black text-[#c5a059] uppercase tracking-widest mb-0.5">Email Support</p>
                                    <p className="text-sm md:text-base font-bold text-gray-800 dark:text-white leading-snug">support@travelpro.com</p>
                                </div>
                                <svg className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-[#c5a059] transform group-hover:translate-x-1.5 transition-all duration-300 ml-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                            </a>

                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}