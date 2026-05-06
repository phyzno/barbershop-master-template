import React, { useState, useEffect } from 'react';
import { Save, Edit3, Trash2, Plus, ChevronDown, UploadCloud, Image as ImageIcon, Loader2 } from 'lucide-react';

const InstagramIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

export default function SocialSettings({ 
  shopId, 
  settings, editMode, saving, toggleEdit, handleSave, 
  handleChange, setSettings, showStatus, uploadingIconIdx, 
  setUploadingIconIdx, getInputClass 
}) {

  const [isLocalSaving, setIsLocalSaving] = useState(false);

  const handleOtherSocialChange = (index, field, value) => {
    setSettings(prev => { 
      const newSocials = [...prev.otherSocials]; 
      newSocials[index][field] = value; 
      
      if (field === 'platform' && value !== 'custom') {
        delete newSocials[index].iconUrl; 
      }
      return { ...prev, otherSocials: newSocials }; 
    });
  };

  const addOtherSocial = () => {
    setSettings(prev => ({ 
      ...prev, 
      otherSocials: [...(prev.otherSocials || []), { platform: 'facebook', url: '' }] 
    }));
  };

  const removeOtherSocial = (index) => {
    setSettings(prev => {
      const socialToRemove = prev.otherSocials[index];
      
      // Background Cloudinary Cleanup if an uploaded image is removed
      if (socialToRemove && socialToRemove.iconPublicId) {
        fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: socialToRemove.iconPublicId })
        }).catch(err => console.log("Silent icon cleanup failed"));
      }

      return { 
        ...prev, 
        otherSocials: prev.otherSocials.filter((_, i) => i !== index) 
      };
    });
  };
  
  // Smart Paste Handler (Only modifies existing specific index)
  const handlePasteImage = async (file, specificIndex) => {
    if (file.size > 1024 * 1024) { 
      showStatus('error', 'Icon size must be less than 1MB.'); 
      return; 
    }
    
    try {
      const base64 = await fileToBase64(file);
      
      setSettings(prev => {
        const newSocials = [...(prev.otherSocials || [])];
        
        if (specificIndex !== null && newSocials[specificIndex]) {
          const currentBlock = newSocials[specificIndex];
          
          if (currentBlock.iconPublicId && !currentBlock.pendingDeletePublicId) {
            currentBlock.pendingDeletePublicId = currentBlock.iconPublicId; 
          }
          currentBlock.iconUrl = base64;
        }
        
        return { ...prev, otherSocials: newSocials };
      });
    } catch (e) {
      console.error(e);
      showStatus('error', 'Failed to read image.');
    }
  };

  // Global Magic Paste (Ctrl+V)
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      if (!editMode) return; 
      
      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          
          // Let inline specific paste input handle it if focused
          if (e.target.tagName === 'INPUT' && e.target.placeholder && e.target.placeholder.includes('Paste Image')) {
              return; 
          }
          
          // STRICT MAGNET LOGIC: Find if there's an explicit 'custom' block visible
          const customIndex = settings.otherSocials?.findIndex(s => s.platform === 'custom');
          
          if (customIndex !== -1) {
            e.preventDefault();
            const file = items[i].getAsFile();
            if (file) {
              handlePasteImage(file, customIndex); // Send directly to the active custom block
            }
          }
          // If customIndex === -1 (no custom block is explicitly open), do NOTHING.
          break;
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [editMode, settings.otherSocials]);

  // Intercept Save Button to Upload Images First
  const handleInterceptSave = async () => {
    setIsLocalSaving(true);
    try {
      let currentSocials = [...(settings.otherSocials || [])];
      let requiresUpdate = false;
      let cleanupPromises = [];

      for (let i = 0; i < currentSocials.length; i++) {
        const social = currentSocials[i];
        
        if (social.platform === 'custom' && social.iconUrl && social.iconUrl.startsWith('data:image')) {
          setUploadingIconIdx(i);
          
          const targetFolder = shopId ? `shops/${shopId}/settings/icons` : `settings/icons`;
          
          const res = await fetch('/api/cloudinary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file: social.iconUrl, folder: targetFolder })
          });
          const data = await res.json();
          
          if (data.success) {
            if (social.pendingDeletePublicId) {
              cleanupPromises.push(
                fetch('/api/cloudinary', {
                  method: 'DELETE',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ public_id: social.pendingDeletePublicId })
                })
              );
              delete social.pendingDeletePublicId;
            }
            
            currentSocials[i].iconUrl = data.url;
            currentSocials[i].iconPublicId = data.public_id;
            requiresUpdate = true;
          }
          setUploadingIconIdx(null);
        }
      }

      Promise.all(cleanupPromises).catch(e => console.log(e));

      if (requiresUpdate) {
        setSettings(prev => ({ ...prev, otherSocials: currentSocials }));
        setTimeout(() => {
          handleSave();
          setIsLocalSaving(false);
        }, 150);
      } else {
        handleSave();
        setIsLocalSaving(false);
      }

    } catch (err) {
      console.error(err);
      showStatus('error', 'Failed to upload icons before saving.');
      setIsLocalSaving(false);
      setUploadingIconIdx(null);
    }
  };

  return (
    <div className={`bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative pt-12 shadow-lg transition-colors duration-300 ${editMode ? 'bg-gray-50/50 border-[#9C8465]' : ''}`}>
      <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
        Social Presence
      </div>
      
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <button onClick={toggleEdit} className={`p-2 rounded-md transition-colors ${editMode ? 'bg-gray-200 text-[#1A1917]' : 'text-gray-400 hover:bg-gray-100 hover:text-[#9C8465]'}`}>
          <Edit3 size={18} />
        </button>
        <button onClick={handleInterceptSave} disabled={!editMode || saving || isLocalSaving} className={`p-2 rounded-md transition-all ${editMode ? 'bg-[#1A1917] text-white hover:bg-[#9C8465] shadow-md active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
          {saving || isLocalSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        </button>
      </div>
      
      <div className="flex flex-col gap-6 w-full mt-10 sm:mt-8">
        <div className="flex flex-col gap-1 w-full md:w-2/3">
           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
             <InstagramIcon size={14} className={editMode ? "text-[#E4405F]" : "text-gray-400"} /> Instagram Link (Mandatory)
           </label>
           <input 
             name="instagram" 
             value={settings.instagram || ''} 
             onChange={handleChange} 
             disabled={!editMode} 
             type="url" 
             placeholder="https://instagram.com/yourshop" 
             className={`${getInputClass(editMode)} w-full`} 
           />
        </div>

        <hr className="border-dashed border-gray-200" />
        
        <div className="flex flex-col gap-5 w-full">
          <label className="text-[10px] font-black uppercase tracking-widest text-[#1A1917] flex items-center gap-2">
            Additional Platforms
          </label>
          
          {settings.otherSocials && settings.otherSocials.map((social, index) => (
            <div key={index} className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-300 w-full">
              
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full">
                <div className="w-full md:w-1/3 relative shrink-0 mt-1 md:mt-0">
                    <select 
                      value={social.platform} 
                      onChange={(e) => handleOtherSocialChange(index, 'platform', e.target.value)} 
                      disabled={!editMode} 
                      className={`${getInputClass(editMode)} w-full appearance-none pr-8 cursor-pointer uppercase tracking-wider text-xs h-[52px]`}
                    >
                      <option value="facebook">Facebook</option>
                      <option value="youtube">YouTube</option>
                      <option value="twitter">X (Twitter)</option>
                      <option value="tiktok">TikTok</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="pinterest">Pinterest</option>
                      <option value="custom">Custom Platform</option>
                    </select>
                    <ChevronDown size={16} className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${editMode ? 'text-[#9C8465]' : 'text-gray-300'}`} />
                </div>
                
                <div className="w-full md:w-2/3 flex items-center gap-3">
                    <input 
                      type="url" 
                      value={social.url || ''} 
                      onChange={(e) => handleOtherSocialChange(index, 'url', e.target.value)} 
                      disabled={!editMode} 
                      placeholder={social.platform === 'custom' ? "https://your-custom-link.com" : `https://${social.platform}.com/...`} 
                      className={`${getInputClass(editMode)} w-full h-[52px]`} 
                    />
                    
                    {editMode && (
                      <button 
                        type="button" 
                        onClick={() => removeOtherSocial(index)} 
                        title="Remove Platform" 
                        className="w-[52px] h-[52px] flex items-center justify-center bg-red-50 text-red-400 hover:text-white hover:bg-red-500 rounded-md transition-colors shrink-0 shadow-sm active:scale-90"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                </div>
              </div>
              
              {social.platform === 'custom' && (
                  <div className="w-full md:w-2/3 md:ml-auto animate-in fade-in slide-in-from-top-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-2">
                        Platform Icon (PNG/SVG)
                      </label>
                      <div className="flex items-center gap-2 sm:gap-3 w-full">
                          
                          <div className="hidden sm:flex w-[52px] h-[52px] rounded-md border-2 border-gray-200 items-center justify-center shrink-0 shadow-sm overflow-hidden checkerboard-bg">
                             {social.iconUrl ? (
                               social.iconUrl.trim().startsWith('<svg') ? (
                                 <div className="w-8 h-8 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: social.iconUrl }} />
                               ) : (
                                 <img src={social.iconUrl} className="w-8 h-8 object-contain" alt="icon" />
                               )
                             ) : (
                               <ImageIcon size={20} className="text-gray-400 mix-blend-difference" />
                             )}
                          </div>
                          
                          <input 
                            type="text" 
                            value={social.iconUrl || ''} 
                            onChange={(e) => handleOtherSocialChange(index, 'iconUrl', e.target.value)} 
                            onPaste={(e) => { 
                              const items = e.clipboardData?.items; 
                              if (!items) return; 
                              for (let i = 0; i < items.length; i++) { 
                                if (items[i].type.indexOf('image') !== -1) { 
                                  e.preventDefault(); 
                                  const file = items[i].getAsFile(); 
                                  handlePasteImage(file, index); 
                                  break; 
                                } 
                              } 
                            }} 
                            disabled={!editMode} 
                            placeholder="Paste Image URL, SVG Code, or Paste Image directly..." 
                            className={`${getInputClass(editMode)} flex-1 min-w-0 h-[52px]`} 
                          />
                          
                          {editMode && (
                              <>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 shrink-0 hidden sm:block">OR</span>
                                  <label className="shrink-0 flex items-center justify-center w-[52px] h-[52px] bg-[#1A1917] text-white rounded-md shadow-md cursor-pointer hover:bg-[#9C8465] transition-colors active:scale-95" title="Upload Icon">
                                      {uploadingIconIdx === index ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
                                      <input 
                                        type="file" 
                                        accept="image/png, image/svg+xml" 
                                        className="hidden" 
                                        onChange={(e) => handlePasteImage(e.target.files[0], index)} 
                                      />
                                  </label>
                              </>
                          )}
                      </div>
                      
                      {editMode && (
                        <p className="text-[9px] font-bold text-gray-400 mt-2 uppercase tracking-widest">
                          Copy Image/SVG directly from: <a href="https://www.svgrepo.com/" target="_blank" rel="noreferrer" className="text-[#9C8465] hover:underline">SVGREPO</a>, <a href="https://iconify.design/" target="_blank" rel="noreferrer" className="text-[#9C8465] hover:underline">ICONIFY</a>, <a href="https://www.flaticon.com/" target="_blank" rel="noreferrer" className="text-[#9C8465] hover:underline">FLATICON</a>
                        </p>
                      )}
                  </div>
              )}
            </div>
          ))}
          
          {editMode && (
            <button type="button" onClick={addOtherSocial} className="w-fit flex items-center gap-2 px-6 py-4 bg-[#1A1917]/5 border border-[#1A1917]/10 border-dashed text-[#1A1917] hover:bg-[#9C8465] hover:text-white hover:border-[#9C8465] rounded-md font-bold uppercase tracking-widest text-[10px] transition-all mt-2 active:scale-95">
              <Plus size={14} /> Add Social Platform
            </button>
          )}
          
          {(!settings.otherSocials || settings.otherSocials.length === 0) && !editMode && (
            <p className="text-xs font-medium italic text-gray-400">No additional links configured.</p>
          )}
        </div>
      </div>
    </div>
  );
}