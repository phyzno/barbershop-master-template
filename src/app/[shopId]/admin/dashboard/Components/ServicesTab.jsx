"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, X, UploadCloud, Loader2, Image as ImageIcon, Tag, Link as LinkIcon, ChevronDown, Eye, Clock, ChevronUp, GripVertical, MoreVertical } from 'lucide-react';
import { collection, onSnapshot, doc, serverTimestamp, writeBatch, updateDoc } from 'firebase/firestore';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

export default function ServicesTab({ shopId, db, showStatus }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const triggerCacheClear = () => {
    fetch(`/api/revalidate?tag=shop-content-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Cache clear error:", err));
  };

  // Category List
  const categories = ["Hair", "Beard", "Face", "Body", "Packages"];
  
  // Current active category
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState(null); 
  
  // Delete Confirmation States
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // View Modal States
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  
  // Mobile & Tablet Action Sheet State
  const [mobileActionItem, setMobileActionItem] = useState(null);

  // Drag & Drop States
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  // Tab Wrapping Detection States
  const [tabsWrapped, setTabsWrapped] = useState(false);
  const categoryTabsRef = useRef(null);

  const [formData, setFormData] = useState({
    category: activeCategory,
    name: '',
    price: '',
    duration: '',
    description: '',
    priority: '' 
  });

  // Hybrid Image States
  const [imageFile, setImageFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const tableContainerRef = useRef(null);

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

  // 1. Fetch data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const servicesRef = collection(db, 'shops', shopId, 'services');
    const unsubscribe = onSnapshot(servicesRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      setServices(data);
      setLoading(false);
    }, (error) => {
      console.error("Services Fetch Error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [shopId, db]);

  // Active category filter & sort
  const filteredServices = services
    .filter(s => s.category === activeCategory)
    .sort((a, b) => (a.priority || 999) - (b.priority || 999));

  // 2. Smart Horizontal Scroll Animation
  useEffect(() => {
    if (!loading && filteredServices.length > 0) {
      const scrollTimer = setTimeout(() => {
        if (tableContainerRef.current) {
          const { scrollWidth, clientWidth } = tableContainerRef.current;
          if (scrollWidth > clientWidth + 5) { 
            tableContainerRef.current.scrollBy({ left: 150, behavior: 'smooth' });
            setTimeout(() => {
              if (tableContainerRef.current) {
                tableContainerRef.current.scrollBy({ left: -150, behavior: 'smooth' });
              }
            }, 800);
          }
        }
      }, 1000); 
      return () => clearTimeout(scrollTimer);
    }
  }, [activeCategory, loading, filteredServices.length]); 

  // 3. Smart Category Tabs Wrapping Detection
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

    return () => {
      window.removeEventListener('resize', checkWrap);
      clearTimeout(timeout);
    };
  }, [categories]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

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

  const handleOpenAddModal = () => {
    setEditId(null);
    setFormData({
      category: activeCategory,
      name: '',
      price: '',
      duration: '',
      description: '',
      priority: filteredServices.length + 1
    });
    setImageFile(null);
    setExternalUrl('');
    setImagePreview(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditId(item.id);
    setFormData({
      category: item.category || activeCategory,
      name: item.name || '',
      price: item.price || '',
      duration: item.duration || '',
      description: item.description || '',
      priority: item.priority || ''
    });
    setImagePreview(item.image || null);
    setExternalUrl('');
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      showStatus('error', 'Please provide at least a service name and price.');
      return;
    }

    setUploading(true);
    try {
      let finalImageUrl = imagePreview; 
      let finalPublicId = editId ? services.find(s => s.id === editId)?.imgPublicId || null : null;

      // 1. Cloudinary Upload
      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: base64Image,
            folder: `shops/${shopId}/services`
          })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        // Background Cleanup for Old Image
        const oldService = services.find(s => s.id === editId);
        if (oldService && oldService.imgPublicId && oldService.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldService.imgPublicId })
          }).catch(err => console.log("Silent old image cleanup failed"));
        }
        
      } else if (externalUrl && externalUrl !== imagePreview) {
        finalImageUrl = externalUrl;
        finalPublicId = null;
      }

      let insertIndex = parseInt(formData.priority, 10);
      if (isNaN(insertIndex) || insertIndex < 1) {
        insertIndex = editId ? (formData.priority || filteredServices.length) : filteredServices.length + 1;
      }

      const servicesRef = collection(db, 'shops', shopId, 'services');

      if (editId) {
        const docRef = doc(db, 'shops', shopId, 'services', editId);
        await updateDoc(docRef, {
          category: formData.category,
          name: formData.name,
          price: formData.price,
          duration: formData.duration,
          description: formData.description,
          priority: insertIndex,
          image: finalImageUrl || '',
          imgPublicId: finalPublicId || null
        });
        showStatus('success', 'Service updated successfully!');
        triggerCacheClear();
      } else {
        const batch = writeBatch(db);
        const newDocRef = doc(servicesRef); 

        batch.set(newDocRef, {
          category: formData.category,
          name: formData.name,
          price: formData.price,
          duration: formData.duration,
          description: formData.description,
          priority: insertIndex,
          image: finalImageUrl || '',
          imgPublicId: finalPublicId || null,
          createdAt: serverTimestamp()
        });

        filteredServices.forEach((item, idx) => {
          let currentPrio = item.priority || (idx + 1);
          if (currentPrio >= insertIndex) {
            const itemRef = doc(db, 'shops', shopId, 'services', item.id);
            batch.update(itemRef, { priority: currentPrio + 1 });
          }
        });

        await batch.commit();
        showStatus('success', 'Service successfully added!');
        triggerCacheClear();
      }

      setIsModalOpen(false);
    } catch (error) {
      showStatus('error', editId ? 'Failed to update service.' : 'Failed to add service.');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteClick = (id) => setDeleteConfirmId(id);

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const itemToDelete = services.find(s => s.id === deleteConfirmId);
      
      const batch = writeBatch(db);
      const itemRef = doc(db, 'shops', shopId, 'services', deleteConfirmId);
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
      
      showStatus('success', 'Service deleted successfully.');
      triggerCacheClear();
    } catch (e) {
      showStatus('error', 'Failed to delete service.');
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const openViewModal = (item) => {
    setViewItem(item);
    setIsDescExpanded(false);
    setIsViewModalOpen(true);
  };

  const updateServiceOrder = async (newOrderedArray) => {
    const batch = writeBatch(db);
    let hasChanges = false;

    newOrderedArray.forEach((item, index) => {
      const expectedPriority = index + 1;
      if (item.priority !== expectedPriority) {
        hasChanges = true;
        const itemRef = doc(db, 'shops', shopId, 'services', item.id);
        batch.update(itemRef, { priority: expectedPriority });
      }
    });

    if (hasChanges) {
      try {
        await batch.commit();
        showStatus('success', 'Order updated successfully!');
        triggerCacheClear();
      } catch (error) {
        showStatus('error', 'Failed to save new order.');
      }
    }
  };

  const moveItem = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === filteredServices.length - 1) return;
    
    const newOrder = [...filteredServices];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    updateServiceOrder(newOrder);
  };

  const handleDragStart = (e, index) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.target.parentNode);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, targetIdx) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIdx) return;
    
    const newOrder = [...filteredServices];
    const [movedItem] = newOrder.splice(draggedIdx, 1);
    newOrder.splice(targetIdx, 0, movedItem);
    
    updateServiceOrder(newOrder);
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" />
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Catalog...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500 relative">
      
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white border-[10px] border-[#1A1917] p-6 md:p-8 shadow-xl gap-6">
        <div className="text-center sm:text-left">
          <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-1">Service Catalog</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Manage offerings & details</p>
        </div>
        <button 
          onClick={handleOpenAddModal} 
          className="w-full sm:w-auto bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-2xl active:scale-95 transition-all hover:bg-[#9C8465]"
        >
          <Plus size={18} /> Add Service
        </button>
      </div>

      {/* Main Table Area */}
      <div className="bg-white border-[10px] border-[#1A1917] p-4 sm:p-6 md:p-10 shadow-[20px_20px_0px_rgba(26,25,23,0.05)] overflow-hidden">
        
        {/* Category Filter Tabs (Smart Detection Base Alignment) */}
        <div 
          ref={categoryTabsRef}
          className={`flex flex-wrap gap-2 sm:gap-4 mb-8 border-b-2 border-[#1A1917]/10 pb-6 transition-all duration-300 ${tabsWrapped ? 'justify-center' : 'justify-start'}`}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-3 text-[10px] font-black uppercase tracking-widest transition-all rounded-sm ${
                activeCategory === cat 
                  ? "bg-[#1A1917] text-[#9C8465] shadow-lg -translate-y-1" 
                  : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-[#1A1917]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Service Table - Fixed Mobile Gap (pr-2) */}
        <div className="overflow-x-auto w-full pb-4 scroll-smooth" ref={tableContainerRef}>
          <table className="w-full text-left table-auto border-collapse">
            <thead>
              <tr className="border-b-2 border-[#1A1917]/10">
                {/* Index padding reduced for mobile (pr-2) to prevent scroll */}
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-auto whitespace-nowrap pr-2 sm:pr-6 text-center sm:text-left">
                  <span className="hidden sm:inline">Index</span>
                  <span className="sm:hidden">No.</span>
                </th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-auto hidden sm:table-cell pr-4">Img</th>
                
                {/* Name column */}
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-full min-w-[90px]">
                  <span className="hidden sm:inline">Service Name</span>
                  <span className="sm:hidden">Service</span>
                </th>
                
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black hidden lg:table-cell w-auto whitespace-nowrap pr-4">Duration</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black hidden lg:table-cell w-auto whitespace-nowrap pr-4">Price</th>
                
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black text-right w-auto whitespace-nowrap">
                  <span className="hidden lg:inline">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1917]/5">
              {filteredServices.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-20 text-center">
                    <p className="text-[#1A1917]/30 font-bold uppercase tracking-widest text-xs italic">
                      No services found in {activeCategory}. Click "Add Service" to create one.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredServices.map((s, index) => (
                  <tr 
                    key={s.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnter={() => setDragOverIdx(index)}
                    onDragLeave={() => setDragOverIdx(null)}
                    onDragEnd={() => { setDraggedIdx(null); setDragOverIdx(null); }}
                    className={`transition-colors duration-300 ${dragOverIdx === index ? 'bg-[#9C8465]/10 border-t-2 border-[#9C8465]' : 'hover:bg-gray-50'}`}
                  >
                    {/* Index / No Column - Tight padding on mobile (pr-2) */}
                    <td className="py-4 pr-2 sm:pr-6 align-middle whitespace-nowrap w-auto">
                       <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2">
                          <div className="hidden md:flex cursor-grab active:cursor-grabbing text-gray-300 hover:text-[#1A1917] shrink-0">
                             <GripVertical size={16} />
                          </div>
                          <span className="font-black text-xs md:text-base w-4 text-center shrink-0">{index + 1}</span>
                          
                          <div className="flex flex-row items-center bg-gray-100 rounded-sm border border-gray-200 shrink-0">
                             <button onClick={() => moveItem(index, 'up')} disabled={index === 0} className={`p-0.5 sm:p-1 transition-colors ${index === 0 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-200 hover:text-[#1A1917]'}`}>
                               <ChevronUp size={14} />
                             </button>
                             <div className="w-px h-4 bg-gray-300"></div>
                             <button onClick={() => moveItem(index, 'down')} disabled={index === filteredServices.length - 1} className={`p-0.5 sm:p-1 transition-colors ${index === filteredServices.length - 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-200 hover:text-[#1A1917]'}`}>
                               <ChevronDown size={14} />
                             </button>
                          </div>
                       </div>
                    </td>

                    {/* Image Column */}
                    <td className="py-4 hidden sm:table-cell align-middle w-auto pr-4">
                       <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-md overflow-hidden bg-gray-100 border border-gray-200 shadow-sm shrink-0">
                          {s.image ? (
                            <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-full h-full p-2 sm:p-3 text-gray-300" />
                          )}
                       </div>
                    </td>
                    
                    {/* Details Column */}
                    <td className="py-4 pr-1 sm:pr-4 align-middle w-full">
                       <div className="flex flex-col">
                          <span className="font-bold uppercase text-xs sm:text-sm tracking-tight text-[#1A1917] line-clamp-2 break-words leading-snug whitespace-normal">
                            {s.name}
                          </span>
                          <span className="hidden sm:block text-[9px] font-medium text-gray-500 mt-1 line-clamp-1 break-words whitespace-normal">
                            {s.description 
                              ? (s.description.split(/\s+/).length > 6 
                                  ? s.description.split(/\s+/).slice(0, 6).join(' ') + '...' 
                                  : s.description) 
                              : 'No description provided.'}
                          </span>
                       </div>
                    </td>
                    
                    {/* Duration (PC Only) */}
                    <td className="py-4 hidden lg:table-cell align-middle whitespace-nowrap w-auto pr-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock size={12} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{s.duration || 'N/A'}</span>
                      </div>
                    </td>
                    
                    {/* Price (PC Only) */}
                    <td className="py-4 font-black text-[#9C8465] text-base md:text-lg tabular-nums hidden lg:table-cell align-middle whitespace-nowrap w-auto pr-4">
                      {s.price}
                    </td>
                    
                    {/* Actions Column */}
                    <td className="py-4 text-right align-middle whitespace-nowrap w-auto">
                      {/* PC View (lg:flex) */}
                      <div className="hidden lg:flex justify-end gap-1 sm:gap-2">
                        <button 
                          onClick={() => handleOpenEditModal(s)} 
                          className="p-1.5 md:p-2 text-[#1A1917]/40 hover:text-[#1A1917] hover:bg-gray-200 rounded-md transition-all active:scale-90 shrink-0" 
                          title="Edit Service"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(s.id)} 
                          className="p-1.5 md:p-2 text-red-300 hover:text-white hover:bg-red-500 rounded-md active:scale-95 transition-all shrink-0" 
                          title="Delete Service"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      {/* Mobile & Tablet View (lg:hidden) - 3 Dot Menu */}
                      <div className="lg:hidden flex justify-end pr-1 sm:pr-4">
                        <button 
                          onClick={() => setMobileActionItem(s)} 
                          className="p-1 text-gray-500 hover:bg-gray-100 rounded-md active:scale-95 transition-all shrink-0"
                        >
                          <MoreVertical size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Action Sheet (3-Dot Menu Modal) */}
      {mobileActionItem && (
        <div 
          className="fixed inset-0 z-[150] flex items-end justify-center bg-[#1A1917]/40 backdrop-blur-sm lg:hidden transition-all" 
          onClick={() => setMobileActionItem(null)}
        >
          <div 
            className="bg-white w-full rounded-t-3xl p-6 pb-8 shadow-2xl animate-in slide-in-from-bottom duration-300 max-w-lg mx-auto" 
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
              <div className="flex flex-col min-w-0 pr-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-1">Actions For</span>
                <span className="font-bold text-sm text-[#1A1917] truncate leading-tight">{mobileActionItem.name}</span>
              </div>
              <button onClick={() => setMobileActionItem(null)} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-500 transition-colors shrink-0">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => { openViewModal(mobileActionItem); setMobileActionItem(null); }} 
                className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-600 active:bg-gray-100 transition-colors"
              >
                <Eye size={18} className="text-[#9C8465]"/> View Details
              </button>
              <button 
                onClick={() => { handleOpenEditModal(mobileActionItem); setMobileActionItem(null); }} 
                className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-600 active:bg-gray-100 transition-colors"
              >
                <Edit3 size={18} className="text-[#9C8465]"/> Edit Service
              </button>
              <button 
                onClick={() => { handleDeleteClick(mobileActionItem.id); setMobileActionItem(null); }} 
                className="w-full flex items-center gap-3 p-4 bg-red-50 rounded-xl text-xs font-bold uppercase tracking-widest text-red-600 active:bg-red-100 mt-2 transition-colors"
              >
                <Trash2 size={18}/> Delete Service
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Add / Edit Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">
                {editId ? 'Edit Service' : 'Create New Service'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <form id="serviceForm" onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Service Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Signature Haircut" className="w-full p-3 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-bold text-sm transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Serial Index</label>
                    <input type="number" name="priority" min="1" value={formData.priority} onChange={handleInputChange} placeholder="e.g. 1" className="w-full p-3 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-bold text-sm transition-colors" title="Change position." />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Category</label>
                    <div className="relative">
                      <select name="category" value={formData.category} onChange={handleInputChange} className="w-full p-3 pr-10 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-bold uppercase text-sm bg-transparent appearance-none transition-colors cursor-pointer">
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9C8465] pointer-events-none" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Price</label>
                    <input type="text" name="price" value={formData.price} onChange={handleInputChange} placeholder="e.g. $40 / free" className="w-full p-3 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-bold text-sm transition-colors" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Duration</label>
                    <input type="text" name="duration" value={formData.duration} onChange={handleInputChange} placeholder="e.g. 45 min" className="w-full p-3 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-bold text-sm transition-colors" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows="2" placeholder="Briefly describe what's included..." className="w-full p-3 border-2 border-gray-100 outline-none focus:border-[#9C8465] font-medium text-sm resize-none transition-colors"></textarea>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Cover Image</label>
                  <div className="relative border-2 border-dashed border-gray-300 hover:border-[#9C8465] p-6 text-center bg-gray-50 transition-colors cursor-pointer group min-h-[140px] flex flex-col items-center justify-center">
                    {imagePreview ? (
                      <div className="absolute inset-0 w-full h-full p-2">
                        <img src={imagePreview} className="w-full h-full object-contain rounded opacity-80" alt="Preview" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded">
                            <span className="bg-[#1A1917] text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest">Change Image</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <UploadCloud size={28} className="mx-auto mb-2 text-gray-400 group-hover:text-[#9C8465] transition-colors" />
                        <p className="text-[10px] font-bold uppercase text-gray-500 group-hover:text-[#9C8465] transition-colors">Click or drag image here<br/><span className="text-[9px] font-normal normal-case opacity-70">JPG, PNG (Max 2MB)</span></p>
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
                    <input type="url" value={externalUrl} onChange={handleUrlChange} placeholder="Paste any direct image URL..." className="w-full p-3 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300" />
                  </div>
                </div>
              </form>
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">
               <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] transition-colors">Cancel</button>
               <button type="submit" form="serviceForm" disabled={uploading} className="bg-[#1A1917] text-white px-8 py-3 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50">
                 {uploading ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editId ? 'Update Service' : 'Save Service')}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. View Details Modal */}
      {isViewModalOpen && viewItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm md:max-w-md lg:max-w-lg border-[8px] border-[#1A1917] shadow-2xl relative flex flex-col max-h-[85vh]">
            
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">Service Info</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6 bg-gray-50/50 overflow-y-auto">
               <div>
                 <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Service Name</span>
                 <p className="font-black uppercase tracking-tight text-[#1A1917] text-xl leading-none">{viewItem.name}</p>
                 <span className="inline-block mt-3 px-3 py-1 bg-[#1A1917] text-[#9C8465] rounded-sm text-[8px] font-black uppercase tracking-widest">
                   {viewItem.category}
                 </span>
               </div>
               
               <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-6">
                 <div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Duration</span>
                   <p className="font-bold text-gray-600 flex items-center gap-2 mt-1">
                     <Clock size={16} className="text-[#1A1917]/30"/> 
                     {viewItem.duration || 'N/A'}
                   </p>
                 </div>
                 <div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Price</span>
                   <p className="font-black text-[#9C8465] text-2xl tabular-nums leading-none">{viewItem.price}</p>
                 </div>
               </div>

               {/* Smart Description Area */}
               {viewItem.description && (
                 <div className="border-t border-gray-200 pt-6 flex flex-col">
                   <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-2">Description</span>
                   
                   <div className={`text-xs md:text-sm font-medium text-gray-500 leading-relaxed italic transition-all duration-300 ${isDescExpanded ? 'max-h-[30vh] overflow-y-auto pr-2' : 'line-clamp-3 overflow-hidden'}`}>
                     {viewItem.description}
                   </div>
                   
                   {viewItem.description.length > 100 && (
                     <button 
                       onClick={() => setIsDescExpanded(!isDescExpanded)}
                       className="text-[#1A1917] hover:text-[#9C8465] text-[10px] font-black uppercase tracking-widest mt-3 transition-colors flex items-center gap-1 w-max shrink-0"
                     >
                       {isDescExpanded ? '- Show Less' : '+ See More'}
                     </button>
                   )}
                 </div>
               )}
            </div>

            <div className="p-6 border-t border-gray-100 bg-white shrink-0">
               <button onClick={() => setIsViewModalOpen(false)} className="w-full bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-[#9C8465] transition-all active:scale-95">
                 Close Details
               </button>
            </div>

          </div>
        </div>
      )}

      {/* 3. Custom Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm border-[8px] border-[#1A1917] p-8 shadow-2xl text-center animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="overflow-y-auto">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shrink-0">
                <Trash2 size={24} />
              </div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Delete Service?</h2>
              <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed">This action cannot be undone. It will permanently remove this service from the catalog.</p>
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