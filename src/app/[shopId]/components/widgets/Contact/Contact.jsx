"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone, MapPin, AlertCircle, ArrowRight, Clock, ChevronDown, Loader2, CheckCircle2, X } from 'lucide-react';

// Import initialized db from central firebase config
import { doc, onSnapshot, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Phone Formatter Import (Ensure this path is correct in your project)
import { formatPhoneNumber, formatInputNumber, getCallableNumber, COUNTRY_FORMATS, unformatPhoneNumber } from '@/lib/phoneFormatter';

// reveal
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

// Popular email domains for suggestions
const POPULAR_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];

export default function Contact({ shopId }) {
  const [formData, setFormData] = useState({ 
    fullName: '', 
    email: '', 
    phoneCode: '+1', 
    phoneNumber: '',
    service: '', 
    message: '' 
  });

  // Default Fallback Settings
  const [settings, setSettings] = useState({
    phones: [{ code: '+1', number: '1234567890', isFeatured: true }],
    emails: [{ address: 'hello@barbershop.com', isFeatured: true }],
    address: 'Studio 24, Dhanmondi, Dhaka, Bangladesh',
    mapLink: '',
    operatingHours: [
      { type: 'range', startDay: 'MON', endDay: 'FRI', openHour: '10', openMin: '00', openAmPm: 'AM', closeHour: '08', closeMin: '00', closeAmPm: 'PM' },
      { type: 'single', singleDay: 'SATURDAY', openHour: '09', openMin: '00', openAmPm: 'AM', closeHour: '09', closeMin: '00', closeAmPm: 'PM' },
      { type: 'single', singleDay: 'SUNDAY', isClosed: true }
    ],
  });

  const [errors, setErrors] = useState({});
  const [isWobbling, setIsWobbling] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Custom Unified Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'success', // 'success' or 'error'
    message: ''
  });
  
  // States for Email Suggestion
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);
  const [filteredDomains, setFilteredDomains] = useState([]);
  
  const formRef = useRef(null);
  const emailInputRef = useRef(null);

  // Fetch dynamic settings based on shopId
  useEffect(() => {
    if (!shopId) return;

    const shopRef = doc(db, 'shops', shopId);
    const unsubscribe = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        if (data.contact || data.operatingHours || data.shopInfo) {
          let fetchedPhones = data.contact?.phones || [];
          let fetchedEmails = data.contact?.emails || [];

          // Single value fallback to array structure if needed
          if (fetchedPhones.length === 0 && data.contact?.phone) {
             fetchedPhones = [{ code: '+1', number: data.contact.phone, isFeatured: true }];
          }
          if (fetchedEmails.length === 0 && data.contact?.email) {
             fetchedEmails = [{ address: data.contact.email, isFeatured: true }];
          }

          setSettings(prev => ({
             ...prev,
             phones: fetchedPhones.length > 0 ? fetchedPhones : prev.phones,
             emails: fetchedEmails.length > 0 ? fetchedEmails : prev.emails,
             address: data.contact?.address || prev.address,
             mapLink: data.contact?.mapLink || prev.mapLink,
             operatingHours: data.operatingHours || prev.operatingHours,
          }));

          // Set default country code based on featured phone
          const featured = fetchedPhones.find(p => p.isFeatured) || fetchedPhones[0];
          if (featured && featured.code) {
             setFormData(prev => ({ ...prev, phoneCode: featured.code }));
          }
        }
      }
    });

    return () => unsubscribe();
  }, [shopId]);

  // Wobble Animation Trigger
  useEffect(() => {
    const observerOptions = { root: null, rootMargin: "-45% 0px -45% 0px", threshold: 0 };
    const observer = new IntersectionObserver(([entry]) => { setIsWobbling(entry.isIntersecting); }, observerOptions);
    if (formRef.current) observer.observe(formRef.current);
    return () => observer.disconnect();
  }, []);

  // --- Smart Email Suggestion Logic ---
  const handleEmailChange = (e) => {
    const val = e.target.value.toLowerCase(); 
    
    setFormData(prev => ({ ...prev, email: val })); 
    if (errors.email) setErrors(prev => ({ ...prev, email: '' }));

    if (val.includes('@')) {
      const parts = val.split('@');
      const prefix = parts[0];
      const partialDomain = parts[1]; 
      
      const matched = POPULAR_DOMAINS.filter(domain => domain.startsWith(partialDomain) && domain !== partialDomain);
      
      if (matched.length > 0) {
        setFilteredDomains(matched.map(d => `${prefix}@${d}`));
        setShowEmailSuggestions(true);
      } else {
        setShowEmailSuggestions(false);
      }
    } else if (val.length >= 3) { 
      setFilteredDomains(POPULAR_DOMAINS.map(d => `${val}@${d}`));
      setShowEmailSuggestions(true);
    } else {
      setShowEmailSuggestions(false);
    }
  };

  const selectEmailSuggestion = (suggestion) => {
    setFormData(prev => ({ ...prev, email: suggestion }));
    setShowEmailSuggestions(false);
    emailInputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emailInputRef.current && !emailInputRef.current.contains(event.target)) {
        setShowEmailSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- Phone Number Logic ---
  const handlePhoneChange = (e) => {
    const val = e.target.value;
    const rawDigits = unformatPhoneNumber(val);
    
    // Safety check in case COUNTRY_FORMATS fails to load
    if (COUNTRY_FORMATS && COUNTRY_FORMATS.length > 0) {
       const countryConfig = COUNTRY_FORMATS.find(c => c.code === formData.phoneCode);
       if (countryConfig && rawDigits.length > countryConfig.maxLength) return;
    }
    
    setFormData(prev => ({ ...prev, phoneNumber: rawDigits }));
    if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
  };

  const handlePhoneCodeChange = (e) => {
    setFormData(prev => ({ ...prev, phoneCode: e.target.value, phoneNumber: '' }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Required";
    
    if (!formData.email.trim() && !formData.phoneNumber.trim()) { 
      newErrors.email = "Email or Phone Required"; 
      newErrors.phone = "Phone or Email Required";
    } else if (formData.email.trim() && !/\S+@\S+\.\S+/.test(formData.email)) { 
      newErrors.email = "Invalid Format"; 
    }
    
    if (!formData.service) newErrors.service = "Please select";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Firebase Submit Logic (Saves to Specific Shop's Lead DB) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      try {
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phoneCode: formData.phoneNumber ? formData.phoneCode : '',
          phoneNumber: formData.phoneNumber.trim(),
          service: formData.service,
          message: formData.message.trim(),
          status: 'pending',
          source: 'Website Contact Form',
          createdAt: serverTimestamp()
        };

        // Saving to the 'leads' sub-collection of the specific shop
        await addDoc(collection(db, 'shops', shopId, 'leads'), payload);
        
        setModalConfig({
          isOpen: true,
          type: 'success',
          message: 'Your booking request has been received. We will contact you shortly.'
        });
        
        setFormData(prev => ({ fullName: '', email: '', phoneNumber: '', service: '', message: '', phoneCode: prev.phoneCode }));
        
        setTimeout(() => setModalConfig(prev => ({ ...prev, isOpen: false })), 4000);
      } catch (error) {
        console.error("Error submitting lead:", error);
        setModalConfig({
          isOpen: true,
          type: 'error',
          message: 'Could not send request. Please ensure you are connected to the internet and try again.'
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const getMapSrc = (link) => {
    if (!link) return "";
    if (link.includes('<iframe')) {
       const match = link.match(/src="([^"]+)"/);
       return match ? match[1] : link;
    }
    return link;
  };

  const featuredPhone = settings.phones?.find(p => p.isFeatured) || settings.phones?.[0];
  const featuredEmail = settings.emails?.find(e => e.isFeatured) || settings.emails?.[0];

  return (
    <section id="contact" className="pt-16 md:pt-20 pb-16 md:pb-24 bg-[#E2E4E5] text-[#1A1917] overflow-hidden relative">
      
      {/* Unified Success/Error Dialog Modal (অপরিবর্তিত) */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white p-8 md:p-12 border-[8px] border-[#1A1917] shadow-2xl max-w-sm w-full text-center flex flex-col items-center animate-in zoom-in-95 duration-300 relative">
             <button
               onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
               className="absolute top-4 right-4 text-[#1A1917]/40 hover:text-[#1A1917] hover:rotate-90 transition-all duration-300 outline-none"
             >
               <X size={20} />
             </button>

             {modalConfig.type === 'success' ? (
               <div className="w-20 h-20 bg-[#9C8465]/10 text-[#9C8465] rounded-full flex items-center justify-center mb-6 shadow-inner">
                 <CheckCircle2 size={40} />
               </div>
             ) : (
               <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                 <AlertCircle size={40} />
               </div>
             )}

             <h3 className="text-2xl font-black uppercase tracking-tighter text-[#1A1917] mb-3">
               {modalConfig.type === 'success' ? 'Request Sent!' : 'Action Failed'}
             </h3>
             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-8 leading-relaxed">
               {modalConfig.message}
             </p>
             <button 
               onClick={() => setModalConfig({ ...modalConfig, isOpen: false })} 
               className="w-full bg-[#1A1917] text-white py-4 font-black uppercase tracking-[0.2em] text-[10px] hover:bg-[#9C8465] transition-colors active:scale-95 rounded-sm"
             >
               {modalConfig.type === 'success' ? 'Close Window' : 'Understood'}
             </button>
          </div>
        </div>
      )}

      {/* CSS Styles (অপরিবর্তিত) */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media (max-width: 1279px) { 
            .mobile-wobble-active { animation: mobile-wobble 0.8s ease-in-out; } 
          }
          @keyframes mobile-wobble { 
            0%, 100% { transform: translateX(0) rotate(0deg); } 
            15% { transform: translateX(-6px) rotate(-1.5deg); } 
            30% { transform: translateX(5px) rotate(1deg); } 
            45% { transform: translateX(-4px) rotate(-0.5deg); } 
            60% { transform: translateX(2px) rotate(0deg); } 
          }
        `
      }} />

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 md:gap-16 xl:gap-24 items-start mb-24 xl:mb-32">
          
          {/* লেফট সাইড (টাইটেল এবং কন্টাক্ট ডিটেইলস) */}
          <div className="xl:col-span-5">
            <ScrollReveal delay={0}>
              <div className="mb-8 xl:mb-10">
                <h2 className="text-5xl md:text-7xl xl:text-8xl font-black uppercase tracking-tighter leading-[0.85] mb-6 xl:mb-8">
                  Book Your <br />
                  <span className="font-serif italic font-light text-[#73634B] capitalize tracking-normal">Session.</span>
                </h2>
                <p className="text-[#1A1917]/60 font-medium text-base md:text-lg leading-relaxed max-w-sm italic">
                  Experience the pinnacle of male grooming. Secure your preferred artisan and time slot today.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={150}>
              <div className="space-y-8 border-t border-[#1A1917]/10 pt-8 xl:pt-10">
                {featuredPhone && (
                  <div className="flex items-start gap-6 group">
                    <a href={`tel:${getCallableNumber(featuredPhone.number, featuredPhone.code)}`}
                    className="w-12 h-12 flex items-center justify-center border border-[#1A1917]/10 rounded-full group-hover:bg-[#1A1917] group-hover:text-white transition-all shrink-0">
                      <Phone size={20} />
                    </a>
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9C8465] mb-2">Call Us</h4>
                      <a href={`tel:${getCallableNumber(featuredPhone.number, featuredPhone.code)}`} className="text-xl md:text-2xl font-black tracking-tighter hover:text-[#9C8465] transition-colors inline-block">
                        {formatPhoneNumber(featuredPhone.number, featuredPhone.code)}
                      </a>
                    </div>
                  </div>
                )}

                {featuredEmail && (
                  <div className="flex items-start gap-6 group">
                    <a href={`mailto:${featuredEmail.address}`}
                    className="w-12 h-12 flex items-center justify-center border border-[#1A1917]/10 rounded-full group-hover:bg-[#1A1917] group-hover:text-white transition-all shrink-0">
                      <Mail size={20} />
                    </a>
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9C8465] mb-2">Email Us</h4>
                      <a href={`mailto:${featuredEmail.address}`} className="text-base md:text-lg font-bold uppercase tracking-tight break-all hover:text-[#9C8465] transition-colors inline-block">
                        {featuredEmail.address}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>

          {/* রাইট সাইড (কন্টাক্ট ফর্ম এবং ওবল অ্যানিমেশন) */}
          <div className="xl:col-span-7 relative" ref={formRef}>
            <ScrollReveal delay={300}>
              <div className="absolute -inset-2 md:-inset-4 bg-[#1A1917] translate-x-2 translate-y-2 md:translate-x-4 md:translate-y-4 opacity-5 rounded-sm pointer-events-none"></div>
              
              {/* ফর্ম কন্টেইনার (লজিক একদম সেইম রাখা হয়েছে) */}
              <div className={`relative bg-white p-6 md:p-10 xl:p-16 shadow-[30px_30px_60px_-15px_rgba(0,0,0,0.1)] xl:shadow-[60px_60px_100px_-20px_rgba(0,0,0,0.1)] transition-all duration-500 rounded-sm group/form ${isWobbling ? 'mobile-wobble-active -translate-y-2 shadow-[40px_50px_90px_-15px_rgba(156,132,101,0.15)]' : 'translate-y-0'} xl:hover:shadow-[40px_50px_90px_-15px_rgba(156,132,101,0.15)] xl:hover:-translate-y-2`}>
                <form onSubmit={handleSubmit} className="space-y-8 xl:space-y-10">
                  
                  <div className="relative flex flex-col gap-3 group">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">
                      Full Name
                    </label>
                    <input 
                      name="fullName" value={formData.fullName} onChange={handleChange} 
                      type="text" placeholder="e.g. Arthur Morgan" 
                      className="bg-transparent border-b-2 border-[#1A1917]/10 py-2 md:py-3 text-sm font-bold uppercase tracking-wider outline-none focus:border-[#1A1917] transition-all placeholder:text-[#1A1917]/10" 
                    />
                    {errors.fullName && <span className="absolute -bottom-6 left-0 text-[9px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.fullName}</span>}
                  </div>

                  <div className="flex flex-col gap-4 border border-[#1A1917]/5 p-4 rounded-sm bg-[#F4F4F4]/50">
                    <p className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9C8465]"></span> 
                      Must provide at least one contact method (Email or Phone)
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 mt-2">
                      
                      <div className="relative flex flex-col gap-2 group" ref={emailInputRef}>
                        <div className="flex justify-between items-end">
                           <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">
                             Email Address
                           </label>
                        </div>
                        
                        <input 
                          name="email" value={formData.email} onChange={handleEmailChange} 
                          onFocus={() => { if(formData.email.includes('@') || formData.email.length >= 3) setShowEmailSuggestions(true) }}
                          type="text" autoComplete="off" placeholder="your@email.com" 
                          className="bg-transparent border-b-2 border-[#1A1917]/10 py-2 text-sm font-bold tracking-wider outline-none focus:border-[#1A1917] transition-all placeholder:text-[#1A1917]/10 h-[40px]" 
                        />
                        
                        {showEmailSuggestions && filteredDomains.length > 0 && (
                          <div className="absolute top-full left-0 w-full mt-2 bg-white border-2 border-[#1A1917] shadow-xl z-50 rounded-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                            {filteredDomains.map((suggestion, idx) => (
                              <button
                                key={idx} type="button" onClick={() => selectEmailSuggestion(suggestion)}
                                className="w-full text-left px-4 py-3 text-xs font-bold text-[#1A1917] hover:bg-[#9C8465] hover:text-white transition-colors border-b border-gray-100 last:border-0 lowercase"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                        {errors.email && <span className="absolute -bottom-5 left-0 text-[9px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.email}</span>}
                      </div>
                      
                      <div className="relative flex flex-col gap-2 group">
                        <div className="flex justify-between items-end">
                           <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">
                             Mobile Number
                           </label>
                        </div>
                        
                        <div className="flex items-center gap-2 border-b-2 border-[#1A1917]/10 focus-within:border-[#1A1917] transition-all h-[40px]">
                           
                           <div className="relative w-[70px] shrink-0 flex items-center justify-between h-full">
                              <select 
                                 value={formData.phoneCode} onChange={handlePhoneCodeChange} 
                                 className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                 title="Select Country Code"
                              >
                                {COUNTRY_FORMATS && COUNTRY_FORMATS.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                              </select>
                              <span className="text-sm font-bold pointer-events-none mt-1">{formData.phoneCode}</span>
                              <ChevronDown size={12} className="text-gray-400 pointer-events-none mt-1" />
                           </div>
                           
                           <input 
                             name="phoneNumber" value={formatInputNumber(formData.phoneNumber, formData.phoneCode)} onChange={handlePhoneChange} 
                             type="tel" placeholder={COUNTRY_FORMATS?.find(c => c.code === formData.phoneCode)?.pattern.replace(/X/g, '0') || "123 456 7890"} 
                             className="bg-transparent w-full py-2 text-sm font-bold tracking-wider outline-none placeholder:text-[#1A1917]/10 h-full" 
                           />
                        </div>
                        {errors.phone && <span className="absolute -bottom-5 left-0 text-[9px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.phone}</span>}
                      </div>

                    </div>
                  </div>

                  <div className="relative flex flex-col gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">
                      Selected Service
                    </label>
                    <select 
                      name="service" value={formData.service} onChange={handleChange} 
                      className="bg-transparent border-b-2 border-[#1A1917]/10 py-2 md:py-3 text-sm font-bold uppercase tracking-wider outline-none focus:border-[#1A1917] transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Choose Service</option>
                      <option value="general_query">General Query</option>
                      <option value="haircut">Hair Styling</option>
                      <option value="beard">Beard & Shave</option>
                      <option value="facial">Face & Skin</option>
                      <option value="massage">Body & Spa</option>
                      <option value="coloring">Packages</option>
                    </select>
                    {errors.service && <span className="absolute -bottom-6 left-0 text-[9px] text-red-500 font-bold uppercase flex items-center gap-1"><AlertCircle size={10} /> {errors.service}</span>}
                  </div>

                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">
                      Special Instructions
                    </label>
                    <textarea 
                      name="message" value={formData.message} onChange={handleChange} 
                      rows="3" placeholder="Tell us your preferences..." 
                      className="bg-transparent border-b-2 border-[#1A1917]/10 py-2 md:py-3 text-sm font-bold uppercase tracking-wider outline-none focus:border-[#1A1917] transition-all resize-none placeholder:text-[#1A1917]/10"
                    ></textarea>
                  </div>

                  <button 
                    type="submit" disabled={isSubmitting}
                    className="group relative w-full overflow-hidden bg-[#1A1917] text-white py-5 md:py-6 font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-xs transition-all hover:bg-[#9C8465] active:bg-[#9C8465] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed rounded-sm cursor-pointer"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-3 md:gap-4">
                      {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : <>Confirm Appointment <ArrowRight size={16} className="group-hover:translate-x-2 group-active:translate-x-2 transition-transform" /></>}
                    </span>
                  </button>
                </form>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Location & Time Table */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-16 xl:gap-24 items-center border-t border-[#1A1917]/10 pt-16 xl:pt-24">
          
          <div className="space-y-10 md:space-y-12">
            <ScrollReveal delay={100}>
              <div>
                <div className="flex items-center gap-3 mb-4 md:mb-6">
                  <Clock size={16} className="text-[#9C8465]" />
                  <span className="uppercase tracking-[0.4em] text-[10px] font-bold text-[#9C8465]">Availability</span>
                </div>
                <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-4">
                  Operating <span className="font-serif italic font-light text-[#73634B] capitalize">Hours.</span>
                </h3>
                <p className="text-[#1A1917]/60 font-medium italic">
                  Walk-ins are welcome, but appointments are highly recommended to secure your preferred time.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <ul className="space-y-5 md:space-y-6 text-sm md:text-base font-bold uppercase tracking-widest text-[#1A1917]">
                {settings.operatingHours && settings.operatingHours.length > 0 ? (
                  settings.operatingHours.map((schedule, index) => (
                    <li key={index} className={`flex justify-between items-end group ${schedule.isClosed ? 'opacity-40' : ''}`}>
                      <span>{schedule.type === 'range' ? `${schedule.startDay} — ${schedule.endDay}` : schedule.singleDay}</span>
                      <div className={`flex-grow border-b-2 border-dotted border-[#1A1917]/20 mx-3 md:mx-4 mb-1.5 transition-colors ${!schedule.isClosed && 'group-hover:border-[#9C8465]'}`}></div>
                      <span className={schedule.isClosed ? '' : 'text-[#9C8465]'}>
                        {schedule.isClosed ? 'Closed' : `${schedule.openHour}:${schedule.openMin} ${schedule.openAmPm} - ${schedule.closeHour}:${schedule.closeMin} ${schedule.closeAmPm}`}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="text-[#1A1917]/40 italic normal-case">No schedule set.</li>
                )}
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={300}>
              <div className="p-5 md:p-6 bg-white border-l-4 border-[#9C8465] shadow-sm">
                <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest leading-relaxed">
                  <span className="text-[#9C8465]">Need a special time?</span><br/>
                  Contact us directly for VIP after-hours grooming sessions.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={400} className="w-full h-full">
            <div id="contact-map-section" className="relative h-[350px] md:h-[400px] xl:h-[500px] w-full bg-gray-200 overflow-hidden shadow-[15px_15px_0px_rgba(26,25,23,0.05)] md:shadow-[20px_20px_0px_rgba(26,25,23,0.05)] rounded-sm group">
              <div className="absolute inset-0 border-[8px] md:border-[12px] xl:border-[16px] border-[#1A1917] pointer-events-none z-20"></div>
              
              {settings.mapLink ? (
                <iframe 
                  title="Barbershop Location"
                  src={getMapSrc(settings.mapLink)} 
                  className="w-full h-full border-0 grayscale contrast-[1.1] brightness-[0.9] group-hover:grayscale-0 transition-all duration-1000 ease-in-out"
                  allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#1A1917]/30 font-bold uppercase tracking-widest text-xs">
                  Map not available
                </div>
              )}

              <div className="absolute bottom-6 left-6 right-6 md:bottom-8 md:left-8 md:right-8 xl:left-12 xl:right-auto bg-[#1A1917] text-white px-5 md:px-6 py-3 md:py-4 rounded-sm shadow-2xl z-30 pointer-events-none">
                 <div className="flex items-center gap-2 mb-1">
                   <MapPin size={12} className="text-[#9C8465]" />
                   <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-[#9C8465]">Location</p>
                 </div>
                 <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest leading-relaxed">
                    {settings.address.includes(',') ? <>{settings.address.split(',')[0]},<br/>{settings.address.split(',').slice(1).join(',')}</> : settings.address}
                 </p>
              </div>
            </div>
          </ScrollReveal>

        </div>

      </div>
    </section>
  );
}