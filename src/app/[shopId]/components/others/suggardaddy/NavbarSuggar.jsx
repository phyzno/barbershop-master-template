"use client";
import React, { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase'; // Ensure this path is correct
import { WidgetMap } from '@/lib/componentRegistry';

export default function Navbar({ shopId, pageSlug = 'home' }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [shopName, setShopName] = useState("Barber Shop");
  
  // ডায়নামিক লোগোর জন্য স্টেট
  const [logoComponent, setLogoComponent] = useState('Logo');
  const [logoImage, setLogoImage] = useState('');
  
  const [bookAction, setBookAction] = useState({ text: 'Book Now', url: '#booking', targetMode: '_self' });

  const [navLinks, setNavLinks] = useState([
    { name: "Home", href: "#", targetMode: '_self' },
    { name: "About", href: "#about", targetMode: '_self' },
    { name: "Services", href: "#services", targetMode: '_self' },
    { name: "Team", href: "#team", targetMode: '_self' },
    { name: "Gallery", href: "#gallery", targetMode: '_self' },
    { name: "Pricing", href: "#pricing", targetMode: '_self' },
    { name: 'Reviews', href: '#reviews', targetMode: '_self' },
    { name: "Contact", href: "#contact", targetMode: '_self' },
  ]);

  // Handle scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch dynamic shop data from Firebase
  useEffect(() => {
    if (!shopId) return;

    const shopRef = doc(db, 'shops', shopId);
    const unsubscribe = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.shopInfo && data.shopInfo.name) {
          setShopName(data.shopInfo.name);
        }
        // থিম থেকে লোগো কম্পোনেন্টের নাম নেওয়া
        if (data.theme && data.theme.logoComponent) {
          setLogoComponent(data.theme.logoComponent);
          setLogoImage(data.theme.logoImage || '');
        } else {
          setLogoComponent('Logo'); // Default fallback
        }
      }
    });

    return () => unsubscribe();
  }, [shopId]);

  // --- Dynamic Action Fetch Logic (Theme/Frontend - Page Scoped) ---
  useEffect(() => {
    if (!shopId) return;

    const themeRef = doc(db, 'shops', shopId, 'theme', 'frontend');
    const unsubscribeTheme = onSnapshot(themeRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // ১. স্লাগ অনুযায়ী সঠিক পেজ ডেটা এবং সেকশনগুলো বের করা
        const pages = data.pages || {};
        const currentPageData = pages[pageSlug] || {};
        const sections = currentPageData.sections || [];
        
        // ২. পেজ-স্কোপড অ্যাকশনস ডেটা নেওয়া
        const actions = data.actions || {};
        const currentPageActions = actions[pageSlug] || {};
        
        // ৩. এই পেজের Navbar সেকশনটি খুঁজে বের করা
        const navbarSection = sections.find(sec => sec.code && sec.code.includes('WIDGET: Navbar'));
        
        if (navbarSection) {
          const navbarActions = currentPageActions[navbarSection.id] || {};
          
          // ৪. WidgetSchema অনুযায়ী সব বাটন ডায়নামিক করা
          const defaultLinks = [
            { id: "homeBtn", defaultName: "Home", defaultHref: `/${shopId}/#` },
            { id: "aboutBtn", defaultName: "About", defaultHref: `/${shopId}/#about` },
            { id: "ServicesBtn", defaultName: "Services", defaultHref: `/${shopId}/#services` },
            { id: "TeamBtn", defaultName: "Team", defaultHref: `/${shopId}/#team` },
            { id: "GalleryBtn", defaultName: "Gallery", defaultHref: `/${shopId}/#gallery` },
            { id: "PricingBtn", defaultName: "Pricing", defaultHref: `/${shopId}/#pricing` },
            { id: "ReviewsBtn", defaultName: "Reviews", defaultHref: `/${shopId}/#reviews` },
            { id: "ContactBtn", defaultName: "Contact", defaultHref: `/${shopId}/#contact` },
          ];

          const generatedLinks = defaultLinks.map(link => {
            const btnData = navbarActions[link.id];
            return {
              name: btnData?.text || link.defaultName,
              href: btnData?.url || link.defaultHref,
              targetMode: btnData?.targetMode || '_self'
            };
          });
          
          setNavLinks(generatedLinks);

          // ৫. বুকিং বাটন ডায়নামিক করা
          if (navbarActions.bookBtn) {
            setBookAction({
              text: navbarActions.bookBtn.text || 'Book Now',
              url: navbarActions.bookBtn.url || '#booking',
              targetMode: navbarActions.bookBtn.targetMode || '_self'
            });
          } else {
            setBookAction({ text: 'Book Now', url: '#booking', targetMode: '_self' });
          }
        }
      }
    });

    return () => unsubscribeTheme();
  }, [shopId, pageSlug]);

  // ডায়নামিক লোগো সিলেক্ট করা
  const ActiveLogo = WidgetMap[logoComponent] || WidgetMap['Logo'];

  // পারফরম্যান্স অপটিমাইজড লজিক: হোম পেজ ছাড়া বাকি সব পেজে সবসময় হোয়াইট ব্যাকগ্রাউন্ড থাকবে
  const isSolidNavbar = isScrolled || pageSlug !== 'home';

  // বুকিং মোডাল ট্রিগার ফাংশন
  const handleBookingClick = (e) => {
    e.preventDefault(); 
    window.dispatchEvent(new CustomEvent('openLocationModal', { detail: { type: 'book' } }));
    
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false); 
    }
  };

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
      <nav
        className={`fixed top-0 w-full z-[999] transition-all duration-300 ${isSolidNavbar
            ? "bg-white/95 backdrop-blur-xl border-b border-black/10 py-3 shadow-sm"
            : "bg-transparent border-b border-transparent py-5"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 xl:px-12 flex items-center justify-between relative">

          {/* DYNAMIC LOGO RENDERER WITH LINK */}
          <div 
            onClick={handleLogoClick} 
            className="cursor-pointer shrink-0 inline-block" 
            role="button"
            aria-label="Go to Home"
          >
            <ActiveLogo 
              isScrolled={isSolidNavbar} 
              shopName={shopName} 
              logoImage={logoComponent === 'LogoText' ? null : logoImage} 
            />
          </div>

          {/* Desktop Navigation Menu */}
          <div className="hidden lg:flex flex-1 justify-center items-center px-4">
            <ul className="flex items-center gap-4 xl:gap-8 font-bold text-[11px] xl:text-xs uppercase tracking-wider xl:tracking-[0.15em]">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={getNavHref(link.href)}
                    target={link.targetMode === '_blank' ? '_blank' : '_self'}
                    className={`relative py-2 transition-colors group whitespace-nowrap ${isSolidNavbar ? 'text-[#1A1917]/80 hover:text-[#1A1917]' : 'text-white/80 hover:text-white drop-shadow-md'
                      }`}
                  >
                    {link.name}
                    <span className={`absolute left-0 bottom-0 w-0 h-[2px] transition-all duration-300 group-hover:w-full ${isSolidNavbar ? 'bg-[#1A1917]' : 'bg-white'
                      }`}></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons & Mobile Menu Toggle */}
          <div className="flex items-center gap-4 z-50">
            {/* Desktop Booking Button */}
            <button
              onClick={handleBookingClick}
              className={`hidden md:flex items-center justify-center rounded-none uppercase font-bold tracking-widest px-6 py-2.5 xl:px-8 xl:py-3 transition-all duration-300 border-2 shadow-md text-xs cursor-pointer ${isSolidNavbar
                  ? 'bg-[#1A1917] text-white border-[#1A1917] hover:bg-transparent hover:text-[#1A1917]'
                  : 'bg-transparent text-white border-white hover:bg-white hover:text-black'
                }`}
            >
              {bookAction.text}
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              className={`flex lg:hidden items-center justify-center w-10 h-10 p-2 rounded-md transition-colors active:scale-95 cursor-pointer ${isSolidNavbar ? 'text-[#1A1917] hover:bg-black/5' : 'text-white hover:bg-white/10 drop-shadow-md'
                }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-7 h-7" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <div
          className={`lg:hidden absolute top-[100%] right-4 sm:right-6 mt-2 w-[calc(100vw-2rem)] sm:w-80 bg-white shadow-[0_20px_40px_rgba(0,0,0,0.15)] rounded-2xl border border-black/5 p-6 flex flex-col transform transition-all duration-300 origin-top-right z-[1000] ${isMobileMenuOpen
              ? 'scale-100 opacity-100 visible pointer-events-auto translate-y-0'
              : 'scale-95 opacity-0 invisible pointer-events-none -translate-y-2'
            }`}
        >
          <ul className="flex flex-col gap-5 font-bold text-[13px] uppercase tracking-widest text-[#1A1917]">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={getNavHref(link.href)}
                  target={link.targetMode === '_blank' ? '_blank' : '_self'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="hover:text-[#9C8465] transition-colors block py-2"
                >
                  {link.name}
                </a>
              </li>
            ))}
            <li className="pt-5 mt-2 border-t border-black/5">
              {/* Mobile Booking Button */}
              <button
                onClick={handleBookingClick}
                className="w-full flex items-center justify-center bg-[#1A1917] text-white border-none hover:bg-[#9C8465] active:scale-95 rounded-xl uppercase font-bold tracking-widest shadow-lg transition-all py-3.5 text-xs"
              >
                {bookAction.text}
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
}