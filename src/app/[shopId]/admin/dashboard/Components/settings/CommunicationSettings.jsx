import React from 'react';
import { Save, Phone, Mail, Edit3, Trash2, Plus, ChevronDown, Star, Loader2 } from 'lucide-react';

// The formatInputNumber comes via utilityProps, but if you want direct import, ensure path is correct.
// Since you passed unformatPhoneNumber and COUNTRY_FORMATS as props from SettingsTab,
// it's better to pass formatInputNumber as a prop too, or import it here directly.
import { formatInputNumber } from '@/lib/phoneFormatter';

export default function CommunicationSettings({ 
  settings, editMode, saving, toggleEdit, handleSave, 
  setSettings, COUNTRY_FORMATS, unformatPhoneNumber, getInputClass 
}) {
  
  const addPhone = () => {
    setSettings(prev => ({ 
      ...prev, 
      phones: [...prev.phones, { code: '+1', number: '', isFeatured: prev.phones.length === 0 }] 
    }));
  };

  const removePhone = (index) => {
    setSettings(prev => {
      const newPhones = prev.phones.filter((_, i) => i !== index);
      if (prev.phones[index]?.isFeatured && newPhones.length > 0) {
        newPhones[0].isFeatured = true;
      }
      return { ...prev, phones: newPhones };
    });
  };

  const updatePhone = (index, field, value) => {
    setSettings(prev => {
      const newPhones = [...prev.phones];
      if (field === 'number') {
        const countryCode = newPhones[index].code;
        const countryConfig = COUNTRY_FORMATS.find(c => c.code === countryCode);
        const rawDigits = unformatPhoneNumber(value);
        if (countryConfig && rawDigits.length > countryConfig.maxLength) return prev; 
        newPhones[index][field] = rawDigits; 
      } else if (field === 'code') { 
        newPhones[index].code = value; 
      }
      return { ...prev, phones: newPhones };
    });
  };

  const setFeaturedPhone = (index) => {
    setSettings(prev => ({ 
      ...prev, 
      phones: prev.phones.map((p, i) => ({ ...p, isFeatured: i === index })) 
    }));
  };

  const addEmail = () => {
    setSettings(prev => ({ 
      ...prev, 
      emails: [...prev.emails, { address: '', isFeatured: prev.emails.length === 0 }] 
    }));
  };

  const removeEmail = (index) => {
    setSettings(prev => {
      const newEmails = prev.emails.filter((_, i) => i !== index);
      if (prev.emails[index]?.isFeatured && newEmails.length > 0) {
        newEmails[0].isFeatured = true;
      }
      return { ...prev, emails: newEmails };
    });
  };

  const updateEmail = (index, value) => {
    setSettings(prev => { 
      const newEmails = [...prev.emails]; 
      newEmails[index].address = value; 
      return { ...prev, emails: newEmails }; 
    });
  };

  const setFeaturedEmail = (index) => {
    setSettings(prev => ({ 
      ...prev, 
      emails: prev.emails.map((e, i) => ({ ...e, isFeatured: i === index })) 
    }));
  };

  return (
    <div className={`bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative pt-12 shadow-lg transition-colors duration-300 ${editMode ? 'bg-gray-50/50 border-[#9C8465]' : ''}`}>
      <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
        Communication
      </div>
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button onClick={toggleEdit} className={`p-2 rounded-md transition-colors ${editMode ? 'bg-gray-200 text-[#1A1917]' : 'text-gray-400 hover:bg-gray-100 hover:text-[#9C8465]'}`}>
          <Edit3 size={18} />
        </button>
        <button onClick={handleSave} disabled={!editMode || saving} className={`p-2 rounded-md transition-all ${editMode ? 'bg-[#1A1917] text-white hover:bg-[#9C8465] shadow-md active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-10 mt-10 sm:mt-8">
        {/* Phone Numbers Section */}
        <div className="flex flex-col gap-4 w-full">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
             <Phone size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Phone Numbers
           </label>
           <div className="flex flex-col gap-3">
             {settings.phones && settings.phones.map((phone, idx) => {
               const countryConfig = COUNTRY_FORMATS.find(c => c.code === phone.code);
               const placeholder = countryConfig ? countryConfig.pattern.replace(/X/g, '0') : "234 567 8900";
               const displayValue = formatInputNumber(phone.number, phone.code);
               
               return (
               <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full animate-in fade-in slide-in-from-top-1">
                 <div className="flex items-center gap-3 w-full">
                   <div className="relative w-1/3 sm:w-[130px] shrink-0">
                      <select value={phone.code} onChange={(e) => updatePhone(idx, 'code', e.target.value)} disabled={!editMode} className={`${getInputClass(editMode)} w-full appearance-none pr-6 cursor-pointer text-xs h-[52px]`}>
                        {COUNTRY_FORMATS.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                      </select>
                      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${editMode ? 'text-[#9C8465]' : 'text-gray-300'}`} />
                   </div>
                   <input value={displayValue} onChange={(e) => updatePhone(idx, 'number', e.target.value)} disabled={!editMode} type="text" placeholder={placeholder} className={`${getInputClass(editMode)} flex-1 h-[52px] font-mono tracking-wider`} />
                   
                   {editMode && (
                     <div className="flex items-center gap-2 shrink-0">
                       <button type="button" onClick={() => setFeaturedPhone(idx)} title="Set as Featured" className={`w-[52px] h-[52px] flex items-center justify-center rounded-md transition-colors shadow-sm active:scale-90 ${phone.isFeatured ? 'bg-amber-100 text-[#9C8465] border-2 border-amber-200' : 'bg-gray-50 text-gray-300 hover:bg-gray-100 hover:text-amber-500 border-2 border-gray-100'}`}>
                         <Star size={18} className={phone.isFeatured ? "fill-[#9C8465]" : ""} />
                       </button>
                       <button type="button" onClick={() => removePhone(idx)} title="Remove" className="w-[52px] h-[52px] flex items-center justify-center bg-red-50 text-red-400 hover:text-white hover:bg-red-500 rounded-md transition-colors shadow-sm active:scale-90">
                         <Trash2 size={18} />
                       </button>
                     </div>
                   )}
                 </div>
                 {!editMode && phone.isFeatured && <span className="text-[9px] font-black text-[#9C8465] uppercase tracking-widest bg-amber-50 px-2 py-1 rounded ml-1">Primary</span>}
               </div>
             )})}
           </div>
           
           {editMode && (
             <button type="button" onClick={addPhone} className="w-fit flex items-center gap-2 px-6 py-3 bg-[#1A1917]/5 border border-[#1A1917]/10 border-dashed text-[#1A1917] hover:bg-[#9C8465] hover:text-white hover:border-[#9C8465] rounded-md font-bold uppercase tracking-widest text-[10px] transition-all mt-1 active:scale-95">
               <Plus size={14} /> Add Phone
             </button>
           )}
        </div>

        <hr className="border-dashed border-gray-200" />

        {/* Email Addresses Section */}
        <div className="flex flex-col gap-4 w-full">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
             <Mail size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Email Addresses
           </label>
           <div className="flex flex-col gap-3">
             {settings.emails && settings.emails.map((email, idx) => (
               <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full animate-in fade-in slide-in-from-top-1">
                 <div className="flex items-center gap-3 w-full">
                   <input value={email.address} onChange={(e) => updateEmail(idx, e.target.value)} disabled={!editMode} type="email" placeholder="booking@barbershop.com" className={`${getInputClass(editMode)} flex-1 h-[52px]`} />
                   
                   {editMode && (
                     <div className="flex items-center gap-2 shrink-0">
                       <button type="button" onClick={() => setFeaturedEmail(idx)} title="Set as Featured" className={`w-[52px] h-[52px] flex items-center justify-center rounded-md transition-colors shadow-sm active:scale-90 ${email.isFeatured ? 'bg-amber-100 text-[#9C8465] border-2 border-amber-200' : 'bg-gray-50 text-gray-300 hover:bg-gray-100 hover:text-amber-500 border-2 border-gray-100'}`}>
                         <Star size={18} className={email.isFeatured ? "fill-[#9C8465]" : ""} />
                       </button>
                       <button type="button" onClick={() => removeEmail(idx)} title="Remove" className="w-[52px] h-[52px] flex items-center justify-center bg-red-50 text-red-400 hover:text-white hover:bg-red-500 rounded-md transition-colors shadow-sm active:scale-90">
                         <Trash2 size={18} />
                       </button>
                     </div>
                   )}
                 </div>
                 {!editMode && email.isFeatured && <span className="text-[9px] font-black text-[#9C8465] uppercase tracking-widest bg-amber-50 px-2 py-1 rounded ml-1">Primary</span>}
               </div>
             ))}
           </div>
           
           {editMode && (
             <button type="button" onClick={addEmail} className="w-fit flex items-center gap-2 px-6 py-3 bg-[#1A1917]/5 border border-[#1A1917]/10 border-dashed text-[#1A1917] hover:bg-[#9C8465] hover:text-white hover:border-[#9C8465] rounded-md font-bold uppercase tracking-widest text-[10px] transition-all mt-1 active:scale-95">
               <Plus size={14} /> Add Email
             </button>
           )}
        </div>
      </div>
    </div>
  );
}