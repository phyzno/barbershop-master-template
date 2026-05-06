import React from 'react';
import { Save, Edit3, Trash2, Plus, ChevronDown, Loader2 } from 'lucide-react';

const DAYS_SINGLE = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const DAYS_SHORT = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const HOURS = ["01","02","03","04","05","06","07","08","09","10","11","12"];
const MINS = ["00","15","30","45"];

export default function ScheduleSettings({ 
  settings, editMode, saving, toggleEdit, handleSave, 
  setSettings, getSmallSelectClass 
}) {
  
  const addSchedule = () => {
    setSettings(prev => ({ 
      ...prev, 
      operatingHours: [
        ...(prev.operatingHours || []), 
        { 
          type: 'range', startDay: 'MON', endDay: 'FRI', singleDay: 'SATURDAY', 
          isClosed: false, openHour: '10', openMin: '00', openAmPm: 'AM', 
          closeHour: '09', closeMin: '00', closeAmPm: 'PM' 
        }
      ] 
    }));
  };

  const removeSchedule = (index) => {
    setSettings(prev => ({ 
      ...prev, 
      operatingHours: prev.operatingHours.filter((_, i) => i !== index) 
    }));
  };

  const handleScheduleChange = (index, field, value) => {
    setSettings(prev => { 
      const newSchedule = [...prev.operatingHours]; 
      newSchedule[index][field] = value; 
      return { ...prev, operatingHours: newSchedule }; 
    });
  };

  return (
    <div className={`bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative shadow-lg transition-colors duration-300 ${editMode ? 'bg-gray-50/50 border-[#9C8465]' : ''}`}>
      <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
        Schedule Management
      </div>
      
      <div className="absolute top-6 right-6 flex items-center gap-2 z-10">
        <button onClick={toggleEdit} className={`p-2 rounded-md transition-colors ${editMode ? 'bg-gray-200 text-[#1A1917]' : 'text-gray-400 hover:bg-gray-100 hover:text-[#9C8465]'}`}>
          <Edit3 size={18} />
        </button>
        <button onClick={handleSave} disabled={!editMode || saving} className={`p-2 rounded-md transition-all ${editMode ? 'bg-[#1A1917] text-white hover:bg-[#9C8465] shadow-md active:scale-95' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
        </button>
      </div>
      
      <div className="flex flex-col gap-6 mt-12 sm:mt-10 w-full">
        <div className="flex flex-col gap-4">
          
          {settings.operatingHours && settings.operatingHours.map((schedule, index) => (
            <div key={index} className={`relative flex flex-col xl:flex-row gap-6 p-5 rounded-lg border-2 transition-colors duration-300 ${editMode ? 'bg-white border-gray-200 shadow-sm' : 'bg-transparent border-[#1A1917]/5'}`}>
              
              {editMode && (
                <button type="button" onClick={() => removeSchedule(index)} className="absolute -top-3 -right-3 w-8 h-8 flex items-center justify-center bg-red-100 text-red-500 rounded-full shadow-md hover:bg-red-500 hover:text-white transition-all active:scale-90 z-10">
                  <Trash2 size={14} />
                </button>
              )}
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 xl:w-[45%]">
                 <div className={`flex bg-gray-100 rounded-md p-1 border border-gray-200 shrink-0 ${!editMode && 'opacity-60 cursor-not-allowed'}`}>
                    <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'type', 'single')} className={`px-3 sm:px-4 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${schedule.type === 'single' ? 'bg-[#1A1917] text-[#9C8465] shadow-md' : 'text-gray-400 hover:text-[#1A1917]'}`}>Single</button>
                    <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'type', 'range')} className={`px-3 sm:px-4 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${schedule.type === 'range' ? 'bg-[#1A1917] text-[#9C8465] shadow-md' : 'text-gray-400 hover:text-[#1A1917]'}`}>Range</button>
                 </div>
                 
                 <div className="flex items-center gap-2 w-full">
                    {schedule.type === 'single' ? (
                       <div className="relative w-full">
                         <select value={schedule.singleDay} onChange={(e) => handleScheduleChange(index, 'singleDay', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} w-full pr-8 uppercase tracking-widest`}>
                           {DAYS_SINGLE.map(d => <option key={d} value={d}>{d}</option>)}
                         </select>
                         <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${editMode ? 'text-[#9C8465]' : 'text-gray-300'}`} />
                       </div>
                    ) : (
                       <div className="flex items-center gap-2 w-full">
                         <div className="relative flex-1">
                           <select value={schedule.startDay} onChange={(e) => handleScheduleChange(index, 'startDay', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} w-full px-1 uppercase tracking-widest`}>
                             {DAYS_SHORT.map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                         </div>
                         <span className="font-black text-gray-400">—</span>
                         <div className="relative flex-1">
                           <select value={schedule.endDay} onChange={(e) => handleScheduleChange(index, 'endDay', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} w-full px-1 uppercase tracking-widest`}>
                             {DAYS_SHORT.map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                         </div>
                       </div>
                    )}
                 </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 xl:w-[55%] pt-4 xl:pt-0 border-t-2 border-dashed border-gray-200 xl:border-t-0 xl:border-l-2 xl:pl-6">
                 <div className="relative shrink-0 w-full sm:w-auto">
                    <select value={schedule.isClosed ? 'closed' : 'open'} onChange={(e) => handleScheduleChange(index, 'isClosed', e.target.value === 'closed')} disabled={!editMode} className={`${getSmallSelectClass(editMode)} pl-3 pr-8 w-full sm:w-auto uppercase tracking-widest text-[10px] ${schedule.isClosed ? '!bg-red-50 !text-red-600 !border-red-200' : '!bg-green-50 !text-green-700 !border-green-200'}`}>
                      <option value="open">Open</option>
                      <option value="closed">Closed / Off</option>
                    </select>
                    <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${schedule.isClosed ? 'text-red-400' : 'text-green-600'}`} />
                 </div>
                 
                 {!schedule.isClosed && (
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full">
                       <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-md border border-gray-200 shrink-0">
                          <select value={schedule.openHour} onChange={(e) => handleScheduleChange(index, 'openHour', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} !p-1 !bg-transparent border-none`}>
                            {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                          </select>
                          <span className="font-black text-gray-400">:</span>
                          <select value={schedule.openMin} onChange={(e) => handleScheduleChange(index, 'openMin', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} !p-1 !bg-transparent border-none`}>
                            {MINS.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                          <div className={`flex bg-gray-200/60 rounded p-0.5 border border-gray-200 shrink-0 ml-1 ${!editMode && 'opacity-70 cursor-not-allowed'}`}>
                            <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'openAmPm', 'AM')} className={`px-1.5 py-1 text-[9px] font-black rounded-sm transition-all ${schedule.openAmPm === 'AM' ? 'bg-white text-[#9C8465] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>AM</button>
                            <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'openAmPm', 'PM')} className={`px-1.5 py-1 text-[9px] font-black rounded-sm transition-all ${schedule.openAmPm === 'PM' ? 'bg-white text-[#9C8465] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>PM</button>
                          </div>
                       </div>
                       <span className="font-black text-gray-300">-</span>
                       <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-md border border-gray-200 shrink-0">
                          <select value={schedule.closeHour} onChange={(e) => handleScheduleChange(index, 'closeHour', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} !p-1 !bg-transparent border-none`}>
                            {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                          </select>
                          <span className="font-black text-gray-400">:</span>
                          <select value={schedule.closeMin} onChange={(e) => handleScheduleChange(index, 'closeMin', e.target.value)} disabled={!editMode} className={`${getSmallSelectClass(editMode)} !p-1 !bg-transparent border-none`}>
                            {MINS.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                          <div className={`flex bg-gray-200/60 rounded p-0.5 border border-gray-200 shrink-0 ml-1 ${!editMode && 'opacity-70 cursor-not-allowed'}`}>
                            <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'closeAmPm', 'AM')} className={`px-1.5 py-1 text-[9px] font-black rounded-sm transition-all ${schedule.closeAmPm === 'AM' ? 'bg-white text-[#9C8465] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>AM</button>
                            <button type="button" disabled={!editMode} onClick={() => handleScheduleChange(index, 'closeAmPm', 'PM')} className={`px-1.5 py-1 text-[9px] font-black rounded-sm transition-all ${schedule.closeAmPm === 'PM' ? 'bg-white text-[#9C8465] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>PM</button>
                          </div>
                       </div>
                    </div>
                 )}
              </div>
            </div>
          ))}
          
          {editMode && (
            <button type="button" onClick={addSchedule} className="w-fit flex items-center gap-2 px-6 py-4 bg-[#1A1917]/5 border border-[#1A1917]/10 border-dashed text-[#1A1917] hover:bg-[#9C8465] hover:text-white hover:border-[#9C8465] rounded-md font-bold uppercase tracking-widest text-[10px] transition-all mt-2 active:scale-95">
              <Plus size={14} /> Add Schedule Block
            </button>
          )}
          
          {(!settings.operatingHours || settings.operatingHours.length === 0) && !editMode && (
            <p className="text-xs font-medium italic text-gray-400">No schedule blocks configured.</p>
          )}

        </div>
      </div>
    </div>
  );
}