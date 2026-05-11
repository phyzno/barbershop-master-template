"use client";
import React, { useState, useEffect } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';

// সাব-কম্পোনেন্টগুলো ইমপোর্ট করা হচ্ছে
import CommunicationSettings from './settings/CommunicationSettings';
import LocationSettings from './settings/LocationSettings';
import ScheduleSettings from './settings/ScheduleSettings';
import SocialSettings from './settings/SocialSettings';
import SystemSettings from './settings/SystemSettings';

// Helpers (Ensure correct relative paths)
import { COUNTRY_FORMATS, unformatPhoneNumber } from '@/lib/phoneFormatter';
import { db } from '@/lib/firebase';

export default function SettingsTab({ shopId, showStatus }) {
  const [loading, setLoading] = useState(true);
  
  const [editMode, setEditMode] = useState({
    communication: false, location: false, schedule: false, system: false, social: false
  });

  const [saving, setSaving] = useState({
    communication: false, location: false, schedule: false, system: false, social: false
  });

  const [uploadingIconIdx, setUploadingIconIdx] = useState(null);

  const triggerSettingsCacheClear = () => {
    fetch(`/api/revalidate?tag=shop-settings-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Settings cache clear error:", err));
  };

  // Flat state to ensure all child components work perfectly without breaking
  const [settings, setSettings] = useState({
    phones: [], emails: [], address: '', mapLink: '', currencySymbol: '', establishedYear: '', experienceMode: 'manual', yearsOfExperience: '', averageRating: '', instagram: '', otherSocials: [], operatingHours: []
  });

  // Dynamic Doc Ref pointing to the specific shop
  const getSettingsDocRef = () => doc(db, 'shops', shopId);

  // ডেটা লোড এবং ম্যাপিং লজিক
  useEffect(() => {
    if (!shopId) return;

    const settingsRef = getSettingsDocRef();
    const unsubscribe = onSnapshot(settingsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Multi-tenant nested objects
        const contact = data.contact || {};
        const socials = data.socials || {};
        const shopInfo = data.shopInfo || {};

        let migratedSocials = socials.otherSocials || [];
        if (!socials.otherSocials && (socials.facebook || socials.youtube || socials.twitter)) {
           if (socials.facebook) migratedSocials.push({ platform: 'facebook', url: socials.facebook });
           if (socials.youtube) migratedSocials.push({ platform: 'youtube', url: socials.youtube });
           if (socials.twitter) migratedSocials.push({ platform: 'twitter', url: socials.twitter });
        }

        let migratedPhones = contact.phones || [];
        if (migratedPhones.length === 0 && contact.phone) { migratedPhones.push({ code: '+1', number: contact.phone, isFeatured: true }); } 
        else if (migratedPhones.length === 0) { migratedPhones.push({ code: '+1', number: '', isFeatured: true }); }
        
        let migratedEmails = contact.emails || [];
        if (migratedEmails.length === 0 && contact.email) { migratedEmails.push({ address: contact.email, isFeatured: true }); } 
        else if (migratedEmails.length === 0) { migratedEmails.push({ address: '', isFeatured: true }); }

        // Flattening the nested database fields into the state
        setSettings({ 
          ...data, 
          phones: migratedPhones, 
          emails: migratedEmails, 
          address: contact.address || '',
          mapLink: contact.mapLink || '',
          otherSocials: migratedSocials, 
          instagram: socials.instagram || '',
          operatingHours: data.operatingHours || [], 
          experienceMode: shopInfo.experienceMode || 'manual', 
          establishedYear: shopInfo.establishedYear || '',
          currencySymbol: shopInfo.currency || '',
          yearsOfExperience: shopInfo.yearsOfExperience || '',
          averageRating: shopInfo.averageRating || ''
        });
      }
      setLoading(false);
    }, (error) => { console.error("Settings Load Error:", error); setLoading(false); });
    return () => unsubscribe();
  }, [shopId]);

  // কমন চেঞ্জ হ্যান্ডলার
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const toggleEdit = (section) => setEditMode(prev => ({ ...prev, [section]: !prev[section] }));
  
  // সেভ করার সময় ডেটা আবার নেস্টেড (Nested) ফর্মেটে কনভার্ট করা হচ্ছে
  const handleSaveSection = async (section, successMsg) => {
    setSaving(prev => ({ ...prev, [section]: true }));
    try {
      const settingsRef = getSettingsDocRef();
      
      const payload = { updatedAt: serverTimestamp() };

      if (section === 'communication') {
        payload.contact = { phones: settings.phones, emails: settings.emails };
      } else if (section === 'location') {
        payload.contact = { address: settings.address, mapLink: settings.mapLink };
      } else if (section === 'schedule') {
        payload.operatingHours = settings.operatingHours;
      } else if (section === 'social') {
        payload.socials = { instagram: settings.instagram, otherSocials: settings.otherSocials };
      } else if (section === 'system') {
        payload.shopInfo = {
          currency: settings.currencySymbol,
          establishedYear: settings.establishedYear,
          experienceMode: settings.experienceMode,
          yearsOfExperience: settings.yearsOfExperience,
          averageRating: settings.averageRating
        };
      }

      await setDoc(settingsRef, payload, { merge: true });
      showStatus('success', successMsg); 
      triggerSettingsCacheClear();
      setEditMode(prev => ({ ...prev, [section]: false }));
    } catch (e) { 
      console.error(e);
      showStatus('error', 'Failed to update section.'); 
    } finally { 
      setSaving(prev => ({ ...prev, [section]: false })); 
    }
  };

  // স্টাইলিং হেল্পার
  const getInputClass = (isEditing) => `p-4 font-bold text-sm outline-none transition-all rounded-md border-2 ${isEditing ? 'bg-gray-50 border-gray-200 focus:border-[#9C8465] focus:bg-white text-[#1A1917]' : 'bg-transparent border-transparent text-[#1A1917]/70 cursor-not-allowed px-0'}`;
  const getSmallSelectClass = (isEditing) => `p-2 font-bold text-xs sm:text-sm outline-none transition-all rounded-md border-2 appearance-none text-center ${isEditing ? 'bg-white border-gray-200 focus:border-[#9C8465] text-[#1A1917] cursor-pointer shadow-sm hover:border-[#9C8465]/50' : 'bg-transparent border-transparent text-[#1A1917]/70 cursor-not-allowed'}`;

  // অন্যান্য লজিকগুলো একটি অবজেক্টে প্যাক করে চাইল্ড কম্পোনেন্টে পাঠানো হচ্ছে
  const utilityProps = {
    shopId,
    setSettings, showStatus, COUNTRY_FORMATS, unformatPhoneNumber, 
    uploadingIconIdx, setUploadingIconIdx, getInputClass, getSmallSelectClass
  };

  if (loading) return <div className="flex flex-col items-center justify-center py-20"><Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" /><span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Configuration...</span></div>;

  return (
    <div className="max-w-4xl space-y-10 animate-in fade-in duration-500 pb-10">
      <style dangerouslySetInnerHTML={{__html: `.checkerboard-bg { background-image: linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%); background-size: 10px 10px; background-position: 0 0, 0 5px, 5px -5px, -5px 0px; background-color: white; }`}} />

      <div className="bg-white border-[10px] border-[#1A1917] p-6 md:p-8 shadow-xl">
        <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-2">Global Settings</h3>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">Manage your core business information. Each section can be modified and saved independently to prevent accidental changes.</p>
      </div>

      <div className="space-y-8">
        <CommunicationSettings 
          settings={settings} editMode={editMode.communication} saving={saving.communication} 
          toggleEdit={() => toggleEdit('communication')} handleSave={() => handleSaveSection('communication', 'Communication details updated!')} 
          {...utilityProps} 
        />
        <LocationSettings 
          settings={settings} editMode={editMode.location} saving={saving.location} handleChange={handleChange}
          toggleEdit={() => toggleEdit('location')} handleSave={() => handleSaveSection('location', 'Location updated!')} 
          {...utilityProps} 
        />
        <ScheduleSettings 
          settings={settings} editMode={editMode.schedule} saving={saving.schedule} 
          toggleEdit={() => toggleEdit('schedule')} handleSave={() => handleSaveSection('schedule', 'Schedule updated successfully!')} 
          {...utilityProps} 
        />
        <SocialSettings 
          settings={settings} editMode={editMode.social} saving={saving.social} handleChange={handleChange}
          toggleEdit={() => toggleEdit('social')} handleSave={() => handleSaveSection('social', 'Social media links updated!')} 
          {...utilityProps} 
        />
        <SystemSettings 
          settings={settings} editMode={editMode.system} saving={saving.system} handleChange={handleChange}
          toggleEdit={() => toggleEdit('system')} handleSave={() => handleSaveSection('system', 'System preferences updated!')} 
          {...utilityProps} 
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 bg-[#1A1917]/5 border-2 border-dashed border-[#1A1917]/10 rounded-lg">
         <ShieldCheck size={28} className="text-[#9C8465] shrink-0" />
         <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1917]/50 leading-relaxed">Changes made here are permanently synced with your live database. Using the individual save system protects against accidental overrides.</p>
      </div>
    </div>
  );
}