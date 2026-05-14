"use client";

import React from 'react';

export default function FooterTA({ shopId, shopData, pageSlug }) {
  const currentYear = new Date().getFullYear();
  
  // সোশ্যাল মিডিয়া লিংক এবং সম্পূর্ণ SVG আইকন
  const socialLinks = [
    { 
      name: 'Facebook', 
      href: '#', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" /></svg>
    },
    { 
      name: 'WhatsApp', 
      href: 'https://wa.me/8801330738001', 
      icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
    },
    { 
      name: 'Instagram', 
      href: '#', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
    },
    { 
      name: 'Twitter', 
      href: '#', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" /></svg>
    },
    { 
      name: 'LinkedIn', 
      href: '#', 
      icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z M2 9h4v12H2z M4 2a2 2 0 11-2 2 2 2 0 012-2" /></svg>
    },
  ];

  return (
    <footer className="bg-[#0f172a] text-white pt-24 pb-8 transition-colors duration-500 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Footer Main Content - Smart Tiling (Gap Adjustments) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-16 mb-16 border-b border-gray-800/80 pb-16">
          
          {/* Column 1: Navigation Links */}
          <div className="lg:pr-4">
            <h4 className="text-[#c5a059] font-bold text-xs tracking-[0.2em] uppercase mb-8">Navigation</h4>
            <ul className="space-y-4">
              {['Home', 'Packages', 'About Us', 'Success Stories', 'FAQ', 'Contact'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-gray-400 hover:text-[#c5a059] text-sm font-medium transition-colors duration-300 flex items-center group">
                    <span className="w-0 h-[1px] bg-[#c5a059] group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-3"></span>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Core Expertise */}
          <div className="lg:pr-4">
            <h4 className="text-[#c5a059] font-bold text-xs tracking-[0.2em] uppercase mb-8">Our Expertise</h4>
            <ul className="space-y-4">
              {['Hajj & Umrah', 'Tourist Visa', 'Student Visa', 'Manpower Supply', 'Air Ticketing', 'Medical Support'].map((service) => (
                <li key={service}>
                  <a href="#" className="text-gray-400 hover:text-[#c5a059] text-sm font-medium transition-colors duration-300 flex items-center group">
                    <span className="w-0 h-[1px] bg-[#c5a059] group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-3"></span>
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Information (Interactive Links) */}
          <div className="lg:pr-4">
            <h4 className="text-[#c5a059] font-bold text-xs tracking-[0.2em] uppercase mb-8">Get In Touch</h4>
            <div className="space-y-6">
              
              {/* Location -> Scrolls to Map */}
              <a href="#map_mobile" className="flex sm:hidden items-start gap-4 group cursor-pointer hover:opacity-80 transition-all">
                <div className="text-[#c5a059] mt-1 group-hover:scale-110 transition-transform flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <p className="text-gray-400 group-hover:text-white text-sm font-medium leading-relaxed transition-colors">
                  North Goala bazar, Osmani nagar, Sylhet, Bangladesh, 3124
                </p>
              </a>

              <a href="#map1" className="hidden sm:flex items-start gap-4 group cursor-pointer hover:opacity-80 transition-all">
                <div className="text-[#c5a059] mt-1 group-hover:scale-110 transition-transform flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <p className="text-gray-400 group-hover:text-white text-sm font-medium leading-relaxed transition-colors">
                  North Goala bazar, Osmani nagar, Sylhet, Bangladesh, 3124
                </p>
              </a>
              
              {/* Phone -> Opens Dialer */}
              <a href="tel:+8801330738001" className="flex items-center gap-4 group cursor-pointer hover:opacity-80 transition-all">
                <div className="text-[#c5a059] group-hover:scale-110 transition-transform flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                </div>
                <p className="text-gray-400 group-hover:text-white text-sm font-bold transition-colors">+8801330738001</p>
              </a>

              {/* Email -> Opens Mail App */}
              <a href="mailto:support@travelpro.com" className="flex items-center gap-4 group cursor-pointer hover:opacity-80 transition-all">
                <div className="text-[#c5a059] group-hover:scale-110 transition-transform flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <p className="text-gray-400 group-hover:text-white text-sm font-bold transition-colors">support@travelpro.com</p>
              </a>

            </div>
          </div>

          {/* Column 4: Logo & Vision & Socials */}
          <div>
            <a href='#' className="flex items-center gap-2 group cursor-pointer mb-6">
              <div className="w-10 h-10 bg-[#c5a059] rounded-lg flex items-center justify-center rotate-45 group-hover:rotate-0 transition-all duration-500 shadow-lg shadow-[#c5a059]/20">
                <span className="text-[#0f172a] font-bold text-xl -rotate-45 group-hover:rotate-0 transition-all duration-500">HT</span>
              </div>
              <span className="text-2xl font-bold tracking-tight">
                Hafeez<span className="text-[#c5a059]">Travels</span>
              </span>
            </a>
            <p className="text-gray-400 text-sm leading-relaxed font-medium mb-6">
              আপনার নিরাপদ এবং নির্ভরযোগ্য ট্রাভেল পার্টনার। আমরা হজ, ওমরাহ এবং গ্লোবাল ম্যানপাওয়ার সলিউশনে শ্রেষ্ঠত্ব নিশ্চিত করি।
            </p>
            {/* Social Icons Stack */}
            <div className="flex flex-wrap gap-3">
              {socialLinks.map((social) => (
                <a 
                  key={social.name} 
                  href={social.href} 
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full border border-gray-700/60 flex items-center justify-center text-gray-400 hover:bg-[#c5a059] hover:text-[#0f172a] hover:border-[#c5a059] transition-all duration-300 shadow-sm"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Bar: Payment Gateway & Copyright Centered */}
        <div className="flex flex-col items-center justify-center gap-5">
          {/* Payment Methods Logo Section */}
          <div className="bg-white/5 backdrop-blur-sm px-4 py-3 rounded-xl border border-white/5 hover:border-[#c5a059]/20 transition-all duration-500 group inline-block cursor-pointer">
            <img 
              src="https://phitron.io/assets/payments--ZYUOnm8.png" 
              alt="Supported Payment Methods" 
              className="h-7 md:h-8 object-contain filter opacity-80 group-hover:opacity-100 group-hover:brightness-110 transition-all"
            />
          </div>
          
          <p className="text-gray-500 text-[11px] md:text-xs font-bold tracking-[0.2em] uppercase text-center mt-2">
            © {currentYear} TravelPro. All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}