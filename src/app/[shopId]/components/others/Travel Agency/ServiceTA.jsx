import React from 'react';

// রিলেভেন্ট ছবিসহ একদম মিনিমালিস্ট সার্ভিস লিস্ট
const services = [
  { 
    title: "Hajj & Umrah", 
    subtitle: "Premium Holy Packages",
    image: "https://images.unsplash.com/photo-1579305796538-03268c05b65c?q=80&w=800&auto=format&fit=crop", // পবিত্র কাবার ছবি
  },
  { 
    title: "Visa Processing", 
    subtitle: "Global Entry Solutions",
    image: "https://plus.unsplash.com/premium_photo-1663054311916-98ef24980a37?q=80&w=800&auto=format&fit=crop", // পাসপোর্ট ও ভিসা স্ট্যাম্প
  },
  { 
    title: "Manpower Supply", 
    subtitle: "Corporate Placements",
    image: "https://plus.unsplash.com/premium_photo-1682141513968-4b1caee7e263?q=80&w=800&auto=format&fit=crop", // কর্পোরেট প্রফেশনালস/ওয়ার্কার
  },
  { 
    title: "Flight Booking", 
    subtitle: "Best Airline Deals",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800&auto=format&fit=crop", // এরোপ্লেন/ফ্লাইট
  },
  { 
    title: "Passport Services", 
    subtitle: "Fast-Track Processing",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhRWUhDRrv3ffft0TsZr7xIUDaP2Qx20sSDA&s?q=80&w=800&auto=format&fit=crop", // একাধিক পাসপোর্ট
  },
  { 
    title: "Medical Clearance", 
    subtitle: "Embassy Approved",
    image: "https://plus.unsplash.com/premium_photo-1726812011270-0e67f203a8b2?q=80&w=800&auto=format&fit=crop", // মেডিকেল/স্টেথোস্কোপ
  }
];

export default function ServiceTA({ shopId, shopData, pageSlug }) {
  return (
    <section id="services" className="py-28 bg-[#fafafa] dark:bg-[#050810] transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="h-[2px] w-8 bg-[#c5a059]" />
            <span className="text-[#c5a059] font-bold tracking-[0.2em] text-xs uppercase">Our Core Expertise</span>
            <span className="h-[2px] w-8 bg-[#c5a059]" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-[#0f172a] dark:text-white mb-6 tracking-tight">
            Comprehensive Solutions
          </h2>
        </div>

        {/* Services Grid - Ultra Minimalist Layout like the Reference Image */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <div 
              key={index} 
              className="group bg-white dark:bg-[#0f172a] rounded-[2rem] p-4 border border-gray-100 dark:border-gray-800/60 shadow-sm hover:shadow-xl hover:border-[#c5a059]/40 transition-all duration-300 cursor-pointer transform active:scale-[0.98] flex flex-col"
            >
              {/* Inner Image Box with Padding and high Border-Radius */}
              <div className="relative w-full h-[130px] rounded-[1.5rem] overflow-hidden">
                <img 
                  src={service.image} 
                  alt={service.title} 
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                />
              </div>

              {/* Bottom Info Area */}
              <div className="mt-5 px-2 pb-2 flex items-end justify-between">
                
                {/* Text Content */}
                <div>
                  <h3 className="text-[22px] font-bold text-[#0f172a] dark:text-white group-hover:text-[#c5a059] transition-colors duration-300 mb-1 leading-tight">
                    {service.title}
                  </h3>
                  <p className="text-[15px] text-gray-500 dark:text-gray-400 font-medium">
                    {service.subtitle}
                  </p>
                </div>
                
                {/* Small Right Arrow Button */}
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-50 dark:bg-[#1e293b] flex items-center justify-center group-hover:bg-[#c5a059] transition-colors duration-300">
                  <svg 
                    className="w-4 h-4 text-gray-700 dark:text-gray-300 group-hover:text-white transform group-hover:translate-x-0.5 transition-all duration-300" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
                
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}