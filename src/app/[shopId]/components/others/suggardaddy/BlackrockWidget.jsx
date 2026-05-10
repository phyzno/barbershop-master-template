"use client";
import React from 'react';
import { MapPin, Clock, Calendar, Gift, Scissors, Phone, ArrowRight } from 'lucide-react';
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

const BlackrockWidget = () => {
  return (
    <section className="w-full bg-[#F4F4F4] py-20 md:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Top Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-20 md:mb-32 flex-col-reverse lg:flex-row-reverse">
          
          {/* Image Section */}
          <ScrollReveal className="relative h-[500px] lg:h-[650px] w-full group">
            <div className="absolute inset-0 bg-[#E5E5E5] rounded-[2.5rem] transform rotate-3 transition-transform duration-500 group-hover:rotate-1"></div>
            <div className="absolute inset-0 rounded-[2.5rem] overflow-hidden border-8 border-white shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?q=80&w=2074&auto=format&fit=crop" 
                alt="Blackrock Barbershop" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="absolute top-10 -left-5 md:-left-10 bg-white p-5 rounded-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.1)] flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#1A1917] flex items-center justify-center text-white font-serif italic text-xl">#2</div>
              <div className="flex flex-col">
                <span className="font-bold text-[#1A1917] text-sm uppercase tracking-widest">Premium</span>
                <span className="text-[#1A1917]/50 text-xs">Bay View</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Content & 4 Buttons Section */}
          <ScrollReveal delay={150} className="flex flex-col">
            <span className="text-[#1A1917]/50 text-xs md:text-sm font-bold uppercase tracking-[0.3em] mb-4">Location 02</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight mb-6 text-[#1A1917] leading-[1.1]">
              Frascati <br /> Blackrock
            </h2>
            
            <p className="text-[#1A1917]/70 text-base font-light tracking-wide leading-relaxed mb-8">
              Sugar Daddy Barbers first Blackrock outpost boasts a large communal cutting area with eight stations, flanked by vintage 16th-century style barber chairs giving a classical yet luxurious feel. To the back is a remarkable waiting area, with floor to ceiling windows overlooking Dublin bay.
            </p>

            <div className="flex flex-col gap-5 mb-10 border-y border-[#1A1917]/10 py-8">
              <div className="flex items-center gap-4">
                <MapPin size={20} className="text-[#1A1917]" />
                <span className="text-[#1A1917] font-medium tracking-wide">Frascati Shopping Centre, County Dublin</span>
              </div>
              <div className="flex items-center gap-4">
                <Clock size={20} className="text-[#1A1917]" />
                <span className="text-[#1A1917] font-medium tracking-wide">Open Today: <span className="text-[#1A1917]/60">09:30 AM - 7:00 PM</span></span>
              </div>
            </div>

            {/* Premium Button Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Button 1: Book Appointment */}
              <a 
                href="https://www.phorest.com/salon/sugardaddyblackrock/book/service-selection"
                target="_blank"
                className="flex items-center justify-center gap-3 px-6 py-4 bg-[#1A1917] text-white font-bold uppercase tracking-[0.15em] text-[11px] hover:bg-transparent hover:text-[#1A1917] border-2 border-[#1A1917] transition-all duration-300 rounded-xl"
              >
                <Calendar size={15} />
                <span>Book Now</span>
              </a>
              
              {/* Button 2: Explore Services */}
              <a 
                href="/sugar-daddy#services"
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white text-[#1A1917] font-bold uppercase tracking-[0.15em] text-[11px] hover:bg-[#F4F4F4] border-2 border-transparent hover:border-[#1A1917]/20 transition-all duration-300 rounded-xl shadow-sm"
              >
                <Scissors size={15} />
                <span>Our Services</span>
              </a>

              {/* Button 3: Gift Vouchers */}
              <a 
                href="#gift-vouchers"
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white text-[#1A1917] font-bold uppercase tracking-[0.15em] text-[11px] hover:bg-[#F4F4F4] border-2 border-transparent hover:border-[#1A1917]/20 transition-all duration-300 rounded-xl shadow-sm"
              >
                <Gift size={15} />
                <span>Gift Vouchers</span>
              </a>

              {/* Button 4: Contact */}
              <a 
                href="/sugar-daddy#contact"
                className="flex items-center justify-center gap-3 px-6 py-4 bg-white text-[#1A1917] font-bold uppercase tracking-[0.15em] text-[11px] hover:bg-[#F4F4F4] border-2 border-transparent hover:border-[#1A1917]/20 transition-all duration-300 rounded-xl shadow-sm"
              >
                <Phone size={15} />
                <span>Contact Us</span>
              </a>
            </div>
          </ScrollReveal>
        </div>

        {/* Map Section */}
        <ScrollReveal delay={300} className="w-full">
          <div className="relative w-full h-[400px] md:h-[500px] rounded-[2.5rem] overflow-hidden border-8 border-white shadow-2xl group">
             <div className="absolute top-6 right-6 z-10 bg-[#1A1917] backdrop-blur-md px-6 py-3 rounded-2xl shadow-lg border border-gray-100 hidden md:flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/90">Live Location</span>
             </div>

             <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2384.345249262402!2d-6.181522600000001!3d53.301262900000005!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4867090fc142b3e1%3A0xa8f3b89a2ef77438!2sSugar%20Daddy%20Blackrock!5e0!3m2!1sen!2sie!4v1778441373682!5m2!1sen!2sie"
                width="100%"
                height="100%"
                style={{ border: 0, filter: "grayscale(50%) contrast(1.1) brightness(1.05)" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full grayscale hover:grayscale-0 transition-all duration-700 ease-in-out"
              ></iframe>
          </div>
          
          <div className="mt-8 text-center">
             <a 
               href="https://maps.app.goo.gl/ZbPhjRTapMdHz88K8" 
               target="_blank" 
               className="inline-flex items-center gap-2 text-[#1A1917]/40 hover:text-[#1A1917] text-[10px] font-bold uppercase tracking-[0.3em] transition-colors group"
             >
               Get Directions <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
             </a>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
};

export default BlackrockWidget;