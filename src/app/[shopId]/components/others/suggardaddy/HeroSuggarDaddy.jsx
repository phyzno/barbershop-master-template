"use client";
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, ChevronRight, X, Zap, Navigation } from 'lucide-react';

// ScrollReveal Import
import ScrollReveal from '@/app/[shopId]/components/core/ScrollReveal';

// Import initialized db from your central firebase configuration
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const heroImages = [
    "https://scontent.fdac188-1.fna.fbcdn.net/v/t39.30808-6/472669222_624550673858508_673919110072591502_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=13d280&_nc_ohc=TwOA3DWfdKoQ7kNvwF5ZXsl&_nc_oc=AdrA7rfuxmnlbkXMlpPpvDPQHZnKUFsLFZ87GbH8brgcKYTabaW91DwM49q7bDd9HPM&_nc_zt=23&_nc_ht=scontent.fdac188-1.fna&_nc_gid=q_blJbrEH4LoVQhIawsVIQ&_nc_ss=7b289&oh=00_Af6vIyrSYzs80UxtVvVJMMsn0_I1AIXv2yLTOhoIsLyhKA&oe=6A069620",
    "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2000&auto=format&fit=crop",
    "https://res.cloudinary.com/djr5ztmep/image/upload/v1778427765/SHOP6_w8stju.jpg",
    "https://images.unsplash.com/photo-1693591936914-14645081663a?q=80&w=2000&auto=format&fit=crop"
];

// Updated Locations Data with Dual URLs
const locationsData = [
    {
        name: "EXCHEQUER STREET",
        address: "2 Exchequer St, Dublin 2",
        bookingUrl: "https://phorest.com/book/salons/sugardaddy",
        exploreUrl: "/sugar-daddy/exchequer-street" // Internal route slug
    },
    {
        name: "FRASCATI CENTRE BLACKROCK",
        address: "Frascati Shopping Centre, County Dublin",
        bookingUrl: "https://phorest.com/book/salons/sugardaddyblackrock",
        exploreUrl: "/sugar-daddy/blackrock" // Internal route slug
    },
    {
        name: "GLASTHULE",
        address: "2 Glasthule Terrace, Glasthule",
        bookingUrl: "https://www.phorest.com/salon/Sugardaddyglasthule",
        exploreUrl: "/sugar-daddy/glasthule" // Internal route slug
    }
];

