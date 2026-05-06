"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore'; 

// Import initialized auth and db from central config
import { auth, db } from '@/lib/firebase';

import Sidebar from './Components/Sidebar';
import ServicesTab from './Components/ServicesTab';
import TeamTab from './Components/TeamTab';
import GalleryTab from './Components/GalleryTab';
import PricingTab from './Components/PricingTab';
import SettingsTab from './Components/SettingsTab';
import ReviewTab from './Components/ReviewTab';
import InboxTab from './Components/InboxTab';
import ProfileTab from './Components/ProfileTab'; 

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [currentUser, setCurrentUser] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  
  const router = useRouter();
  const params = useParams();
  const currentShopId = params?.shopId;

  useEffect(() => {
    if (!currentShopId) return;

    let unsubscribeServices = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
            const userDocRef = doc(db, 'users', u.uid);
            const userDocSnap = await getDoc(userDocRef);
            
            if (!userDocSnap.exists()) {
                await signOut(auth);
                router.push(`/${currentShopId}/admin`);
                return;
            }

            const userData = { id: u.uid, ...userDocSnap.data() };

            if (userData.shopId !== currentShopId) {
                console.error("Auth changed to another shop. Redirecting quietly.");
                await signOut(auth); // Safe to sign out here because tabs are isolated
                router.push(`/${currentShopId}/admin`);
                return;
            }

            // Valid User - Proceed
            setCurrentUser(userData);

            // Fetch Services for this specific shop
            unsubscribeServices = onSnapshot(collection(db, 'shops', currentShopId, 'services'), (snap) => {
                setServices(snap.docs.map(d => ({ id: d.id, ...d.data() })));
                setLoading(false);
            });

        } catch (error) {
            console.error("Dashboard Verification Error:", error);
            router.push(`/${currentShopId}/admin`);
        }

      } else {
        router.push(`/${currentShopId}/admin`);
      }
    });

    return () => {
        unsubscribeAuth();
        if (unsubscribeServices) unsubscribeServices();
    };
  }, [router, currentShopId]);

  const showStatus = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 3000);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push(`/${currentShopId}/admin`);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  if (!currentUser || loading) return (
    <div className="min-h-screen bg-[#F4F4F4] flex flex-col items-center justify-center italic">
      <Loader2 size={40} className="animate-spin text-[#9C8465] mb-4" />
      <p className="uppercase tracking-[0.3em] text-[10px] font-black opacity-40">Authenticating & Synchronizing...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F4F4] flex flex-col md:flex-row text-[#1A1917]">
      
      {statusMsg.text && (
        <div className={`fixed top-8 right-8 z-[9999] px-6 py-4 shadow-2xl flex items-center gap-4 animate-in slide-in-from-right duration-300 ${statusMsg.type === 'success' ? 'bg-[#1A1917] text-white border-l-4 border-[#9C8465]' : 'bg-red-600 text-white'}`}>
          {statusMsg.type === 'success' ? <CheckCircle2 size={18} className="text-[#9C8465]" /> : <AlertCircle size={18} />}
          <span className="text-[10px] font-bold uppercase tracking-widest text-white">{statusMsg.text}</span>
        </div>
      )}

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        currentUser={currentUser} 
        shopId={currentShopId} 
      />

      <main className="flex-grow p-6 md:p-12 lg:p-16 overflow-y-auto h-screen">
        <div className="mb-12">
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none mb-4">
              {activeTab === 'profile' ? 'Profile.' : `${activeTab}.`}
            </h1>
            <p className="font-serif italic text-[#1A1917]/50 text-lg">Modify your studio content in real-time.</p>
        </div>

        {/* Passing dynamic shopId and db reference to all tabs */}
        <div className="w-full">
            {activeTab === 'profile' && (
              <ProfileTab 
                shopId={currentShopId} 
                db={db} 
                showStatus={showStatus} 
                currentUser={currentUser} 
                onProfileUpdate={(updatedData) => setCurrentUser(prev => ({ ...prev, ...updatedData }))} 
              />
            )}
            {activeTab === 'inbox' && <InboxTab shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'services' && <ServicesTab services={services} shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'team' && <TeamTab shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'gallery' && <GalleryTab shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'pricing' && <PricingTab shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'review' && <ReviewTab shopId={currentShopId} db={db} showStatus={showStatus} />}
            {activeTab === 'settings' && <SettingsTab shopId={currentShopId} db={db} showStatus={showStatus} />}
        </div>
      </main>
    </div>
  );
}