"use client";
import React, { useState, useEffect } from 'react';
import { Lock, Database, Settings, Palette } from 'lucide-react';
import DataOpsTab from './components/DataOpsTab';
import ThemeBuilderTab from './components/ThemeBuilderTab';

export default function MasterControlPanel() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const MASTER_PASSCODE = "admin123";

  const [activeTab, setActiveTab] = useState('data-ops'); 
  const [shops, setShops] = useState([]);
  const [loadingShops, setLoadingShops] = useState(false);

  useEffect(() => {
    if (isUnlocked) {
      fetchShops();
    }
  }, [isUnlocked]);

  const fetchShops = async () => {
    setLoadingShops(true);
    try {
      const response = await fetch('/api/get-shops');
      const data = await response.json();
      if (data.success) {
        setShops(data.shops);
      }
    } catch (error) {
      console.error("Failed to fetch shops", error);
    } finally {
      setLoadingShops(false);
    }
  };

  const handleMagicLogin = async (shopId) => {
    try {
      const response = await fetch('/api/magic-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId }),
      });
      const data = await response.json();

      if (data.success) {
        window.open(`/${shopId}/admin?magicToken=${data.customToken}`, '_blank');
      } else {
        alert(data.error || "Magic login failed.");
      }
    } catch (error) {
      console.error("Magic login error:", error);
      alert("Network error during magic login.");
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 text-[#1A1917]">
        <div className="bg-white p-8 rounded-sm shadow-xl max-w-sm w-full text-center border-t-4 border-[#1A1917]">
          <Lock size={40} className="mx-auto mb-4 text-[#1A1917]" />
          <h2 className="text-xl font-black uppercase tracking-widest mb-4">Master Access</h2>
          <input
            type="password" value={passcode} onChange={e => setPasscode(e.target.value)}
            placeholder="Enter Master Passcode"
            className="w-full p-3 border-2 border-gray-200 focus:border-[#1A1917] outline-none text-center font-bold tracking-widest mb-4 rounded-sm text-[#1A1917] bg-white
            [&:-webkit-autofill]:[-webkit-text-fill-color:#1A1917] [&:-webkit-autofill]:shadow-[0_0_0_1000px_white_inset]"
          />
          <button
            onClick={() => passcode === MASTER_PASSCODE ? setIsUnlocked(true) : alert("Invalid Passcode")}
            className="w-full bg-[#1A1917] text-white py-3 font-black uppercase tracking-widest rounded-sm hover:bg-[#9C8465] transition-colors"
          >
            Unlock System
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E2E4E5] text-[#1A1917] p-6 md:p-12 pb-24 relative">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-[#1A1917] text-white p-8 rounded-sm shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest text-[#9C8465]">Master Control</h1>
            <p className="text-xs font-bold text-gray-400 tracking-widest mt-2">Super Admin System Management</p>
          </div>
          <Database size={48} className="text-[#9C8465] opacity-50 hidden md:block" />
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b-[4px] border-gray-300 pb-px">
          <button 
            onClick={() => setActiveTab('data-ops')} 
            className={`px-8 py-4 font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2 ${activeTab === 'data-ops' ? 'bg-white border-t-[4px] border-l-[4px] border-r-[4px] border-gray-300 text-[#1A1917] -mb-[4px] rounded-t-sm' : 'text-gray-500 hover:text-[#1A1917] hover:bg-gray-200 rounded-sm'}`}
          >
            <Settings size={16} /> Data Operations
          </button>
          <button 
            onClick={() => setActiveTab('theme-builder')} 
            className={`px-8 py-4 font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2 ${activeTab === 'theme-builder' ? 'bg-white border-t-[4px] border-l-[4px] border-r-[4px] border-gray-300 text-[#1A1917] -mb-[4px] rounded-t-sm' : 'text-gray-500 hover:text-[#1A1917] hover:bg-gray-200 rounded-sm'}`}
          >
            <Palette size={16} /> Theme Builder
          </button>
        </div>

        {/* Tab Content Rendering with "hidden" class to keep state alive */}
        <div className={activeTab === 'data-ops' ? 'block' : 'hidden'}>
          <DataOpsTab 
            shops={shops} 
            loadingShops={loadingShops} 
            fetchShops={fetchShops} 
            handleMagicLogin={handleMagicLogin} 
          />
        </div>

        <div className={activeTab === 'theme-builder' ? 'block' : 'hidden'}>
          <ThemeBuilderTab 
            shops={shops} 
            handleMagicLogin={handleMagicLogin} 
          />
        </div>

      </div>
    </div>
  );
}