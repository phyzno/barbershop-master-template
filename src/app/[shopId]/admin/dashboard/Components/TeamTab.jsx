"use client";
import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Loader2, X, UserCircle, Edit3, UploadCloud, Link as LinkIcon, ChevronUp, ChevronDown } from 'lucide-react'; 
import { collection, onSnapshot, doc, serverTimestamp, writeBatch, updateDoc } from 'firebase/firestore';

// Import initialized db from central config
import { db } from '@/lib/firebase';

// Custom Instagram Icon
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

export default function TeamTab({ shopId, showStatus }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const triggerCacheClear = () => {
    fetch(`/api/revalidate?tag=shop-content-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Cache clear error:", err));
  };
  
  // Modal & Edit States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // Delete Confirmation States
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Active Card State for Touch Devices (Like iPad Pro)
  const [activeCardId, setActiveCardId] = useState(null);

  // Form Data
  const [formData, setFormData] = useState({ 
    name: '', 
    role: '', 
    instagram: '',
    reserveLink: '',
    priority: ''
  });

  // Hybrid Image States
  const [imageFile, setImageFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  // Hybrid Paste: Capture Ctrl+V Images
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      if (!isModalOpen) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            if (file.size > 2 * 1024 * 1024) {
              showStatus('error', 'Pasted image must be less than 2MB.');
              return;
            }
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setExternalUrl('');
            showStatus('success', 'Image pasted from clipboard!');
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [isModalOpen]);
  
  // 1. Fetch Team data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const teamRef = collection(db, 'shops', shopId, 'team');
    
    const unsubscribe = onSnapshot(teamRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      setMembers(data);
      setLoading(false);
    }, (error) => {
      console.error("Team Fetch Error:", error);
      setLoading(false);
      showStatus('error', 'Failed to load team data.');
    });

    return () => unsubscribe();
  }, [shopId, db]); // Included db in dependency array, though it's technically a constant

  // Handle clicking outside to reset active card on touch devices
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.team-card-wrapper')) {
         setActiveCardId(null);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Sort members by priority
  const sortedMembers = members.sort((a, b) => (a.priority || 999) - (b.priority || 999));

  // Image Handlers
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showStatus('error', 'Image size must be less than 2MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); 
      setExternalUrl('');
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setExternalUrl(url);
    setImagePreview(url);
    setImageFile(null);
  };

  // Modal Open Handlers
  const handleOpenAddModal = () => {
    setEditId(null);
    setFormData({
      name: '',
      role: '',
      instagram: '',
      reserveLink: '',
      priority: sortedMembers.length + 1
    });
    setImageFile(null);
    setExternalUrl('');
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditId(item.id);
    setFormData({
      name: item.name || '',
      role: item.role || '',
      instagram: item.socials?.instagram !== "#" ? item.socials?.instagram : '',
      reserveLink: item.reserveLink || '',
      priority: item.priority || ''
    });
    setImagePreview(item.image || null);
    setExternalUrl('');
    setImageFile(null);
    setIsModalOpen(true);
  };

  // 2. Form Submit (Add & Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.role || (!imageFile && !externalUrl && !imagePreview)) {
      showStatus('error', 'Please provide name, role, and a portrait image.');
      return;
    }

    setIsSubmitting(true);

    try {
      let finalImageUrl = imagePreview; 
      let finalPublicId = editId ? members.find(m => m.id === editId)?.imgPublicId || null : null;

      // 1. Cloudinary Upload (If new file is selected/pasted)
      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: base64Image,
            folder: `shops/${shopId}/team` // অটোমেটিক ফোল্ডার ট্রি তৈরি হবে
          })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id; // ডিলিট করার জন্য আইডি সেভ রাখা

        // Background Cleanup: If editing and replacing an old image, delete the old one!
        const oldMember = members.find(m => m.id === editId);
        if (oldMember && oldMember.imgPublicId && oldMember.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldMember.imgPublicId })
          }).catch(err => console.log("Silent old image cleanup failed", err));
        }
        
      } else if (externalUrl && externalUrl !== imagePreview) {
        finalImageUrl = externalUrl;
        finalPublicId = null; // এক্সটার্নাল URL এর কোনো Public ID নেই
      }

      let insertIndex = parseInt(formData.priority, 10);
      if (isNaN(insertIndex) || insertIndex < 1) {
        insertIndex = editId ? (formData.priority || sortedMembers.length) : sortedMembers.length + 1;
      }

      const teamRef = collection(db, 'shops', shopId, 'team');

      if (editId) {
        // Update
        const docRef = doc(db, 'shops', shopId, 'team', editId);
        await updateDoc(docRef, {
          name: formData.name,
          role: formData.role,
          image: finalImageUrl || '',
          imgPublicId: finalPublicId || null,
          priority: insertIndex,
          reserveLink: formData.reserveLink || "",
          socials: { 
            instagram: formData.instagram || "#" 
          }
        });
        showStatus('success', 'Member details updated successfully!');
        triggerCacheClear();
      } else {
        // Add
        const batch = writeBatch(db);
        const newDocRef = doc(teamRef);

        batch.set(newDocRef, {
          name: formData.name,
          role: formData.role,
          image: finalImageUrl || '',
          imgPublicId: finalPublicId || null,
          priority: insertIndex,
          reserveLink: formData.reserveLink || "",
          socials: { 
            instagram: formData.instagram || "#" 
          },
          createdAt: serverTimestamp()
        });

        // Shift others down
        sortedMembers.forEach((item, idx) => {
          let currentPrio = item.priority || (idx + 1);
          if (currentPrio >= insertIndex) {
            const itemRef = doc(db, 'shops', shopId, 'team', item.id);
            batch.update(itemRef, { priority: currentPrio + 1 });
          }
        });

        await batch.commit();
        showStatus('success', 'New artisan joined the crew!');
        triggerCacheClear();
      }

      setIsModalOpen(false);
    } catch (e) { 
      showStatus('error', 'Failed to save member details.');
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Custom Delete Handler
  const handleDeleteClick = (id) => {
    setDeleteConfirmId(id);
    setActiveCardId(null);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const itemToDelete = members.find(m => m.id === deleteConfirmId);
      
      const batch = writeBatch(db);
      const itemRef = doc(db, 'shops', shopId, 'team', deleteConfirmId);
      batch.delete(itemRef);
      await batch.commit();
      
      // Background Cleanup: Delete from Cloudinary silently
      if (itemToDelete && itemToDelete.imgPublicId) {
        fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: itemToDelete.imgPublicId })
        }).catch(err => console.log("Silent image cleanup failed", err));
      }

      showStatus('success', 'Member removed successfully.');
      triggerCacheClear();
    } catch (e) {
      showStatus('error', 'Failed to remove member.');
      console.error(e);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  // 4. Priority Order Updater
  const updateTeamOrder = async (newOrderedArray) => {
    const batch = writeBatch(db);
    let hasChanges = false;

    newOrderedArray.forEach((item, index) => {
      const expectedPriority = index + 1;
      if (item.priority !== expectedPriority) {
        hasChanges = true;
        const itemRef = doc(db, 'shops', shopId, 'team', item.id);
        batch.update(itemRef, { priority: expectedPriority });
      }
    });

    if (hasChanges) {
      try {
        await batch.commit();
        showStatus('success', 'Team order updated!');
        triggerCacheClear();
      } catch (error) {
        showStatus('error', 'Failed to save new order.');
      }
    }
  };

  const moveItem = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === sortedMembers.length - 1) return;
    
    const newOrder = [...sortedMembers];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    updateTeamOrder(newOrder);
  };

  const handleCardClick = (id, e) => {
    if (e.target.closest('button')) return;
    if (activeCardId === id) {
        setActiveCardId(null); 
    } else {
        setActiveCardId(id); 
    }
  };


  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-4" />
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Elite Crew...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white border-[10px] border-[#1A1917] p-8 shadow-xl gap-6">
        <div className="text-center md:text-left">
          <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-2">Team Management</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
            Manage your master barbers and stylists
          </p>
        </div>
        <button 
          onClick={handleOpenAddModal} 
          className="w-full md:w-auto bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-[#9C8465] transition-all active:scale-95 shadow-2xl"
        >
          <Plus size={18} /> Add Artisan
        </button>
      </div>

      {/* Team Grid - lg:grid-cols-3 xl:grid-cols-4 for better iPad Pro spacing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-10">
        {sortedMembers.length === 0 ? (
          <div className="col-span-full bg-white border-4 border-dashed border-[#1A1917]/10 p-20 text-center rounded-2xl flex flex-col items-center">
             <Users size={48} className="text-gray-200 mb-4" />
             <p className="font-bold uppercase tracking-widest text-xs text-gray-400">No team members registered yet.</p>
             <button 
               onClick={handleOpenAddModal}
               className="mt-6 text-[#9C8465] font-bold text-xs uppercase tracking-widest border-b-2 border-[#9C8465] pb-1 hover:text-[#1A1917] hover:border-[#1A1917] transition-colors"
             >
               Add Your First Member
             </button>
          </div>
        ) : (
          sortedMembers.map((member, index) => (
            <div 
              key={member.id} 
              tabIndex="0" // Mobile focus/touch support
              className="team-card-wrapper group relative bg-[#1A1917] rounded-[32px] overflow-hidden border-[6px] border-[#1A1917] shadow-lg transition-transform duration-500 hover:-translate-y-2 focus-within:-translate-y-2 focus:-translate-y-2 outline-none flex flex-col"
            >
              
              <div className="aspect-[3/4] relative overflow-hidden">
                {/* Image - Colorizes on Hover/Focus */}
                <img 
                  src={member.image} 
                  alt={member.name} 
                  className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-focus:grayscale-0 group-focus-within:grayscale-0 group-hover:scale-105 group-focus:scale-105 group-focus-within:scale-105" 
                />
                
                {/* Index & Reorder Controls (Top Left) - Appears on Hover/Focus now */}
                <div className="absolute top-4 left-4 z-20 flex flex-col items-center bg-black/60 backdrop-blur-md rounded-lg p-2 border border-white/10 opacity-0 group-hover:opacity-100 group-focus:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 shadow-md">
                  <span className="text-[#F4F4F4] text-[9px] font-black uppercase tracking-widest mb-1.5">Idx {index + 1}</span>
                  <div className="flex flex-row items-center bg-white/10 rounded-sm border border-white/5">
                    <button onClick={(e) => { e.stopPropagation(); moveItem(index, 'up'); }} disabled={index === 0} className={`p-1.5 transition-colors ${index === 0 ? 'text-white/20' : 'text-white/80 hover:bg-white/20 hover:text-white rounded-l-sm'}`}>
                      <ChevronUp size={14} />
                    </button>
                    <div className="w-px h-3 bg-white/20"></div>
                    <button onClick={(e) => { e.stopPropagation(); moveItem(index, 'down'); }} disabled={index === sortedMembers.length - 1} className={`p-1.5 transition-colors ${index === sortedMembers.length - 1 ? 'text-white/20' : 'text-white/80 hover:bg-white/20 hover:text-white rounded-r-sm'}`}>
                      <ChevronDown size={14} />
                    </button>
                  </div>
                </div>

                {/* Actions (Edit / Delete - Top Right) - Appears on Hover/Focus */}
                <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenEditModal(member); }} 
                    className="p-3 bg-white text-[#1A1917] rounded-full shadow-xl hover:bg-[#9C8465] hover:text-white transition-all active:scale-90"
                    title="Edit Member"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteClick(member.id); }} 
                    className="p-3 bg-red-600 text-white rounded-full shadow-xl hover:bg-red-700 transition-all active:scale-90"
                    title="Remove Member"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                {/* Bottom Info Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1917]/90 via-[#1A1917]/20 to-transparent flex flex-col justify-end p-6 z-10 pointer-events-none">
                  <div className="translate-y-4 group-hover:translate-y-0 group-focus:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-500">
                    <span className="text-[#9C8465] text-[9px] font-black uppercase tracking-widest block mb-1">
                      {member.role}
                    </span>
                    <h4 className="text-white font-black uppercase tracking-tighter text-base mb-3">
                      {member.name}
                    </h4>
                    
                    {/* Social Link Indicator */}
                    {member.socials?.instagram && member.socials.instagram !== "#" && (
                      <div className="flex items-center gap-2 text-[#9C8465]/70 group-hover:text-[#9C8465] group-focus:text-[#9C8465] group-focus-within:text-[#9C8465] transition-colors">
                        <InstagramIcon size={12} />
                        <span className="text-[9px] font-bold uppercase tracking-widest">Linked</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pro Tip */}
      <div className="p-6 bg-[#1A1917]/5 border-l-4 border-[#9C8465] rounded-sm">
         <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A1917]/50 leading-relaxed italic">
           Tip: Use high-quality portrait images (preferably 600x800px) to maintain a premium look on the main website's Team section.
         </p>
      </div>

      {/* Add / Edit Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300">
            
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
               <div className="flex items-center gap-3">
                 <UserCircle size={24} className="text-[#9C8465]" />
                 <h2 className="font-black uppercase text-xl text-[#1A1917] tracking-tighter">
                   {editId ? 'Edit Artisan' : 'Add Artisan'}
                 </h2>
               </div>
               <button 
                 onClick={() => !isSubmitting && setIsModalOpen(false)}
                 className="p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors shrink-0"
                 disabled={isSubmitting}
               >
                 <X size={20} />
               </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="teamForm" onSubmit={handleSubmit} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Full Name</label>
                    <input 
                      required
                      placeholder="e.g. Thomas Shelby" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})} 
                      className="w-full border-b-2 border-gray-200 py-2 outline-none focus:border-[#9C8465] font-bold text-sm text-[#1A1917] transition-colors bg-transparent" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Serial Index</label>
                    <input 
                      type="number" 
                      min="1" 
                      value={formData.priority} 
                      onChange={e => setFormData({...formData, priority: e.target.value})} 
                      placeholder="e.g. 1" 
                      className="w-full border-b-2 border-gray-200 py-2 outline-none focus:border-[#9C8465] font-bold text-sm text-[#1A1917] transition-colors bg-transparent" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Professional Role</label>
                    <input 
                      required
                      placeholder="e.g. Senior Stylist" 
                      value={formData.role} 
                      onChange={e => setFormData({...formData, role: e.target.value})} 
                      className="w-full border-b-2 border-gray-200 py-2 outline-none focus:border-[#9C8465] font-bold text-sm text-[#1A1917] transition-colors bg-transparent" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] flex items-center gap-2">
                      <InstagramIcon size={12} /> Instagram Link (Optional)
                    </label>
                    <input 
                      placeholder="https://instagram.com/username" 
                      value={formData.instagram} 
                      onChange={e => setFormData({...formData, instagram: e.target.value})} 
                      className="w-full border-b-2 border-gray-200 py-2 outline-none focus:border-[#9C8465] font-medium text-sm text-[#1A1917] transition-colors bg-transparent" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] flex items-center gap-2">
                      <LinkIcon size={12} /> Booking Link (Optional)
                    </label>
                    <input 
                      placeholder="https://example.com/book-appointment" 
                      value={formData.reserveLink} 
                      onChange={e => setFormData({...formData, reserveLink: e.target.value})} 
                      className="w-full border-b-2 border-gray-200 py-2 outline-none focus:border-[#9C8465] font-medium text-sm text-[#1A1917] transition-colors bg-transparent" 
                    />
                  </div>
                </div>

                {/* Hybrid Image Area */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Portrait Image</label>
                  <div className="relative border-2 border-dashed border-gray-300 hover:border-[#9C8465] p-6 text-center bg-gray-50 transition-colors cursor-pointer group min-h-[160px] flex flex-col items-center justify-center rounded-lg">
                    {imagePreview ? (
                      <div className="absolute inset-0 w-full h-full p-2">
                        <img src={imagePreview} className="w-full h-full object-contain rounded opacity-90" alt="Preview" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded">
                            <span className="bg-[#1A1917] text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest">Change Image</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <UploadCloud size={28} className="mx-auto mb-2 text-gray-400 group-hover:text-[#9C8465] transition-colors" />
                        <p className="text-[10px] font-bold uppercase text-gray-500 group-hover:text-[#9C8465] transition-colors">Click or drag portrait here<br/><span className="text-[9px] font-normal normal-case opacity-70">JPG, PNG (Max 2MB)</span></p>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  </div>

                  <div className="flex items-center gap-4 my-4">
                    <div className="h-px bg-gray-200 flex-1"></div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">OR</span>
                    <div className="h-px bg-gray-200 flex-1"></div>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <LinkIcon size={14} className="text-gray-400" />
                    </div>
                    <input 
                      type="url" 
                      value={externalUrl} 
                      onChange={handleUrlChange} 
                      placeholder="Paste direct image URL here..." 
                      className="w-full p-3 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-md" 
                    />
                  </div>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">
               <button 
                 type="button" 
                 onClick={() => setIsModalOpen(false)} 
                 disabled={isSubmitting} 
                 className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] transition-colors disabled:opacity-50"
               >
                 Cancel
               </button>
               <button 
                 type="submit" 
                 form="teamForm" 
                 disabled={isSubmitting} 
                 className="bg-[#1A1917] text-white px-8 py-3 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50"
               >
                 {isSubmitting ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editId ? 'Update Artisan' : 'Save Artisan')}
               </button>
            </div>

          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm border-[8px] border-[#1A1917] p-8 shadow-2xl text-center animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="overflow-y-auto">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shrink-0">
                <Trash2 size={24} />
              </div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Remove Artisan?</h2>
              <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed">This action cannot be undone. It will permanently remove this member from the team.</p>
            </div>
            <div className="flex gap-4 shrink-0">
              <button onClick={() => setDeleteConfirmId(null)} disabled={isDeleting} className="flex-1 py-4 font-bold uppercase tracking-widest text-[10px] bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={confirmDelete} disabled={isDeleting} className="flex-1 py-4 font-black uppercase tracking-widest text-[10px] bg-red-600 text-white hover:bg-red-700 shadow-lg active:scale-95 transition-all disabled:opacity-50 flex justify-center items-center gap-2">
                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : 'Yes, Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}