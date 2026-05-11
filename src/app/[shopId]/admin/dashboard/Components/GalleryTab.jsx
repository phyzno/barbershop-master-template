"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, X, UploadCloud, Loader2, Image as ImageIcon, Link as LinkIcon, ChevronDown, ChevronUp, Star, Save } from 'lucide-react';

// Import Firestore functions from central config
import { collection, onSnapshot, doc, serverTimestamp, writeBatch, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

export default function GalleryTab({ shopId, showStatus }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const triggerCacheClear = () => {
    // আপনার revalidate API-এর secret টোকেনটি এখানে বসাবেন
    fetch(`/api/revalidate?tag=shop-content-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Cache clear error:", err));
  };

  const categories = ["Hair Cuts", "Beard Styles", "Face & Skin", "Body & Spa", "The Shop", "Clients"];
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({ title: '', category: activeCategory, priority: '' });
  
  const [imageFile, setImageFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState(''); 
  const [imagePreview, setImagePreview] = useState(null);

  const [tabsWrapped, setTabsWrapped] = useState(false);
  const categoryTabsRef = useRef(null);

  const [featuredCategory, setFeaturedCategory] = useState("");
  const [savingFeatured, setSavingFeatured] = useState(false);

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

  // Fetch Gallery Data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const galleryRef = collection(db, 'shops', shopId, 'gallery');
    const shopRef = doc(db, 'shops', shopId);

    const unsubGallery = onSnapshot(galleryRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      setItems(data);
      setLoading(false);
    }, (error) => {
      console.error("Gallery Fetch Error:", error);
      setLoading(false);
    });

    const unsubSettings = onSnapshot(shopRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.shopInfo && data.shopInfo.featuredGalleryCategory) {
           setFeaturedCategory(data.shopInfo.featuredGalleryCategory);
        } else {
           setFeaturedCategory("");
        }
      }
    });

    return () => { unsubGallery(); unsubSettings(); };
  }, [shopId]);

  const filteredItems = items
    .filter(item => item.category === activeCategory)
    .sort((a, b) => (a.priority || 999) - (b.priority || 999));

  const uniqueUploadedCategories = Array.from(new Set(items.map(item => item.category))).filter(Boolean);

  useEffect(() => {
    const checkWrap = () => {
      if (categoryTabsRef.current) {
        const children = Array.from(categoryTabsRef.current.children);
        if (children.length > 0) {
          const firstTop = children[0].offsetTop;
          const isWrapped = children.some(child => child.offsetTop > firstTop + 5);
          setTabsWrapped(isWrapped);
        }
      }
    };
    checkWrap();
    window.addEventListener('resize', checkWrap);
    const timeout = setTimeout(checkWrap, 100);
    return () => { window.removeEventListener('resize', checkWrap); clearTimeout(timeout); };
  }, [categories]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { showStatus('error', 'Image size must be less than 2MB.'); return; }
      setImageFile(file); setImagePreview(URL.createObjectURL(file)); setExternalUrl(''); 
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setExternalUrl(url); setImagePreview(url); setImageFile(null); 
  };

  const handleOpenAddModal = () => {
    setEditId(null);
    setFormData({ title: '', category: activeCategory, priority: filteredItems.length + 1 });
    setImageFile(null); setExternalUrl(''); setImagePreview(null); setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditId(item.id);
    setFormData({ title: item.title || '', category: item.category || activeCategory, priority: item.priority || '' });
    setImagePreview(item.image || null); setExternalUrl(''); setImageFile(null); setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || (!imageFile && !externalUrl && !imagePreview)) { showStatus('error', 'Please provide a title and an image.'); return; }

    setUploading(true);
    try {
      let finalImageUrl = imagePreview;
      let finalPublicId = editId ? items.find(i => i.id === editId)?.imgPublicId || null : null;

      // 1. Cloudinary Upload
      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: base64Image,
            folder: `shops/${shopId}/gallery`
          })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        // Background Cleanup for Old Image
        const oldItem = items.find(i => i.id === editId);
        if (oldItem && oldItem.imgPublicId && oldItem.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldItem.imgPublicId })
          }).catch(err => console.log("Silent old image cleanup failed"));
        }
        
      } else if (externalUrl && externalUrl !== imagePreview) {
        finalImageUrl = externalUrl;
        finalPublicId = null;
      }

      let insertIndex = parseInt(formData.priority, 10);
      if (isNaN(insertIndex) || insertIndex < 1) {
        insertIndex = editId ? (formData.priority || filteredItems.length) : filteredItems.length + 1;
      }

      const galleryRef = collection(db, 'shops', shopId, 'gallery');

      if (editId) {
        const docRef = doc(db, 'shops', shopId, 'gallery', editId);
        await updateDoc(docRef, { title: formData.title.trim(), category: formData.category, priority: insertIndex, image: finalImageUrl || '', imgPublicId: finalPublicId || null });
        showStatus('success', 'Photo details updated successfully!');
        triggerCacheClear();
      } else {
        const batch = writeBatch(db);
        const newDocRef = doc(galleryRef);
        batch.set(newDocRef, { title: formData.title.trim(), category: formData.category, priority: insertIndex, image: finalImageUrl || '', imgPublicId: finalPublicId || null, createdAt: serverTimestamp() });

        filteredItems.forEach((item, idx) => {
          let currentPrio = item.priority || (idx + 1);
          if (currentPrio >= insertIndex) {
            const itemRef = doc(db, 'shops', shopId, 'gallery', item.id);
            batch.update(itemRef, { priority: currentPrio + 1 });
          }
        });
        await batch.commit();
        showStatus('success', 'Image successfully added to gallery!');
        triggerCacheClear();
      }
      setIsModalOpen(false);
    } catch (e) {
      showStatus('error', 'Failed to save image.'); console.error(e);
    } finally { setUploading(false); }
  };

  const handleDeleteClick = (id) => { setDeleteConfirmId(id); };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const itemToDelete = items.find(i => i.id === deleteConfirmId);

      const batch = writeBatch(db);
      const itemRef = doc(db, 'shops', shopId, 'gallery', deleteConfirmId);
      batch.delete(itemRef);
      await batch.commit();

      // Background Cloudinary Cleanup
      if (itemToDelete && itemToDelete.imgPublicId) {
        fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: itemToDelete.imgPublicId })
        }).catch(err => console.log("Silent image cleanup failed"));
      }
      showStatus('success', 'Image deleted successfully.'); 
      triggerCacheClear();
    } catch (e) {
      showStatus('error', 'Failed to delete image.'); 
    } finally {
      setIsDeleting(false); setDeleteConfirmId(null);
    }
  };

  const updateGalleryOrder = async (newOrderedArray) => {
    const batch = writeBatch(db);
    let hasChanges = false;
    newOrderedArray.forEach((item, index) => {
      const expectedPriority = index + 1;
      if (item.priority !== expectedPriority) {
        hasChanges = true;
        const itemRef = doc(db, 'shops', shopId, 'gallery', item.id);
        batch.update(itemRef, { priority: expectedPriority });
      }
    });

    if (hasChanges) {
      try { await batch.commit(); showStatus('success', 'Gallery order updated!'); triggerCacheClear(); } 
      
      catch (error) { showStatus('error', 'Failed to save new order.'); }
    }
  };

  const moveItem = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === filteredItems.length - 1) return;
    const newOrder = [...filteredItems];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    updateGalleryOrder(newOrder);
  };

  const handleSaveFeaturedCategory = async () => {
    setSavingFeatured(true);
    try {
      const shopRef = doc(db, 'shops', shopId);
      await setDoc(shopRef, { 
         shopInfo: { featuredGalleryCategory: featuredCategory } 
      }, { merge: true });
      showStatus('success', 'Featured category updated!');
    } catch (e) { 
      showStatus('error', 'Failed to update featured category.'); 
    } 
    finally { setSavingFeatured(false); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Loading Portfolio...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white border-[10px] border-[#1A1917] p-6 md:p-8 shadow-xl gap-6">
        <div className="text-center md:text-left">
          <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-2">Portfolio Manager</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">Update your shop's visual identity</p>
        </div>
        <button onClick={handleOpenAddModal} className="w-full md:w-auto bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-2xl hover:bg-[#9C8465] transition-all active:scale-95">
          <Plus size={18} /> Add Photo
        </button>
      </div>

      {/* Featured Category Settings Widget (Aligned Version) */}
      {uniqueUploadedCategories.length > 0 && (
        <div className="bg-white border-[6px] border-[#1A1917] p-6 md:p-8 relative pt-12 shadow-lg transition-colors duration-300">
          <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
            Gallery Preferences
          </div>
          
          <div className="w-full mt-4">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2 mb-2">
              <Star size={14} className="text-[#9C8465]" /> Default / Featured Category
            </label>
            
            <div className="flex flex-col md:flex-row items-stretch gap-4 w-full">
               <div className="relative flex-1">
                  <select 
                    value={featuredCategory} 
                    onChange={(e) => setFeaturedCategory(e.target.value)} 
                    className="w-full h-[52px] px-4 font-bold text-sm outline-none transition-all rounded-md border-2 bg-gray-50 border-gray-200 focus:border-[#9C8465] focus:bg-white text-[#1A1917] appearance-none pr-8 cursor-pointer tracking-wider"
                  >
                    <option value="">Auto Select (First Available)</option>
                    {uniqueUploadedCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#9C8465]" />
               </div>
               <button 
                 onClick={handleSaveFeaturedCategory} disabled={savingFeatured}
                 className="h-[52px] shrink-0 bg-[#1A1917] text-white px-8 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50 rounded-md"
               >
                 {savingFeatured ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Preference
               </button>
            </div>
            
            <p className="text-[9px] text-gray-400 mt-3 font-bold uppercase tracking-widest">This category will be selected by default when users visit your gallery.</p>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div ref={categoryTabsRef} className={`flex flex-wrap gap-2 sm:gap-4 mb-2 transition-all duration-300 ${tabsWrapped ? 'justify-center' : 'justify-start'}`}>
        {categories.map((cat) => (
          <button
            key={cat} onClick={() => setActiveCategory(cat)}
            className={`px-5 py-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-sm ${activeCategory === cat ? "bg-[#1A1917] text-[#9C8465] shadow-lg -translate-y-1" : "bg-white text-gray-400 hover:bg-gray-100 hover:text-[#1A1917] border border-gray-100"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredItems.length === 0 ? (
          <div className="col-span-full bg-white border-2 border-dashed border-[#1A1917]/10 p-20 text-center rounded-lg">
             <ImageIcon size={40} className="mx-auto mb-4 text-gray-200" />
             <p className="font-bold uppercase tracking-widest text-xs text-gray-300">No photos found in {activeCategory}.</p>
             <button onClick={handleOpenAddModal} className="mt-6 text-[#9C8465] font-bold text-xs uppercase tracking-widest border-b-2 border-[#9C8465] pb-1 hover:text-[#1A1917] hover:border-[#1A1917] transition-colors">Upload Your First Photo</button>
          </div>
        ) : (
          filteredItems.map((item, index) => (
            <div key={item.id} tabIndex="0" className="relative group bg-white border-[8px] border-[#1A1917] overflow-hidden shadow-lg transition-all hover:-translate-y-2 focus:outline-none">
              <div className="aspect-square relative overflow-hidden bg-gray-100">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-focus:grayscale-0 group-hover:scale-105 group-focus:scale-105" />
                
                <div className="absolute top-4 left-4 z-20 flex flex-col items-center bg-black/60 backdrop-blur-md rounded-lg p-2 border border-white/10 opacity-100 shadow-md">
                  <span className="text-[#F4F4F4] text-[9px] font-black uppercase tracking-widest mb-1.5">Idx {index + 1}</span>
                  <div className="flex flex-row items-center bg-white/10 rounded-sm border border-white/5">
                    <button onClick={(e) => { e.stopPropagation(); moveItem(index, 'up'); }} disabled={index === 0} className={`p-1.5 transition-colors ${index === 0 ? 'text-white/20' : 'text-white/80 hover:bg-white/20 hover:text-white rounded-l-sm'}`}><ChevronUp size={14} /></button>
                    <div className="w-px h-3 bg-white/20"></div>
                    <button onClick={(e) => { e.stopPropagation(); moveItem(index, 'down'); }} disabled={index === filteredItems.length - 1} className={`p-1.5 transition-colors ${index === filteredItems.length - 1 ? 'text-white/20' : 'text-white/80 hover:bg-white/20 hover:text-white rounded-r-sm'}`}><ChevronDown size={14} /></button>
                  </div>
                </div>

                <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300">
                  <button onClick={(e) => { e.stopPropagation(); handleOpenEditModal(item); }} className="p-3 bg-white text-[#1A1917] rounded-full shadow-xl hover:bg-[#9C8465] hover:text-white transition-all active:scale-90" title="Edit Photo"><Edit3 size={16} /></button>
                  <button onClick={(e) => { e.stopPropagation(); handleDeleteClick(item.id); }} className="p-3 bg-red-600 text-white rounded-full shadow-xl hover:bg-red-700 transition-all active:scale-90" title="Delete Photo"><Trash2 size={16} /></button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-[#1A1917] p-4 translate-y-full group-hover:translate-y-0 group-focus:translate-y-0 transition-transform duration-500 z-10">
                  {/* Truncate added to prevent long title overflow */}
                  <h4 className="text-white font-black uppercase tracking-widest text-[10px] truncate w-full block" title={item.title}>{item.title}</h4>
                  <span className="text-[#9C8465] font-bold uppercase text-[8px] tracking-[0.2em]">{item.category}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">{editId ? 'Edit Lookbook Item' : 'Add To Lookbook'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="galleryForm" onSubmit={handleSubmit} className="space-y-8">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Select Photo</label>
                  <div className="relative border-2 border-dashed border-gray-300 hover:border-[#9C8465] p-6 text-center bg-gray-50 transition-colors cursor-pointer group min-h-[140px] flex flex-col items-center justify-center rounded-lg">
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
                        <p className="text-[10px] font-bold uppercase text-gray-500 group-hover:text-[#9C8465] transition-colors">Click or drag photo from device<br/><span className="text-[9px] font-normal normal-case opacity-70">JPG, PNG (Max 2MB)</span></p>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" />
                  </div>

                  <div className="flex items-center gap-4 my-4">
                    <div className="h-px bg-gray-200 flex-1"></div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">OR PASTE URL</span>
                    <div className="h-px bg-gray-200 flex-1"></div>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LinkIcon size={14} className="text-gray-400" /></div>
                    <input type="url" value={externalUrl} onChange={handleUrlChange} placeholder="e.g. https://imgur.com/your-image.jpg" className="w-full p-3 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-md" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Photo Title</label>
                    <input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Classic Skin Fade" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Serial Index</label>
                    <input type="number" name="priority" min="1" value={formData.priority} onChange={handleInputChange} placeholder="e.g. 1" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm" title="Change position." />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Category</label>
                    <div className="relative">
                      <select name="category" value={formData.category} onChange={handleInputChange} className="w-full p-3 pr-10 border-2 border-gray-100 font-bold uppercase text-xs outline-none focus:border-[#9C8465] bg-transparent appearance-none transition-colors cursor-pointer rounded-sm">
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9C8465] pointer-events-none" />
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">
               <button type="button" onClick={() => setIsModalOpen(false)} disabled={uploading} className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] transition-colors disabled:opacity-50">Cancel</button>
               <button type="submit" form="galleryForm" disabled={uploading} className="bg-[#1A1917] text-white px-8 py-3 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50">
                 {uploading ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editId ? 'Update Photo' : 'Save Photo')}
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
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shrink-0"><Trash2 size={24} /></div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Delete Photo?</h2>
              <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed">This action cannot be undone. It will permanently remove this photo from the gallery.</p>
            </div>
            <div className="flex gap-4 shrink-0">
              <button onClick={() => setDeleteConfirmId(null)} disabled={isDeleting} className="flex-1 py-4 font-bold uppercase tracking-widest text-[10px] bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={confirmDelete} disabled={isDeleting} className="flex-1 py-4 font-black uppercase tracking-widest text-[10px] bg-red-600 text-white hover:bg-red-700 shadow-lg active:scale-95 transition-all disabled:opacity-50 flex justify-center items-center gap-2">
                {isDeleting ? <Loader2 size={14} className="animate-spin" /> : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}