const Hero = ({ shopId, pageSlug = 'home' }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [prevSlide, setPrevSlide] = useState(0);
    const [todayHours, setTodayHours] = useState("Loading...");
    const [operatingHours, setOperatingHours] = useState([]);

    // Modal State: null means closed, 'book' means Quick Book, 'explore' means Explore Locations
    const [modalType, setModalType] = useState(null);

    // Dynamic state variables for UI content
    const [heroData, setHeroData] = useState({
        title: "Mastering The Art Of Grooming",
        subtitle: "Experience world-class haircuts, classic hot towel shaves, and premium styling in an atmosphere designed for the modern man.",
        buttonText: "Make Appointment"
    });
    const [contactData, setContactData] = useState({
        address: "Loading address...",
        phone: ""
    });
    const [shopName, setShopName] = useState("The Gentlemen's Club");

    const [heroActions, setHeroActions] = useState({
        primaryBtn: { text: 'Quick Book', url: '#booking', targetMode: '_self' },
        secondaryBtn: { text: 'Explore Locations', url: '#services', targetMode: '_self' }
    });

    // Global Modal Listener for Navbar/Footer triggering
    useEffect(() => {
        const handleOpenModal = (e) => {
            // Defaults to 'book' if no detail type is provided
            const type = e.detail?.type || 'book';
            setModalType(type);
        };
        
        window.addEventListener('openLocationModal', handleOpenModal);
        return () => window.removeEventListener('openLocationModal', handleOpenModal);
    }, []);

    // Fetch dynamic data based on the specific shopId
    useEffect(() => {
        if (!shopId) return;
        const shopRef = doc(db, 'shops', shopId);
        const unsubscribe = onSnapshot(shopRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                if (data.hero) setHeroData(data.hero);
                if (data.contact) setContactData(data.contact);
                if (data.shopInfo && data.shopInfo.name) setShopName(data.shopInfo.name);
                if (data.operatingHours) setOperatingHours(data.operatingHours);
            }
        });
        return () => unsubscribe();
    }, [shopId]);

    // --- Theme/Frontend Logic ---
    useEffect(() => {
        if (!shopId) return;
        const themeRef = doc(db, 'shops', shopId, 'theme', 'frontend');
        const unsubscribeTheme = onSnapshot(themeRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                const pageHero = data.heroData?.[pageSlug];
                if (pageHero) setHeroData(pageHero);

                const pages = data.pages || {};
                const currentPageData = pages[pageSlug] || {};
                const sections = currentPageData.sections || [];
                const actions = data.actions || {};
                const currentPageActions = actions[pageSlug] || {};
                const heroSection = sections.find(sec => sec.code && sec.code.includes('WIDGET: Hero'));

                if (heroSection && currentPageActions[heroSection.id]) {
                    const currentHeroActions = currentPageActions[heroSection.id];
                    setHeroActions({
                        primaryBtn: {
                            text: currentHeroActions.primaryBtn?.text || 'Quick Book',
                            url: currentHeroActions.primaryBtn?.url || '#booking',
                            targetMode: currentHeroActions.primaryBtn?.targetMode || '_self'
                        },
                        secondaryBtn: {
                            text: currentHeroActions.secondaryBtn?.text || 'Explore Locations',
                            url: currentHeroActions.secondaryBtn?.url || '#services',
                            targetMode: currentHeroActions.secondaryBtn?.targetMode || '_self'
                        }
                    });
                }
            }
        });
        return () => unsubscribeTheme();
    }, [shopId, pageSlug]);

    // Operating Hours Logic
    useEffect(() => {
        if (!operatingHours || operatingHours.length === 0) {
            setTodayHours("Schedule not set");
            return;
        }
        const todayDate = new Date();
        const jsDayIndex = todayDate.getDay();
        const JS_TO_SINGLE = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
        const JS_TO_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
        const SETTINGS_DAYS_SHORT = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
        const todaySingle = JS_TO_SINGLE[jsDayIndex];
        const todayShort = JS_TO_SHORT[jsDayIndex];
        const todayIndexForRange = SETTINGS_DAYS_SHORT.indexOf(todayShort);

        let matchedRule = null;
        for (const rule of operatingHours) {
            if (rule.type === 'single' && rule.singleDay === todaySingle) {
                matchedRule = rule;
                break;
            } else if (rule.type === 'range') {
                const startIndex = SETTINGS_DAYS_SHORT.indexOf(rule.startDay);
                const endIndex = SETTINGS_DAYS_SHORT.indexOf(rule.endDay);
                if (startIndex <= endIndex) {
                    if (todayIndexForRange >= startIndex && todayIndexForRange <= endIndex) { matchedRule = rule; break; }
                } else {
                    if (todayIndexForRange >= startIndex || todayIndexForRange <= endIndex) { matchedRule = rule; break; }
                }
            }
        }
        if (matchedRule) {
            if (matchedRule.isClosed) setTodayHours("Closed Today");
            else setTodayHours(`Open Today: ${matchedRule.openHour}:${matchedRule.openMin} ${matchedRule.openAmPm} - ${matchedRule.closeHour}:${matchedRule.closeMin} ${matchedRule.closeAmPm}`);
        } else { setTodayHours("Closed Today"); }
    }, [operatingHours]);

    // Image Slider
    useEffect(() => {
        const timer = setInterval(() => {
            setPrevSlide(currentSlide);
            setCurrentSlide((currentSlide + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [currentSlide]);

    const handleDotClick = (idx) => {
        setPrevSlide(currentSlide);
        setCurrentSlide(idx);
    };

    const formatPremiumTitle = (title) => {
        if (!title) return null;
        const words = title.split(" ");
        if (words.length <= 2) return <>{title}</>;
        const firstPart = words.slice(0, -2).join(" ");
        const lastPart = words.slice(-2).join(" ");
        return (
            <>
                {firstPart} <br className="hidden md:block" />
                <span className="font-serif font-light italic text-white/90 tracking-wide capitalize">{lastPart}</span>
            </>
        );
    };

    return (
        <>
            <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black">
                {heroImages.map((img, index) => {
                    const isActive = index === currentSlide;
                    const isPrev = index === prevSlide;
                    let zIndex = isActive ? "z-20" : isPrev ? "z-10" : "z-0";
                    let opacity = (isActive || isPrev) ? "opacity-100" : "opacity-0";
                    return (
                        <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${zIndex} ${opacity}`}>
                            <img src={img} alt={`Slide ${index + 1}`} className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${isActive ? "scale-110" : "scale-100"}`} />
                        </div>
                    );
                })}

                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/80 z-30"></div>

                <div className="relative z-40 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col items-center text-center mt-20">
                    <ScrollReveal delay={0}>
                        <div className="relative inline-flex overflow-hidden rounded-full p-[1.5px] mb-8 shadow-[0_0_20px_rgba(255,255,255,0.05)]">
                            <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,transparent_40%,#ffffff_50%,transparent_50%,transparent_90%,#ffffff_100%)] blur-[3px]" />
                            <span className="relative flex items-center justify-center px-6 py-2 rounded-full border border-white/5 bg-black/60 backdrop-blur-xl text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.4em]">
                                Welcome to {shopName}
                            </span>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal delay={150}>
                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white uppercase tracking-tighter leading-[1.1] mb-6">
                            {formatPremiumTitle(heroData.title)}
                        </h1>
                    </ScrollReveal>

                    <ScrollReveal delay={300}>
                        <p className="text-base md:text-lg text-white/80 max-w-2xl mx-auto font-light leading-relaxed mb-12 tracking-wide">
                            {heroData.subtitle}
                        </p>
                    </ScrollReveal>

                    <ScrollReveal delay={450}>
                        <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto mt-2">
                            {/* Primary Button: Quick Book */}
                            <button
                                onClick={() => setModalType('book')}
                                className="group relative flex items-center gap-3 px-8 py-4 bg-white text-black font-bold uppercase tracking-[0.2em] text-[12px] hover:bg-transparent hover:text-white border border-white transition-all duration-300 cursor-pointer"
                            >
                                <Zap size={16} fill="currentColor" />
                                <span>{heroActions.primaryBtn.text}</span>
                            </button>

                            {/* Secondary Button: Explore Locations */}
                            <button
                                onClick={() => setModalType('explore')}
                                className="group flex items-center gap-4 px-8 py-4 bg-transparent text-white/80 hover:text-white font-bold uppercase tracking-[0.2em] text-[12px] border border-white/10 hover:border-white hover:bg-white/5 transition-all duration-300 cursor-pointer"
                            >
                                <span className="group-hover:scale-105 transition-all duration-300">{heroActions.secondaryBtn.text}</span>
                                <div className="relative flex items-center justify-center w-7 h-7 rounded-full border border-white/30 group-hover:border-white transition-all duration-300">
                                    <Navigation size={14} />
                                </div>
                            </button>
                        </div>
                    </ScrollReveal>
                </div>

                <div className="absolute bottom-0 w-full z-40 hidden md:block">
                    <div className="border-t border-white/10 bg-black/20 backdrop-blur-lg w-full">
                        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center text-white/90 text-sm font-medium">
                            <div className="flex items-center gap-3">
                                <MapPin size={18} className="text-white/70 shrink-0" />
                                <span className="uppercase tracking-[0.2em] text-[11px] font-bold">{contactData.address}</span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                                <Clock size={18} className="text-white/70" />
                                <span className={`uppercase tracking-[0.2em] text-[11px] font-bold ${todayHours === "Closed Today" ? 'text-red-400' : ''}`}>{todayHours}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Responsive Premium Modal (Light Theme #F4F4F4) */}
            {modalType !== null && (
                <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm transition-all duration-500">

                    {/* Backdrop click to close */}
                    <div className="absolute inset-0" onClick={() => setModalType(null)}></div>

                    {/* Modal Content Box */}
                    <div className={`relative w-full max-w-lg bg-[#F4F4F4] shadow-2xl p-6 md:p-10 
            transition-transform duration-500 ease-out
            h-[70vh] md:h-auto 
            rounded-t-[2.5rem] md:rounded-[2rem] 
            z-10`}>

                        {/* Mobile Drag Handle Indicator */}
                        <div className="w-12 h-1 bg-black/10 rounded-full mx-auto mb-6 md:hidden"></div>

                        <button
                            onClick={() => setModalType(null)}
                            className="absolute top-6 right-6 text-black/40 hover:text-black transition-colors duration-300 hidden md:block"
                        >
                            <X size={24} />
                        </button>

                        <h3 className="text-lg md:text-xl font-black text-black uppercase tracking-[0.2em] mb-8 text-center border-b border-black/5 pb-5">
                            {modalType === 'book' ? 'Select Booking Location' : 'Explore Our Locations'}
                        </h3>

                        <div className="flex flex-col gap-3 overflow-y-auto max-h-[50vh] md:max-h-none pr-1">
                            {locationsData.map((location, idx) => {
                                // Dynamic URL and Target based on Modal Type
                                const targetUrl = modalType === 'book' ? location.bookingUrl : location.exploreUrl;
                                const targetMode = modalType === 'book' ? "_blank" : "_self";

                                return (
                                    <a
                                        key={idx}
                                        href={targetUrl}
                                        target={targetMode}
                                        rel={targetMode === "_blank" ? "noopener noreferrer" : ""}
                                        onClick={() => setModalType(null)} // Close modal on click
                                        className="group flex items-center gap-4 p-4 border border-black/5 bg-white hover:bg-black transition-all duration-300 cursor-pointer shadow-sm rounded-2xl"
                                    >
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-black/5 group-hover:border-white/20 bg-[#F4F4F4] group-hover:bg-white/10 shrink-0">
                                            <MapPin size={18} className="text-black/60 group-hover:text-white transition-colors duration-300" />
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-black group-hover:text-white font-bold uppercase tracking-widest text-[11px] md:text-[12px]">
                                                {location.name}
                                            </span>
                                            <span className="text-black/40 group-hover:text-white/60 text-[10px] md:text-[11px] font-medium tracking-wide">
                                                {location.address}
                                            </span>
                                        </div>
                                        <ChevronRight size={14} className="ml-auto text-black/20 group-hover:text-white/40 group-hover:translate-x-1 transition-all" />
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Hero;