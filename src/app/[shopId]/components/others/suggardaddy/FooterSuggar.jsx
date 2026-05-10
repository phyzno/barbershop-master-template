"use client";
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Phone, Scissors, Send, Mail, Loader2, AlertCircle, X, CheckCircle2 } from 'lucide-react';
import { WidgetMap } from '@/lib/componentRegistry';

// ScrollReveal Import
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

// Import initialized db from central firebase config
import { doc, onSnapshot, collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Phone Formatter Import (Ensure this path is correct)
import { formatPhoneNumber, getCallableNumber } from '@/lib/phoneFormatter';

// Custom Icon Renderer
const SVGRenderer = ({ svgString }) => {
  if (!svgString) return null;
  if (svgString.startsWith('http')) {
    return <img src={svgString} alt="Custom Social Icon" className="w-5 h-5 object-contain transition-transform duration-300" />;
  }
  return <div className="w-5 h-5 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:fill-current [&>svg *]:fill-current transition-all duration-300" dangerouslySetInnerHTML={{ __html: svgString }} />;
};

export default function Footer({ shopId, pageSlug = 'home' }) {
  const POPULAR_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  
  const [bookAction, setBookAction] = useState({ text: 'Book Now', url: '#booknow', targetMode: '_self' });
  const [footerLinks, setFooterLinks] = useState([
    { name: "Services", href: "#services", targetMode: '_self' },
    { name: "Gallery", href: "#gallery", targetMode: '_self' },
    { name: "Pricing", href: "#pricing", targetMode: '_self' }
  ]);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredDomains, setFilteredDomains] = useState([]); 

  const newsletterRef = useRef(null); 

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: 'success',
    message: ''
  });

  // Default Fallback Settings
  const [settings, setSettings] = useState({
    address: 'Studio 24, Dhanmondi, Dhaka, Bangladesh',
    phones: [{ code: '+1', number: '1234567890', isFeatured: true }],
    emails: [{ address: 'hello@barbershop.com', isFeatured: true }],
    operatingHours: [],
    instagram: '#',
    otherSocials: [],
    establishedYear: '2010',
    shopName: "Barber Shop",
    logoComponent: "Logo", 
    logoImage: ""
  });

  // Fetch settings dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const shopRef = doc(db, 'shops', shopId);
    const unsubscribe = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        let fetchedPhones = data.contact?.phones || [];
        let fetchedEmails = data.contact?.emails || [];

        if (fetchedPhones.length === 0 && data.contact?.phone) {
           fetchedPhones = [{ code: '+1', number: data.contact.phone, isFeatured: true }];
        }
        if (fetchedEmails.length === 0 && data.contact?.email) {
           fetchedEmails = [{ address: data.contact.email, isFeatured: true }];
        }

        setSettings(prev => ({
          ...prev,
          address: data.contact?.address || prev.address,
          phones: fetchedPhones.length > 0 ? fetchedPhones : prev.phones,
          emails: fetchedEmails.length > 0 ? fetchedEmails : prev.emails,
          operatingHours: data.operatingHours || [],
          instagram: data.socials?.instagram || '#',
          otherSocials: data.socials?.otherSocials || [],
          establishedYear: data.shopInfo?.establishedYear || '2010',
          shopName: data.shopInfo?.name || "Barber Shop",
          logoComponent: data.theme?.logoComponent || "Logo",
          logoImage: data.theme?.logoImage || ""
        }));
      }
    });

    return () => unsubscribe();
  }, [shopId]);

  const getSocialIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'facebook': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>;
      case 'twitter': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>;
      case 'youtube': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>;
      case 'linkedin': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>;
      case 'tiktok': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path></svg>;
      case 'pinterest': return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="12" x2="12" y2="22"></line><path d="M12 12c2.5-2.5 5.5-1.5 5.5 2 0 2.5-1.5 4.5-4 4.5-2.5 0-2.5-1.5-2.5-1.5"></path><circle cx="12" cy="12" r="10"></circle></svg>;
      default: return <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"></path></svg>;
    }
  };

  const handleAddressClick = (e) => {
    e.preventDefault();
    const mapSection = document.getElementById('contact-map-section');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // --- Smart Email Suggestion Logic (Footer) ---
  const handleEmailChange = (e) => {
    const val = e.target.value.toLowerCase(); 
    setNewsletterEmail(val);
    if (emailError) setEmailError('');

    if (val.includes('@')) {
      const parts = val.split('@');
      const prefix = parts[0];
      const partialDomain = parts[1];

      const matched = POPULAR_DOMAINS.filter(domain => domain.startsWith(partialDomain) && domain !== partialDomain);

      if (matched.length > 0) {
        setFilteredDomains(matched.map(d => `${prefix}@${d}`));
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    } else if (val.length >= 3) {
      setFilteredDomains(POPULAR_DOMAINS.map(d => `${val}@${d}`));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (fullEmail) => {
    setNewsletterEmail(fullEmail);
    setShowSuggestions(false);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !/\S+@\S+\.\S+/.test(newsletterEmail)) {
      setEmailError('INVALID FORMAT');
      return;
    }
    setEmailError('');
    setIsSubscribing(true);
    setShowSuggestions(false);
    
    try {
      const emailToSave = newsletterEmail.trim().toLowerCase(); 
      const subsRef = collection(db, 'shops', shopId, 'subscribers');
      const q = query(subsRef, where("email", "==", emailToSave));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const existingDocId = querySnapshot.docs[0].id;
        await updateDoc(doc(db, 'shops', shopId, 'subscribers', existingDocId), {
          subscribedAt: serverTimestamp()
        });
      } else {
        await addDoc(subsRef, {
          email: emailToSave,
          subscribedAt: serverTimestamp()
        });
      }

      setModalConfig({
        isOpen: true,
        type: 'success',
        message: "Thank you for subscribing to our Gentlemen's Club! You'll receive our latest updates soon."
      });
      setNewsletterEmail('');
    } catch (err) {
      console.error("Subscription Error:", err);
      setModalConfig({
        isOpen: true,
        type: 'error',
        message: "Something went wrong while processing your request. Please try again later."
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (newsletterRef.current && !newsletterRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // --- Dynamic Action Fetch Logic (Theme/Frontend - Page Scoped) ---
  useEffect(() => {
    if (!shopId) return;

    const themeRef = doc(db, 'shops', shopId, 'theme', 'frontend');
    const unsubscribeTheme = onSnapshot(themeRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // ১. স্লাগ অনুযায়ী বর্তমান পেজের ডেটা এবং সেকশনগুলো নেওয়া
        const pages = data.pages || {};
        const currentPageData = pages[pageSlug] || {};
        const sections = currentPageData.sections || [];
        
        // ২. পেজ-স্কোপড অ্যাকশনস ডেটা নেওয়া
        const actions = data.actions || {};
        const currentPageActions = actions[pageSlug] || {};
        
        // ৩. এই পেজের Footer সেকশনটি খুঁজে বের করা
        const footerSection = sections.find(sec => sec.code && sec.code.includes('WIDGET: Footer'));
        
        if (footerSection) {
          const footerActions = currentPageActions[footerSection.id] || {};
          
          // ৪. Footer-এর ৩টি কুয়িক লিংক ডায়নামিক করা (স্কিমা অনুযায়ী)
          const defaultLinks = [
            { id: "ServicesBtn", defaultName: "Services", defaultHref: `/${shopId}/#services` },
            { id: "GalleryBtn", defaultName: "Gallery", defaultHref: `/${shopId}/#gallery` },
            { id: "PricingBtn", defaultName: "Pricing", defaultHref: `/${shopId}/#pricing` },
          ];

          const generatedLinks = defaultLinks.map(link => {
            const btnData = footerActions[link.id];
            return {
              name: btnData?.text || link.defaultName,
              href: btnData?.url || link.defaultHref,
              targetMode: btnData?.targetMode || '_self'
            };
          });
          
          setFooterLinks(generatedLinks);

          // ৫. বুকিং বাটন ডায়নামিক করা
          if (footerActions.bookBtn) {
            setBookAction({
              text: footerActions.bookBtn.text || 'Book Now',
              url: footerActions.bookBtn.url || '#booknow',
              targetMode: footerActions.bookBtn.targetMode || '_self'
            });
          } else {
            setBookAction({ text: 'Book Now', url: '#booknow', targetMode: '_self' });
          }
        }
      }
    });

    return () => unsubscribeTheme();
  }, [shopId, pageSlug]);

  const ActiveLogo = WidgetMap[settings.logoComponent] || WidgetMap['Logo'];

  // স্মার্ট রাউটিং লজিক: রিলোড প্রিভেনশন এবং স্মুথ স্ক্রলিং
  const getNavHref = (href) => {
    if (!href) return '#';
    
    // চেক করা হচ্ছে এটি হোম পেজের সেকশন লিঙ্ক কি না
    const hasHash = href.includes('#');
    const hashIndex = href.indexOf('#');
    const hash = hasHash ? href.substring(hashIndex) : '';
    const isHomeSectionLink = href.startsWith('#') || href.includes(`/${shopId}/#`) || href === `/${shopId}`;

    if (pageSlug === 'home') {
      // হোম পেজে থাকলে পুরো URL থেকে শুধু `#hash` অংশটুকু রিটার্ন করবে, যেন রিলোড না হয়
      if (hasHash && isHomeSectionLink) {
        return hash || '#';
      }
      return href; 
    } else {
      // অন্য পেজে থাকলে ফুল পাথ রিটার্ন করবে, যেন হোম পেজে ব্যাক করে
      if (href.startsWith('#')) {
        return `/${shopId}${href === '#' ? '' : href}`;
      }
      return href;
    }
  };

  // লোগো ক্লিক হ্যান্ডলার
  const handleLogoClick = (e) => {
    e.preventDefault(); 
    if (pageSlug === 'home') {
      // হোম পেজে থাকলে স্মুথলি একদম উপরে চলে যাবে
      window.scrollTo({ top: 0, behavior: 'smooth' }); 
    } else {
      // অন্য পেজে থাকলে সরাসরি হোম পেজে রিডাইরেক্ট করবে
      window.location.href = `/${shopId}`; 
    }
  };

  return (
    <>
      <footer className="bg-[#1A1917] text-white pt-16 lg:pt-24 pb-12 overflow-hidden border-t-[16px] md:border-t-[24px] border-[#9C8465]/20 relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12">

          {/* Top Section */}
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start justify-between mb-16 lg:mb-24">
            
            <ScrollReveal delay={0} className="max-w-xl w-full">
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none mb-8">
                Join The <span className="font-serif italic font-light text-[#9C8465] capitalize">Gentlemen's Club.</span>
              </h2>

              <form ref={newsletterRef} noValidate onSubmit={handleSubscribe} className="relative group max-w-md">
                <div className={`flex items-stretch border-[3px] md:border-[4px] transition-colors p-1 relative z-20 w-full ${emailError ? 'border-red-500' : 'border-white/20 focus-within:border-[#9C8465]'}`}>
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={handleEmailChange}
                    onFocus={() => {
                      if (newsletterEmail.includes('@') || newsletterEmail.length >= 3) setShowSuggestions(true);
                    }}
                    placeholder="Your Email Address"
                    className="bg-transparent text-white border-none outline-none w-full min-w-0 px-3 md:px-4 py-2.5 md:py-3 text-xs md:text-sm font-bold tracking-widest placeholder:text-white/50 placeholder:uppercase"
                  />
                  <button type="submit" disabled={isSubscribing} className="bg-white text-black px-4 md:px-6 py-2.5 md:py-3 hover:bg-[#9C8465] hover:text-white active:scale-95 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center shrink-0 min-w-[50px] md:min-w-[64px] cursor-pointer">
                    {isSubscribing ? <Loader2 size={16} className="animate-spin md:w-[18px] md:h-[18px]" /> : <Send size={16} className="md:w-[18px] md:h-[18px]" />}
                  </button>
                </div>

                {/* Smart Email Suggestions Dropdown */}
                {showSuggestions && filteredDomains.length > 0 && (
                  <div className="absolute left-0 top-[105%] w-full bg-white text-black border-2 border-[#1A1917] shadow-2xl z-[99] flex flex-col rounded-sm animate-in fade-in slide-in-from-top-2">
                    {filteredDomains.map(suggestedEmail => (
                      <button
                        key={suggestedEmail}
                        type="button"
                        className="text-left px-5 py-3 hover:bg-gray-100 hover:text-[#9C8465] text-sm font-bold border-b border-gray-100 last:border-0 transition-colors duration-200"
                        onClick={() => handleSuggestionClick(suggestedEmail)}
                      >
                        {suggestedEmail}
                      </button>
                    ))}
                  </div>
                )}

                {/* Inline Error Message */}
                {emailError && (
                  <div className="absolute -bottom-6 left-1 text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle size={12} /> {emailError}
                  </div>
                )}
              </form>
            </ScrollReveal>

            <ScrollReveal delay={150} className="flex flex-col items-end text-right w-full lg:w-auto mt-4 lg:mt-0">
              <div 
                onClick={handleLogoClick} 
                className="inline-block cursor-pointer" 
                role="button"
                aria-label="Go to Home"
              >
                <ActiveLogo
                  shopName={settings.shopName}
                  logoImage={settings.logoComponent === 'LogoText' ? null : settings.logoImage}
                  iconBgClass="bg-[#9C8465]"
                  iconColorClass="text-white"
                  titleColorClass="text-white"
                  spanColorClass="text-[#9C8465] opacity-100"
                  iconSize={24} 
                  textSizeClass="text-2xl md:text-3xl lg:text-4xl" 
                  className="mb-4"
                />
              </div>
              <p className="text-white/40 text-xs font-bold uppercase tracking-[0.3em] max-w-[200px] leading-relaxed">
                Elevating standards since {settings.establishedYear}.
              </p>
            </ScrollReveal>
          </div>

          {/* Middle Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-12 lg:gap-y-16 gap-x-8 lg:gap-x-20 mb-16 lg:mb-24 border-t border-white/5 pt-12 lg:pt-16">

            <ScrollReveal delay={0} className="flex flex-col">
              <h4 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-8">Navigation</h4>
              <ul className="space-y-4">
                {footerLinks.map((link) => (
                  <li key={link.name}>
                    <a 
                      href={getNavHref(link.href)} 
                      target={link.targetMode === '_blank' ? '_blank' : '_self'}
                      className="group relative text-sm font-bold uppercase tracking-widest text-white/50 hover:text-white active:text-[#9C8465] active:scale-95 hover:translate-x-2 transition-all duration-300 inline-block pb-1 origin-left"
                    >
                      {link.name}
                      <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-[#9C8465] -rotate-6 transform origin-center transition-all duration-300 group-hover:w-full group-active:w-full group-active:rotate-0"></span>
                    </a>
                  </li>
                ))}
                <li>
                  {/* Footer Booking Button modified to trigger the global modal */}
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent('openLocationModal', { detail: { type: 'book' } }));
                    }}
                    className="group relative text-sm font-black uppercase tracking-widest text-[#9C8465] hover:text-white active:scale-95 hover:translate-x-2 transition-all duration-300 inline-block pb-1 origin-left text-left"
                  >
                    {bookAction.text}
                    <span className="absolute left-0 bottom-0 w-0 h-[1.5px] bg-[#9C8465] -rotate-6 transform origin-center transition-all duration-300 group-hover:w-full group-active:w-full group-active:rotate-0"></span>
                  </button>
                </li>
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={100} className="flex flex-col">
              <h4 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-8">Availability</h4>
              <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-white/50">
                {settings.operatingHours && settings.operatingHours.length > 0 ? (
                  settings.operatingHours.map((schedule, index) => (
                    <li key={index} className={`flex justify-between border-b border-white/5 pb-2 cursor-default ${schedule.isClosed ? 'text-[#9C8465]' : 'hover:text-white transition-colors'}`}>
                      <span>{schedule.type === 'range' ? `${schedule.startDay} — ${schedule.endDay}` : schedule.singleDay}</span>
                      <span className={schedule.isClosed ? '' : 'text-white'}>
                        {schedule.isClosed ? 'Closed' : `${schedule.openHour}:${schedule.openMin} ${schedule.openAmPm} - ${schedule.closeHour}:${schedule.closeMin} ${schedule.closeAmPm}`}
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="text-white/30 italic normal-case">No schedule set.</li>
                )}
              </ul>
            </ScrollReveal>

            {/* Contact Details */}
            <ScrollReveal delay={200} className="flex flex-col">
              <h4 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-8">Contact</h4>
              <div className="space-y-6">

                <div onClick={handleAddressClick} className="flex gap-4 items-start group cursor-pointer active:scale-95 transition-transform origin-left">
                  <MapPin size={16} className="text-[#9C8465] shrink-0 group-hover:-translate-y-1 transition-transform duration-300 mt-1" />
                  <p className="text-xs font-bold uppercase tracking-widest leading-relaxed text-white/70 group-hover:text-white transition-colors duration-300">
                    {settings.address.includes(',') ? (
                      <>{settings.address.split(',')[0]},<br />{settings.address.split(',').slice(1).join(',')}</>
                    ) : settings.address}
                  </p>
                </div>

                {settings.phones && settings.phones.length > 0 && (
                  <div className="flex gap-4 items-start">
                    <Phone size={16} className="text-[#9C8465] shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-2">
                      {settings.phones.map((phoneObj, idx) => (
                        <a
                          key={idx} href={`tel:${getCallableNumber(phoneObj.number, phoneObj.code)}`}
                          className="text-xs font-bold uppercase tracking-widest text-white/70 hover:text-white hover:translate-x-1 active:scale-95 transition-all origin-left inline-block"
                        >
                          {formatPhoneNumber(phoneObj.number, phoneObj.code)}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {settings.emails && settings.emails.length > 0 && (
                  <div className="flex gap-4 items-start">
                    <Mail size={16} className="text-[#9C8465] shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-2">
                      {settings.emails.map((emailObj, idx) => (
                        <a
                          key={idx} href={`mailto:${emailObj.address}`}
                          className="text-xs font-bold uppercase tracking-widest text-white/70 hover:text-white hover:translate-x-1 active:scale-95 transition-all origin-left inline-block break-all"
                        >
                          {emailObj.address}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </ScrollReveal>

            {/* Socials */}
            <ScrollReveal delay={300} className="flex flex-col">
              <h4 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-8">Follow Us</h4>
              <div className="flex flex-wrap gap-4">

                {settings.instagram && settings.instagram !== "#" && (
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 flex items-center justify-center border border-white/10 hover:border-[#9C8465] hover:text-[#9C8465] active:border-[#9C8465] active:text-[#9C8465] active:scale-90 transition-all duration-300 rounded-sm group">
                    <span className="group-hover:scale-110 group-active:scale-100 transition-transform duration-300">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
                    </span>
                  </a>
                )}

                {settings.otherSocials && settings.otherSocials.map((social, idx) => (
                  social.url && (
                    <a key={idx} href={social.url} target="_blank" rel="noopener noreferrer" className="w-12 h-12 flex items-center justify-center border border-white/10 hover:border-[#9C8465] active:border-[#9C8465] active:scale-90 transition-all duration-300 rounded-sm group">
                      <span className="group-hover:scale-110 group-active:scale-100 transition-transform duration-300 flex items-center justify-center text-white group-hover:text-[#9C8465]">
                        {social.platform === 'custom' && social.iconUrl ? (
                          <SVGRenderer svgString={social.iconUrl} />
                        ) : (
                          getSocialIcon(social.platform)
                        )}
                      </span>
                    </a>
                  )
                ))}

              </div>
            </ScrollReveal>

          </div>

          {/* Bottom Credits */}
          <ScrollReveal delay={400} className="relative border-t border-white/5 pt-12 flex flex-col md:flex-row items-center justify-between gap-6 w-full">
            <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/20 text-center md:text-left hover:text-white/40 transition-colors cursor-default z-10">
              © {new Date().getFullYear()} Crafted by Master Barbers from PHYZNO. All Rights Reserved.
            </p>
            <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-white/20 z-10">
              <a href="#" className="hover:text-[#9C8465] active:scale-95 active:text-white transition-all duration-300 inline-block">Privacy</a>
              <a href="#" className="hover:text-[#9C8465] active:scale-95 active:text-white transition-all duration-300 inline-block">Terms</a>
            </div>

            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[12vw] font-black text-white/[0.02] uppercase select-none pointer-events-none whitespace-nowrap z-0">
              ESTD {settings.establishedYear} • ESTD {settings.establishedYear}
            </div>
          </ScrollReveal>

        </div>
      </footer>

      {/* Premium Custom Modal / Popup (Not wrapped in ScrollReveal to keep z-index/fixed position intact) */}
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-[#E2E4E5] p-8 max-w-sm w-full shadow-2xl relative border-t-[6px] border-[#1A1917] animate-in zoom-in-95 duration-300 rounded-sm">

            <button
              onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
              className="absolute top-4 right-4 text-[#1A1917]/40 hover:text-[#1A1917] hover:rotate-90 transition-all duration-300 outline-none"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center mt-4">
              {modalConfig.type === 'success' ? (
                <div className="p-3 bg-[#9C8465]/10 rounded-full mb-5">
                  <CheckCircle2 size={40} className="text-[#9C8465]" />
                </div>
              ) : (
                <div className="p-3 bg-red-500/10 rounded-full mb-5">
                  <AlertCircle size={40} className="text-red-500" />
                </div>
              )}

              <h3 className="text-xl font-black uppercase tracking-widest text-[#1A1917] mb-3">
                {modalConfig.type === 'success' ? 'Subscription Successful' : 'Action Failed'}
              </h3>

              <p className="text-[#1A1917]/70 font-bold text-xs leading-relaxed mb-8">
                {modalConfig.message}
              </p>

              <button
                onClick={() => setModalConfig({ ...modalConfig, isOpen: false })}
                className="bg-[#1A1917] text-white px-8 py-3.5 font-bold uppercase tracking-widest text-[10px] hover:bg-[#9C8465] transition-colors active:scale-95 w-full rounded-sm"
              >
                Understood
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}