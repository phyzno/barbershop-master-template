"use client";
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, X, UploadCloud, Loader2, Image as ImageIcon, Link as LinkIcon, Star, ChevronUp, ChevronDown } from 'lucide-react';
import { collection, onSnapshot, doc, serverTimestamp, writeBatch, updateDoc, deleteDoc } from 'firebase/firestore';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

export default function ReviewsTab({ shopId, db, showStatus }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const triggerCacheClear = () => {
    // আপনার revalidate API-এর secret টোকেনটি এখানে বসাবেন
    fetch(`/api/revalidate?tag=shop-content-${shopId}&secret=your_super_secret_token_here`, { method: 'GET' })
      .catch(err => console.error("Cache clear error:", err));
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState(null);

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Read More / Read Less এর জন্য স্টেট
  const [expandedReviews, setExpandedReviews] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    text: '',
    rating: 5,
    priority: ''
  });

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

  // ১. ফায়ারবেস থেকে ডাইনামিক ডেটা ফেচ
  useEffect(() => {
    if (!shopId) return;

    const reviewsRef = collection(db, 'shops', shopId, 'reviews');
    const unsubscribe = onSnapshot(reviewsRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, priority: 999, ...doc.data() }));
      data.sort((a, b) => a.priority - b.priority);
      setReviews(data);
      setLoading(false);
    }, (error) => {
      console.error("Reviews Fetch Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [shopId, db]);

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
    setFormData({ name: '', role: '', text: '', rating: 5, priority: reviews.length + 1 });
    setImageFile(null); setExternalUrl(''); setImagePreview(null); setIsModalOpen(true);
  };

  const handleOpenEditModal = (review) => {
    setEditId(review.id);
    setFormData({
      name: review.name || '',
      role: review.role || '',
      text: review.text || '',
      rating: review.rating || 5,
      priority: review.priority || ''
    });
    setImagePreview(review.image || null); setExternalUrl(''); setImageFile(null); setIsModalOpen(true);
  };

  // Read More টগল ফাংশন
  const toggleReadMore = (id) => {
    setExpandedReviews(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // ২. ফর্ম সাবমিট (Add/Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.text) {
      showStatus('error', 'Please provide a name and review text.'); return;
    }

    setUploading(true);
    try {
      let finalImageUrl = imagePreview;
      let finalPublicId = editId ? reviews.find(r => r.id === editId)?.imgPublicId || null : null;

      // 1. Cloudinary Upload
      if (imageFile) {
        const base64Image = await fileToBase64(imageFile);
        
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: base64Image,
            folder: `shops/${shopId}/reviews`
          })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        // Background Cleanup for Old Image
        const oldReview = reviews.find(r => r.id === editId);
        if (oldReview && oldReview.imgPublicId && oldReview.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldReview.imgPublicId })
          }).catch(err => console.log("Silent old image cleanup failed"));
        }
        
      } else if (externalUrl && externalUrl !== imagePreview) {
        finalImageUrl = externalUrl;
        finalPublicId = null;
      }

      // Fallback: Generate UI Avatar if no image is provided
      if (!finalImageUrl) {
        finalImageUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name.trim() || 'User')}&background=1A1917&color=fff&size=150`;
        finalPublicId = null;
      }

      let insertIndex = parseInt(formData.priority, 10);
      if (isNaN(insertIndex) || insertIndex < 1) {
        insertIndex = editId ? (formData.priority || reviews.length) : reviews.length + 1;
      }

      const reviewsRef = collection(db, 'shops', shopId, 'reviews');

      if (editId) {
        const docRef = doc(db, 'shops', shopId, 'reviews', editId);
        await updateDoc(docRef, {
          name: formData.name.trim(),
          role: formData.role.trim(),
          text: formData.text.trim(),
          rating: Number(formData.rating),
          priority: insertIndex,
          image: finalImageUrl,
          imgPublicId: finalPublicId || null
        });
        showStatus('success', 'Review updated successfully!');
        triggerCacheClear();
      } else {
        const batch = writeBatch(db);
        const newDocRef = doc(reviewsRef);

        batch.set(newDocRef, {
          name: formData.name.trim(),
          role: formData.role.trim(),
          text: formData.text.trim(),
          rating: Number(formData.rating),
          priority: insertIndex,
          image: finalImageUrl,
          imgPublicId: finalPublicId || null,
          createdAt: serverTimestamp()
        });

        reviews.forEach((review, idx) => {
          let currentPrio = review.priority || (idx + 1);
          if (currentPrio >= insertIndex) {
            const itemRef = doc(db, 'shops', shopId, 'reviews', review.id);
            batch.update(itemRef, { priority: currentPrio + 1 });
          }
        });

        await batch.commit();
        showStatus('success', 'Review added successfully!');
        triggerCacheClear();
      }

      setIsModalOpen(false);
    } catch (e) {
      showStatus('error', 'Failed to save review.'); console.error(e);
    } finally {
      setUploading(false);
    }
  };

  // ৩. ডিলিট এবং রি-অর্ডার লজিক
  const handleDeleteClick = (id) => { setDeleteConfirmId(id); };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    try {
      const itemToDelete = reviews.find(r => r.id === deleteConfirmId);

      const batch = writeBatch(db);
      const itemRef = doc(db, 'shops', shopId, 'reviews', deleteConfirmId);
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

      showStatus('success', 'Review deleted successfully.');
      triggerCacheClear();
    } catch (e) {
      showStatus('error', 'Failed to delete review.');
    } finally {
      setIsDeleting(false); setDeleteConfirmId(null);
    }
  };

  const updateReviewOrder = async (newOrderedArray) => {
    const batch = writeBatch(db);
    let hasChanges = false;
    newOrderedArray.forEach((review, index) => {
      const expectedPriority = index + 1;
      if (review.priority !== expectedPriority) {
        hasChanges = true;
        const itemRef = doc(db, 'shops', shopId, 'reviews', review.id);
        batch.update(itemRef, { priority: expectedPriority });
      }
    });

    if (hasChanges) {
      try { await batch.commit(); showStatus('success', 'Review order updated!'); triggerCacheClear(); } 
      catch (error) { showStatus('error', 'Failed to save new order.'); }
    }
  };

  const moveItem = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === reviews.length - 1) return;
    const newOrder = [...reviews];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
    updateReviewOrder(newOrder);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Loading Reviews...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10">
      
      {/* Backend Review Scrollbar CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        .admin-review-scroll::-webkit-scrollbar { width: 4px; }
        .admin-review-scroll::-webkit-scrollbar-track { background: transparent; }
        .admin-review-scroll::-webkit-scrollbar-thumb { background: #9C8465; border-radius: 4px; }
        .admin-review-scroll::-webkit-scrollbar-thumb:hover { background: #1A1917; }
      `}} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white border-[10px] border-[#1A1917] p-6 md:p-8 shadow-xl gap-6">
        <div className="text-center md:text-left">
          <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-2">Review Manager</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">Manage client testimonials</p>
        </div>
        <button onClick={handleOpenAddModal} className="w-full md:w-auto bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-2xl hover:bg-[#9C8465] transition-all active:scale-95">
          <Plus size={18} /> Add Review
        </button>
      </div>

      {/* Grid - iPad Pro এর জন্য xl ব্রেকপয়েন্ট ব্যবহার করা হয়েছে */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {reviews.length === 0 ? (
          <div className="col-span-full bg-white border-2 border-dashed border-[#1A1917]/10 p-20 text-center rounded-lg">
             <Star size={40} className="mx-auto mb-4 text-gray-200" />
             <p className="font-bold uppercase tracking-widest text-xs text-gray-300">No reviews found.</p>
             <button onClick={handleOpenAddModal} className="mt-6 text-[#9C8465] font-bold text-xs uppercase tracking-widest border-b-2 border-[#9C8465] pb-1 hover:text-[#1A1917] hover:border-[#1A1917] transition-colors">Add Your First Review</button>
          </div>
        ) : (
          reviews.map((review, index) => (
            <div key={review.id} tabIndex="0" className="relative bg-white border-[6px] border-[#1A1917] p-6 md:p-8 shadow-lg transition-all hover:-translate-y-2 group flex flex-col justify-between outline-none cursor-pointer md:cursor-default">
              
              <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-4">
                    {/* Next.js empty string error fix: added fallback placeholder */}
                    <img 
                      src={review.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.name || 'User')}&background=1A1917&color=fff&size=150`} 
                      alt={review.name} 
                      className="w-16 h-16 rounded-full object-cover grayscale border-2 border-gray-100" 
                    />
                    <div>
                      <h4 className="font-black uppercase tracking-widest text-sm text-[#1A1917]">{review.name}</h4>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9C8465]">{review.role}</span>
                      <div className="flex gap-1 mt-1">
                         {[...Array(Number(review.rating))].map((_, i) => <Star key={i} size={10} className="fill-[#9C8465] text-[#9C8465]" />)}
                      </div>
                    </div>
                 </div>

                 {/* Order Controls */}
                 <div className="flex flex-col items-center bg-gray-50 rounded-sm border border-gray-200 opacity-0 md:opacity-100 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300">
                    <button onClick={() => moveItem(index, 'up')} disabled={index === 0} className={`p-2 transition-colors ${index === 0 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-200'}`}><ChevronUp size={14} /></button>
                    <div className="w-full h-px bg-gray-200"></div>
                    <button onClick={() => moveItem(index, 'down')} disabled={index === reviews.length - 1} className={`p-2 transition-colors ${index === reviews.length - 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-200'}`}><ChevronDown size={14} /></button>
                 </div>
              </div>

              {/* Read More / Read Less Logic */}
              {(() => {
                const text = review.text || "";
                const charLimit = 120; // ব্যাকএন্ড কার্ডের জন্য লিমিট
                const shouldTruncate = text.length > charLimit;
                const isExpanded = expandedReviews[review.id];

                return (
                  <div className="mt-2 transition-all duration-300 flex flex-col items-start">
                    {/* স্ক্রলিং শুধুমাত্র এই প্যারাগ্রাফের কন্টেইনারে হবে */}
                    <div className={`${isExpanded ? 'max-h-[120px] overflow-y-auto pr-2 admin-review-scroll w-full' : 'w-full'}`}>
                      <p className="text-sm font-medium text-gray-500 italic leading-relaxed inline">
                        "{!isExpanded && shouldTruncate ? text.slice(0, charLimit).trim() + '...' : text}"
                      </p>
                    </div>
                    
                    {/* Read More বাটন */}
                    {!isExpanded && shouldTruncate && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleReadMore(review.id); }} 
                        className="text-[10px] font-bold uppercase tracking-widest text-[#9C8465] hover:text-[#1A1917] transition-colors mt-3"
                      >
                        Read More
                      </button>
                    )}
                    
                    {/* Read Less বাটন (স্ক্রল এরিয়ার বাইরে) */}
                    {isExpanded && shouldTruncate && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleReadMore(review.id); }} 
                        className="text-[10px] font-bold uppercase tracking-widest text-[#9C8465] hover:text-[#1A1917] transition-colors mt-3"
                      >
                        Read Less
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* Action Buttons - অদৃশ্য থাকলেও ক্লিক করা যাবে (Admin convenience) */}
              <div className="absolute top-4 right-20 flex gap-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300">
                 <button onClick={() => handleOpenEditModal(review)} className="p-2 bg-[#1A1917] text-white rounded-md hover:bg-[#9C8465] transition-colors"><Edit3 size={14} /></button>
                 <button onClick={() => handleDeleteClick(review.id)} className="p-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-lg text-[#1A1917]">{editId ? 'Edit Review' : 'Add Review'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto">
              <form id="reviewForm" onSubmit={handleSubmit} className="space-y-6">
                
                {/* Image Section */}
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Client Photo (Optional)</label>
                  <div className="flex items-center gap-6">
                    <div className="relative w-24 h-24 border-2 border-dashed border-gray-300 rounded-full overflow-hidden shrink-0 group flex items-center justify-center bg-gray-50">
                       {imagePreview ? (
                         <img src={imagePreview} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="Preview" />
                       ) : (
                         <ImageIcon size={24} className="text-gray-400 group-hover:text-[#9C8465]" />
                       )}
                       <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" />
                    </div>
                    <div className="flex-1">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LinkIcon size={14} className="text-gray-400" /></div>
                        <input type="url" value={externalUrl} onChange={handleUrlChange} placeholder="Paste Image URL..." className="w-full p-3 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-md" />
                      </div>
                      <p className="text-[9px] font-bold text-gray-400 mt-2 uppercase">Upload a photo or paste a link.</p>
                    </div>
                  </div>
                </div>

                {/* Input Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Client Name *</label>
                    <input type="text" name="name" required value={formData.name} onChange={handleInputChange} placeholder="e.g. John Doe" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Role / Title</label>
                    <input type="text" name="role" value={formData.role} onChange={handleInputChange} placeholder="e.g. Entrepreneur" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Rating</label>
                    <select name="rating" value={formData.rating} onChange={handleInputChange} className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors cursor-pointer rounded-sm bg-white">
                      <option value="5">5 Stars - Excellent</option>
                      <option value="4">4 Stars - Very Good</option>
                      <option value="3">3 Stars - Good</option>
                      <option value="2">2 Stars - Fair</option>
                      <option value="1">1 Star - Poor</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Index Position</label>
                    <input type="number" name="priority" min="1" value={formData.priority} onChange={handleInputChange} placeholder="e.g. 1" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm" />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Review Text *</label>
                  <textarea name="text" required value={formData.text} onChange={handleInputChange} rows="4" placeholder="Client's testimonial here..." className="w-full p-3 border-2 border-gray-100 font-medium italic text-sm outline-none focus:border-[#9C8465] transition-colors placeholder:text-gray-300 rounded-sm resize-none"></textarea>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 shrink-0">
               <button type="button" onClick={() => setIsModalOpen(false)} disabled={uploading} className="px-6 py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] transition-colors disabled:opacity-50">Cancel</button>
               <button type="submit" form="reviewForm" disabled={uploading} className="bg-[#1A1917] text-white px-8 py-3 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50">
                 {uploading ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editId ? 'Update Review' : 'Save Review')}
               </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm border-[8px] border-[#1A1917] p-8 shadow-2xl text-center animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="overflow-y-auto">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shrink-0"><Trash2 size={24} /></div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Delete Review?</h2>
              <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed">This action cannot be undone.</p>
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