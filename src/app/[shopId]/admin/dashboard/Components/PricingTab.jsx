"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, X, Loader2, Tag, Clock, DollarSign, ChevronDown, Eye, ChevronUp, GripVertical, MoreVertical } from 'lucide-react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';

// Import initialized db from central config
import { db } from '@/lib/firebase';

export default function PricingTab({ shopId, showStatus }) {
  const [pricingItems, setPricingItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const triggerCacheClear = () => {
    // আপনার revalidate API-এর secret টোকেনটি এখানে বসাবেন
    fetch(`/api/revalidate?tag=shop-content-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Cache clear error:", err));
  };

  const categories = ["Hair Cuts", "Beard & Shave", "Face & Skin", "Body & Spa", "Packages"];
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  // Modal State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  // Delete Confirmation State
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // View Modal State
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  
  // Mobile Action Sheet State
  const [mobileActionItem, setMobileActionItem] = useState(null);

  // Category Tab Wrap Detection States
  const [tabsWrapped, setTabsWrapped] = useState(false);
  const categoryTabsRef = useRef(null);

  const [formData, setFormData] = useState({
    category: activeCategory,
    name: '',
    price: '',
    duration: '',
    priority: ''
  });

  const tableContainerRef = useRef(null);

  // Fetch Pricing Data dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    const pricingRef = collection(db, 'shops', shopId, 'pricing');
    const unsubscribe = onSnapshot(pricingRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      setPricingItems(data);
      setLoading(false);
    }, (error) => {
      console.error("Pricing Fetch Error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [shopId]);

  const filteredItems = pricingItems
    .filter(item => item.category === activeCategory)
    .sort((a, b) => (a.priority || 999) - (b.priority || 999));

  // Smart Horizontal Scroll Animation
  useEffect(() => {
    if (!loading && filteredItems.length > 0) {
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
  }, [activeCategory, loading, filteredItems.length]);

  // Smart Category Tabs Wrapping Detection (Center align if wrapped)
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

  const openAddModal = () => {
    setEditId(null);
    setFormData({ 
      category: activeCategory, 
      name: '', 
      price: '', 
      duration: '',
      priority: filteredItems.length + 1
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditId(item.id);
    setFormData({
      category: item.category || activeCategory,
      name: item.name || '',
      price: item.price || '',
      duration: item.duration || '',
      priority: item.priority || ''
    });
    setIsModalOpen(true);
  };

  const openViewModal = (item) => {
    setViewItem(item);
    setIsViewModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category || !formData.name || !formData.price || !formData.duration) {
      showStatus('error', 'Fill rquirement with valid info!');
      return;
    }

    setIsSaving(true);
    try {
      let insertIndex = parseInt(formData.priority, 10);
      if (isNaN(insertIndex) || insertIndex < 1) {
        insertIndex = editId ? (formData.priority || filteredItems.length) : filteredItems.length + 1;
      }

      if (editId) {
        const docRef = doc(db, 'shops', shopId, 'pricing', editId);
        await updateDoc(docRef, {
          category: formData.category.trim(),
          name: formData.name.trim(),
          price: formData.price.trim(),
          duration: formData.duration.trim(),
          priority: insertIndex
        });
        showStatus('success', 'Pricing list updated successfully!');
        triggerCacheClear();
      } else {
        const batch = writeBatch(db);
        const pricingRef = collection(db, 'shops', shopId, 'pricing');
        const newDocRef = doc(pricingRef);

        batch.set(newDocRef, {
          category: formData.category.trim(),
          name: formData.name.trim(),
          price: formData.price.trim(),
          duration: formData.duration.trim(),
          priority: insertIndex,
          createdAt: serverTimestamp()
        });

        // Shift others down
        filteredItems.forEach((item, idx) => {
          let currentPrio = item.priority || (idx + 1);
          if (currentPrio >= insertIndex) {
            const itemRef = doc(db, 'shops', shopId, 'pricing', item.id);
            batch.update(itemRef, { priority: currentPrio + 1 });
          }
        });

        await batch.commit();
        showStatus('success', 'New item added succesfully!');
        triggerCacheClear();
      }
      setActiveCategory(formData.category.trim());
      setIsModalOpen(false);
    } catch (e) {
      showStatus('error', 'Could not save!');
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteConfirmId(id);
    setMobileActionItem(null);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const batch = writeBatch(db);
      const itemRef = doc(db, 'shops', shopId, 'pricing', deleteConfirmId);
      batch.delete(itemRef);
      await batch.commit();
      showStatus('success', 'Item has been deleted!');
      triggerCacheClear();
    } catch (e) {
      showStatus('error', 'Could not delete!');
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  // Priority Order Updater
  const updatePricingOrder = async (newOrderedArray) => {
    const batch = writeBatch(db);
    let hasChanges = false;

    newOrderedArray.forEach((item, index) => {
      const expectedPriority = index + 1;
      if (item.priority !== expectedPriority) {
        hasChanges = true;
        const itemRef = doc(db, 'shops', shopId, 'pricing', item.id);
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
    if (direction === 'down' && index === filteredItems.length - 1) return;
    
    const newOrder = [...filteredItems];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    updatePricingOrder(newOrder);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" />
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Rate Card...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white border-[10px] border-[#1A1917] p-8 shadow-xl gap-6">
        <div className="text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <Tag size={14} className="text-[#9C8465]" />
            <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465]">Pricing Manager</h3>
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
            Configure your detailed service menu and live pricing
          </p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-2xl hover:bg-[#9C8465] transition-all active:scale-95 whitespace-nowrap"
        >
          <Plus size={18} /> Add Price Item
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

        {/* Pricing Table (Responsive with Indexing and No Scroll Constraint) */}
        <div className="w-full pb-4 scroll-smooth" ref={tableContainerRef}>
          <table className="w-full text-left table-auto border-collapse">
            <thead>
              <tr className="border-b-2 border-[#1A1917]/10">
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-auto whitespace-nowrap pr-2 sm:pr-4">
                  <span className="hidden sm:inline">Index</span>
                  <span className="sm:hidden">No.</span>
                </th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-full">Service Name</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-auto whitespace-nowrap pr-4 hidden lg:table-cell">Duration</th>
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black w-auto whitespace-nowrap hidden lg:table-cell">Price</th>
                
                <th className="pb-6 text-[10px] uppercase tracking-[0.3em] text-[#9C8465] font-black text-right w-auto whitespace-nowrap pl-4 lg:pl-12">
                  <span className="hidden lg:inline">Control</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1917]/5">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-20 text-center">
                    <p className="text-[#1A1917]/30 font-bold uppercase tracking-widest text-xs italic">
                      No pricing data found in {activeCategory}. Add items to populate.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, index) => (
                  <tr key={item.id} className="group hover:bg-gray-50 transition-all duration-300">
                    
                    {/* Index Column */}
                    <td className="py-6 pr-2 sm:pr-4 align-middle whitespace-nowrap w-auto">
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
                             <button onClick={() => moveItem(index, 'down')} disabled={index === filteredItems.length - 1} className={`p-0.5 sm:p-1 transition-colors ${index === filteredItems.length - 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-200 hover:text-[#1A1917]'}`}>
                               <ChevronDown size={14} />
                             </button>
                          </div>
                       </div>
                    </td>

                    {/* Service Name - Flexible width, break-words */}
                    <td className="py-6 pr-4 align-middle w-full">
                      <div className="flex flex-col">
                        <span className="font-bold uppercase text-xs sm:text-sm tracking-tight text-[#1A1917] break-words whitespace-normal leading-snug">{item.name}</span>
                        <span className="text-[8px] font-bold text-gray-300 uppercase tracking-widest hidden md:block mt-1">ID: {item.id.substring(0, 8)}</span>
                      </div>
                    </td>
                    
                    {/* Duration */}
                    <td className="py-6 hidden lg:table-cell align-middle whitespace-nowrap w-auto pr-4">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Clock size={12} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{item.duration}</span>
                      </div>
                    </td>
                    
                    {/* Price */}
                    <td className="py-6 text-right font-black text-[#9C8465] text-base md:text-lg tabular-nums hidden lg:table-cell align-middle whitespace-nowrap w-auto">
                      {item.price}
                    </td>
                    
                    {/* Actions Column (Control) with padding to separate group */}
                    <td className="py-6 text-right align-middle whitespace-nowrap w-auto pl-4 lg:pl-12">
                      {/* Desktop View */}
                      <div className="hidden lg:flex justify-end gap-1 md:gap-2">
                        <button 
                          onClick={() => openEditModal(item)}
                          className="p-1.5 md:p-2 text-[#1A1917]/40 hover:text-[#1A1917] hover:bg-gray-200 rounded-md transition-all active:scale-90"
                          title="Edit Item"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(item.id)} 
                          className="p-1.5 md:p-2 text-red-300 hover:text-white hover:bg-red-500 rounded-md transition-all active:scale-90"
                          title="Remove Item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Mobile & Tablet View (lg:hidden) */}
                      <div className="lg:hidden flex justify-end gap-1">
                        <button 
                          onClick={() => openViewModal(item)}
                          className="p-1.5 sm:p-2 text-[#1A1917]/40 hover:text-[#9C8465] hover:bg-gray-100 rounded-md transition-all active:scale-90"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={() => setMobileActionItem(item)} 
                          className="p-1.5 sm:p-2 text-gray-500 hover:bg-gray-100 rounded-md active:scale-95 transition-all shrink-0"
                        >
                          <MoreVertical size={16} />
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

      {/* Mobile/Tablet Action Sheet */}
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
                onClick={() => { openEditModal(mobileActionItem); setMobileActionItem(null); }} 
                className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-600 active:bg-gray-100 transition-colors"
              >
                <Edit3 size={18} className="text-[#9C8465]"/> Edit Pricing
              </button>
              <button 
                onClick={() => { handleDeleteClick(mobileActionItem.id); setMobileActionItem(null); }} 
                className="w-full flex items-center gap-3 p-4 bg-red-50 rounded-xl text-xs font-bold uppercase tracking-widest text-red-600 active:bg-red-100 mt-2 transition-colors"
              >
                <Trash2 size={18}/> Delete Pricing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal (For Mobile/Tablet) */}
      {isViewModalOpen && viewItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm border-[8px] border-[#1A1917] shadow-2xl relative">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">Service Info</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6 bg-gray-50/50">
               <div>
                 <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Service Name</span>
                 <p className="font-black uppercase tracking-tight text-[#1A1917] text-xl">{viewItem.name}</p>
                 <span className="inline-block mt-2 px-3 py-1 bg-[#1A1917] text-[#9C8465] rounded-sm text-[8px] font-black uppercase tracking-widest">
                   {viewItem.category}
                 </span>
               </div>
               
               <div className="grid grid-cols-2 gap-4 border-t border-gray-200 pt-6">
                 <div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Duration</span>
                   <p className="font-bold text-gray-600 flex items-center gap-2 mt-1">
                     <Clock size={16} className="text-[#1A1917]/30"/> 
                     {viewItem.duration}
                   </p>
                 </div>
                 <div>
                   <span className="text-[9px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Price</span>
                   <p className="font-black text-[#9C8465] text-2xl tabular-nums">{viewItem.price}</p>
                 </div>
               </div>
            </div>
            <div className="p-6 border-t border-gray-100 bg-white flex justify-end">
               <button onClick={() => setIsViewModalOpen(false)} className="w-full bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-[10px] shadow-lg hover:bg-[#9C8465] transition-all active:scale-95">
                 Close Details
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Modal for Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">
                {editId ? 'Edit Price Item' : 'Add New Price'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="pricingForm" onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Category</label>
                    <div className="relative">
                      <select 
                        name="category" 
                        value={formData.category} 
                        onChange={handleInputChange} 
                        className="w-full p-3 pr-10 border-2 border-gray-100 font-bold uppercase text-xs outline-none focus:border-[#9C8465] appearance-none bg-transparent cursor-pointer transition-colors"
                      >
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9C8465] pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Serial Index</label>
                    <input 
                      type="number" 
                      name="priority" 
                      min="1" 
                      value={formData.priority} 
                      onChange={handleInputChange} 
                      placeholder="e.g. 1" 
                      className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300" 
                      title="Change position." 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Service Name</label>
                    <input 
                      type="text" 
                      name="name" 
                      value={formData.name} 
                      onChange={handleInputChange} 
                      placeholder="e.g. Skin Fade" 
                      className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Price</label>
                    <input 
                      type="text" 
                      name="price" 
                      value={formData.price} 
                      onChange={handleInputChange} 
                      placeholder="e.g. $40" 
                      className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Duration</label>
                    <input 
                      type="text" 
                      name="duration" 
                      value={formData.duration} 
                      onChange={handleInputChange} 
                      placeholder="e.g. 30 min" 
                      className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300" 
                    />
                  </div>
                </div>

              </form>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">
               <button 
                 type="button"
                 onClick={() => setIsModalOpen(false)}
                 className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] transition-colors"
               >
                 Cancel
               </button>
               <button 
                 type="submit"
                 form="pricingForm"
                 disabled={isSaving}
                 className="bg-[#1A1917] text-white px-8 py-3 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50"
               >
                 {isSaving ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editId ? 'Update Price' : 'Save Price')}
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
              <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Delete Pricing?</h2>
              <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed">This action cannot be undone. It will permanently remove this item from the pricing menu.</p>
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