import React from 'react';

export default function PackageTA({ shopId, shopData, pageSlug }) {
  // ডেমো পারপাসে কিছু ডামি প্যাকেজ ডেটা। 
  // পরবর্তীতে আপনি shopData.packages থেকে এগুলো ডাইনামিক করে নিতে পারবেন।
  const packages = [
    {
      id: 1,
      title: "Premium Hajj & Umrah",
      type: "Religious Tour",
      duration: "14 Days / 13 Nights",
      price: "$1,250",
      image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop",
      features: ["5-Star Hotel", "Visa Processing", "Direct Flight", "Local Guide"]
    },
    {
      id: 2,
      title: "Dubai City Escapade",
      type: "Holiday Package",
      duration: "5 Days / 4 Nights",
      price: "$450",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop",
      features: ["Desert Safari", "Burj Khalifa Entry", "Buffet Dinner", "Airport Transfer"]
    },
    {
      id: 3,
      title: "Schengen Work Visa",
      type: "Manpower & Visa",
      duration: "Processing: 3-4 Months",
      price: "Contact Us",
      image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=800&auto=format&fit=crop",
      features: ["Job Placement", "Document Setup", "Embassy Support", "Flight Ticketing"]
    }
  ];

  return (
    <section id="packages" className="py-24 bg-[#fafafa] dark:bg-[#050810] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-[#0f172a] dark:text-white mb-4">Top Packages & Offers</h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Choose from our highly curated travel packages and reliable visa processing services.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {packages.map((pkg) => (
            <div 
              key={pkg.id} 
              className="bg-white dark:bg-[#0f172a] rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(197,160,89,0.15)] border border-gray-100 dark:border-gray-800/60 transition-all duration-300 group flex flex-col"
            >
              {/* Card Image */}
              <div className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
                <img 
                  src={pkg.image} 
                  alt={pkg.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 z-20 bg-[#c5a059] text-[#0f172a] text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                  {pkg.type}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-[#0f172a] dark:text-white leading-tight">
                    {pkg.title}
                  </h3>
                  <span className="text-lg font-black text-[#c5a059] whitespace-nowrap ml-4">
                    {pkg.price}
                  </span>
                </div>
                
                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-6">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {pkg.duration}
                </div>

                <div className="space-y-2 mb-8 flex-1">
                  {pkg.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center text-gray-600 dark:text-gray-300 text-sm">
                      {/* Changed check icon color to gold */}
                      <svg className="w-4 h-4 text-[#c5a059] mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      {feature}
                    </div>
                  ))}
                </div>

                {/* Card Footer / Action */}
                <button className="w-full mt-auto bg-gray-100 hover:bg-[#c5a059] dark:bg-gray-800/50 dark:hover:bg-[#c5a059] text-gray-900 hover:text-[#0f172a] dark:text-white dark:hover:text-[#0f172a] font-semibold py-3 px-4 rounded-xl transition-colors duration-300 cursor-pointer">
                  View Details & Book
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}