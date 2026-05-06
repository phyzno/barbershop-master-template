"use client";
import React, { useState } from 'react';
import { Scissors, Users, Image as ImageIcon, DollarSign, Settings, LogOut, Menu, X, Star, Inbox } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onLogout, currentUser, shopId }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'inbox', label: 'Inbox / Leads', icon: Inbox },
    { id: 'services', label: 'Services', icon: Scissors },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'review', label: 'Reviews', icon: Star },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // In the new multi-tenant architecture, if the user reached here, 
  // they are the verified owner of this shopId. All tabs are accessible.
  const filteredMenuItems = menuItems;

  const handleTabClick = (id) => {
    setActiveTab(id);
    setIsOpen(false); 
  };

  // Helper to format the shopId into a readable name for the sidebar
  const formatShopName = (id) => {
    if (!id) return { first: "BARBER", second: "SHOP" };
    // Example: "demo-shop-1" -> "DEMOSHOP", "1"
    const cleaned = id.replace(/[-_]/g, '').toUpperCase();
    if (cleaned.length <= 6) return { first: cleaned, second: "" };
    
    return {
      first: cleaned.slice(0, 6),
      second: cleaned.slice(6)
    };
  };

  const { first: nameFirst, second: nameSecond } = formatShopName(shopId);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-white border-b-4 border-[#1A1917] px-6 py-4 sticky top-0 z-[40] shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#1A1917] text-[#9C8465] flex items-center justify-center rounded-lg shadow-sm">
            <Scissors size={14} className="transform -rotate-45" />
          </div>
          <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917]">
            {nameFirst}<span className="text-[#9C8465]">{nameSecond}</span>
          </h2>
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-gray-100 text-[#1A1917] rounded-md active:scale-95 transition-all"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#1A1917]/40 backdrop-blur-sm z-[60] md:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-[70] bg-white border-r border-[#1A1917]/5 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
        md:static md:translate-x-0 md:w-[220px] md:min-w-[220px] lg:w-[260px] lg:min-w-[260px] md:flex-none md:shrink-0 md:min-h-screen
        ${isOpen ? 'translate-x-0 w-[260px]' : '-translate-x-full'}
      `}>
        
        <div className="p-8 md:p-6 lg:p-8 border-b border-[#1A1917]/5 flex flex-col items-center relative shrink-0">
          <button 
            onClick={() => setIsOpen(false)} 
            className="absolute top-4 right-4 p-2 text-gray-400 md:hidden hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
          
          <div className="w-12 h-12 bg-[#1A1917] text-[#9C8465] flex items-center justify-center rounded-xl mb-4 shadow-md transition-transform hover:rotate-12 duration-300">
            <Scissors size={24} className="transform -rotate-45" />
          </div>
          <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917]">
            {nameFirst}<span className="text-[#9C8465]">{nameSecond}</span>
          </h2>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
            Admin Portal
          </span>
        </div>

        <nav className="flex-grow py-6 overflow-y-auto">
          {filteredMenuItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => handleTabClick(item.id)} 
              className={`w-full flex items-center gap-4 md:gap-3 lg:gap-4 px-8 md:px-5 lg:px-8 py-5 transition-all border-l-4 group ${
                activeTab === item.id 
                  ? "bg-[#9C8465]/10 border-[#9C8465] text-[#1A1917]" 
                  : "border-transparent text-gray-400 hover:bg-gray-50 hover:text-[#1A1917]"
              }`}
            >
              <item.icon 
                size={20} 
                className={`transition-colors shrink-0 ${
                  activeTab === item.id ? "text-[#9C8465]" : "group-hover:text-[#9C8465]"
                }`} 
              />
              <span className="text-xs font-black uppercase tracking-widest truncate">
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-6 md:p-4 lg:p-6 border-t border-[#1A1917]/5 shrink-0 flex flex-col gap-3">
          
          {/* Profile Quick-Link */}
          <button 
            onClick={() => handleTabClick('profile')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left group ${
              activeTab === 'profile' 
                ? 'border-[#1A1917] bg-[#1A1917] text-white shadow-lg' 
                : 'border-gray-200 bg-gray-50 text-[#1A1917] hover:border-gray-300 hover:bg-gray-100'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0 border-2 border-white shadow-sm">
               <img 
                 src={currentUser?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.name || 'Owner')}&background=9C8465&color=fff`} 
                 className="w-full h-full object-cover" 
                 alt="Profile" 
               />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={`text-xs font-black uppercase truncate ${activeTab === 'profile' ? 'text-white' : 'text-[#1A1917]'}`}>
                {currentUser?.name || 'Administrator'}
              </span>
              <span className={`text-[9px] font-bold uppercase tracking-widest truncate ${activeTab === 'profile' ? 'text-gray-300' : 'text-[#9C8465]'}`}>
                Owner
              </span>
            </div>
          </button>

          <button 
            onClick={onLogout} 
            className="w-full py-4 md:py-3 lg:py-4 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all rounded-lg font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-sm active:scale-95"
          >
            <LogOut size={16} className="shrink-0" /> 
            <span>Logout Session</span>
          </button>
        </div>
        
      </aside>
    </>
  );
}