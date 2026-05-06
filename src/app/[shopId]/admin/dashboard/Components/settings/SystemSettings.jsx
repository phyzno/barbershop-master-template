import React from 'react';
import { Save, DollarSign, Award, Star, CalendarDays, Edit3, Loader2 } from 'lucide-react';

export default function SystemSettings({ 
  settings, editMode, saving, toggleEdit, handleSave, 
  handleChange, setSettings, showStatus, getInputClass 
}) {

  const handleExperienceModeToggle = (mode) => {
    setSettings(prev => {
      let newExp = prev.yearsOfExperience;
      if (mode === 'auto' && prev.establishedYear) {
        const currentYear = new Date().getFullYear();
        newExp = Math.max(0, currentYear - parseInt(prev.establishedYear)).toString();
      }
      return { ...prev, experienceMode: mode, yearsOfExperience: newExp };
    });
  };

  const handleEstablishedYearChange = (e) => {
    const val = e.target.value;
    setSettings(prev => {
       let newExp = prev.yearsOfExperience;
       if (prev.experienceMode === 'auto' && val.length === 4 && !isNaN(val)) {
          const currentYear = new Date().getFullYear();
          newExp = Math.max(0, currentYear - parseInt(val)).toString();
       }
       return { ...prev, establishedYear: val, yearsOfExperience: newExp };
    });
  };

  const handleRatingChange = (e) => {
    let value = e.target.value;
    if (value === '') { 
      setSettings(prev => ({ ...prev, averageRating: value })); 
      return; 
    }
    if (!/^\d*\.?\d*$/.test(value)) return;
    
    let numValue = parseFloat(value);
    if (numValue > 5) { 
      showStatus('error', 'Rating cannot exceed 5'); 
      value = '5'; 
    }
    setSettings(prev => ({ ...prev, averageRating: value }));
  };

  const handleRatingBlur = (e) => {
      let value = parseFloat(e.target.value);
      if (isNaN(value)) return;
      
      if (value > 5) value = 5; 
      if (value < 0) value = 0;
      
      let formattedValue = Number.isInteger(value) ? value.toString() : value.toFixed(1);
      setSettings(prev => ({ ...prev, averageRating: formattedValue }));
  }

  return (
    <div className={`bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative pt-12 shadow-lg transition-colors duration-300 ${editMode ? 'bg-gray-50/50 border-[#9C8465]' : ''}`}>
      <div className="absolute -top-4 left-6 bg-[#1A1917] text-[#9C8465] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] shadow-[4px_4px_0px_rgba(156,132,101,1)]">
        System Preferences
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
           
           {/* Currency Symbol */}
           <div className="flex flex-col gap-1 w-full">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <DollarSign size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Currency Symbol
              </label>
              <div className="flex items-center gap-4 mt-2 w-full">
                <input 
                  name="currencySymbol" 
                  value={settings.currencySymbol || ''} 
                  onChange={handleChange} 
                  disabled={!editMode} 
                  type="text" 
                  maxLength="3" 
                  placeholder="e.g. $, €, £" 
                  className={`w-24 p-3 font-black text-xl text-center outline-none transition-all rounded-md border-2 uppercase ${editMode ? 'bg-white border-gray-200 focus:border-[#9C8465] text-[#1A1917]' : 'bg-transparent border-transparent text-[#1A1917]/70 cursor-not-allowed px-0'}`} 
                />
                <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Used in Pricing & Services
                </div>
              </div>
           </div>

           {/* Average Rating */}
           <div className="flex flex-col gap-1 w-full">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Star size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Average Rating
              </label>
              <div className="flex items-center gap-4 mt-2 w-full">
                <input 
                  name="averageRating" 
                  value={settings.averageRating || ''} 
                  onChange={handleRatingChange} 
                  onBlur={handleRatingBlur} 
                  disabled={!editMode} 
                  type="text" 
                  placeholder="e.g. 4.6" 
                  className={`w-24 p-3 font-black text-xl text-center outline-none transition-all rounded-md border-2 uppercase ${editMode ? 'bg-white border-gray-200 focus:border-[#9C8465] text-[#1A1917]' : 'bg-transparent border-transparent text-[#1A1917]/70 cursor-not-allowed px-0'}`} 
                />
                <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Displayed in Reviews Badge (Max 5.0)
                </div>
              </div>
           </div>
        </div>

        <hr className="border-dashed border-gray-200" />

        {/* Industry Experience Section */}
        <div className="flex flex-col gap-6 w-full">
           <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full">
             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
               <Award size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Industry Experience
             </label>
             <div className={`flex bg-gray-100 rounded-md p-1 border border-gray-200 shrink-0 ${!editMode && 'opacity-60 cursor-not-allowed'}`}>
                <button 
                  type="button" 
                  disabled={!editMode} 
                  onClick={() => handleExperienceModeToggle('manual')} 
                  className={`px-4 py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${settings.experienceMode === 'manual' ? 'bg-[#1A1917] text-[#9C8465] shadow-md' : 'text-gray-400 hover:text-[#1A1917]'}`}
                >
                  Manual Entry
                </button>
                <button 
                  type="button" 
                  disabled={!editMode} 
                  onClick={() => handleExperienceModeToggle('auto')} 
                  className={`px-4 py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${settings.experienceMode === 'auto' ? 'bg-[#1A1917] text-[#9C8465] shadow-md' : 'text-gray-400 hover:text-[#1A1917]'}`}
                >
                  Auto Calculate
                </button>
             </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mt-2">
             <div className="flex flex-col gap-1 w-full animate-in fade-in duration-300">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5 mb-1">
                  <CalendarDays size={12} /> Established Year
                </label>
                <input 
                  name="establishedYear" 
                  value={settings.establishedYear || ''} 
                  onChange={handleEstablishedYearChange} 
                  disabled={!editMode} 
                  type="number" 
                  placeholder="e.g. 2005" 
                  className={`${getInputClass(editMode)} w-full text-center md:text-left`} 
                />
                {settings.experienceMode === 'auto' && editMode && (
                  <span className="text-[9px] text-[#9C8465] font-bold uppercase mt-1">
                    Used to auto-calculate experience.
                  </span>
                )}
             </div>
             
             <div className="flex flex-col gap-1 w-full animate-in fade-in duration-300">
                <label className="text-[9px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5 mb-1">
                  <Award size={12} /> Years of Experience
                </label>
                <div className="relative w-full">
                   <input 
                     name="yearsOfExperience" 
                     value={settings.yearsOfExperience || ''} 
                     onChange={handleChange} 
                     disabled={!editMode || settings.experienceMode === 'auto'} 
                     type="number" 
                     placeholder="e.g. 15" 
                     className={`${getInputClass(editMode && settings.experienceMode === 'manual')} w-full text-center md:text-left ${settings.experienceMode === 'auto' ? 'bg-gray-100 text-gray-500 border-gray-200' : ''}`} 
                   />
                   {settings.experienceMode === 'auto' && (
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-gray-200 text-gray-500 text-[8px] font-black uppercase px-2 py-1 rounded">
                       Auto
                     </div>
                   )}
                </div>
             </div>
           </div>
        </div>

      </div>
    </div>
  );
}