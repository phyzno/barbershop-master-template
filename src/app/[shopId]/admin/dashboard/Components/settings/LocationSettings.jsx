import React from 'react';
import { Save, MapPin, Map, Edit3, Loader2 } from 'lucide-react';

export default function LocationSettings({ 
  settings, editMode, saving, toggleEdit, handleSave, 
  handleChange, getInputClass, setSettings 
}) {
  
  const handleMapLinkChange = (e) => {
    let val = e.target.value;
    
    // Automatically extract src URL if user pastes the entire iframe code
    if (val.includes('<iframe') && val.includes('src=')) {
      const match = val.match(/src="([^"]+)"/);
      if (match) val = match[1];
    }
    
    setSettings(prev => ({ ...prev, mapLink: val }));
  };

  return (
    <div className={`bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative pt-12 shadow-lg transition-colors duration-300 ${editMode ? 'bg-gray-50/50 border-[#9C8465]' : ''}`}>
      <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
        Location Data
      </div>
      
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button onClick={toggleEdit} className={`p-2 rounded-md transition-colors ${editMode ? 'bg-gray-200 text-[#1A1917]' : 'text-gray-400 hover:bg-gray-100 hover:text-[#9C8465]'}`}>
          <Edit3 size={18} />
        </button>
        <button onClick={handleSave} disabled={!editMode || saving} className={`p-2 rounded-md transition-all ${editMode ? 'bg-[#1A1917] text-white hover:bg-[#9C8465] shadow-md active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mt-10 sm:mt-8">
        
        {/* Physical Address */}
        <div className="flex flex-col gap-1 w-full md:col-span-2">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
             <MapPin size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Physical Address (Shows on Footer)
           </label>
           <input 
             name="address" 
             value={settings.address || ''} 
             onChange={handleChange} 
             disabled={!editMode} 
             type="text" 
             placeholder="e.g. 123 Vintage Street, New York, NY 10001" 
             className={`${getInputClass(editMode)} w-full`} 
           />
        </div>
        
        {/* Google Maps Link */}
        <div className="flex flex-col gap-1 w-full md:col-span-2">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
             <Map size={14} className={editMode ? "text-[#9C8465]" : "text-gray-400"} /> Google Maps Embed Link (For Map Visuals)
           </label>
           <textarea 
             rows="3" 
             name="mapLink" 
             value={settings.mapLink || ''} 
             onChange={handleMapLinkChange} 
             disabled={!editMode} 
             placeholder='Paste the full <iframe src="..."> code from Google Maps Embed section here...' 
             className={`${getInputClass(editMode)} w-full resize-none font-mono text-xs`} 
           />
           <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-widest">
             Go to Google Maps {">"} Search your shop {">"} Share {">"} Embed a map {">"} Copy HTML and paste it here.
           </p>
        </div>

      </div>
    </div>
  );
}