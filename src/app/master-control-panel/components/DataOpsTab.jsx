import React, { useState, useEffect } from 'react';
import { Loader2, Store, CheckCircle, AlertCircle, Zap, Code, Plus, Trash2, Send, ExternalLink, ChevronDown, ChevronUp, Search, FileJson, X, UploadCloud, RefreshCw } from 'lucide-react';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

export default function DataOpsTab({ shops, loadingShops, fetchShops, handleMagicLogin }) {

  // --- Instant Preview States ---
  const [isAddingToQueue, setIsAddingToQueue] = useState(false);

  // --- Shop Creation States ---
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({ shopName: '', ownerName: '', ownerEmail: '', password: '' });
  const [loadingShop, setLoadingShop] = useState(false);
  const [shopStatus, setShopStatus] = useState({ type: '', message: '' });

  // --- Shop Deletion States ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [shopToDelete, setShopToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState({ type: '', message: '' });

  // --- Search State ---
  const [searchQuery, setSearchQuery] = useState('');

  // --- Push Data States ---
  const [pushTarget, setPushTarget] = useState('all');
  const [selectedTargetShops, setSelectedTargetShops] = useState([]); 
  const [targetSearchQuery, setTargetSearchQuery] = useState(''); 
  const [pushMode, setPushMode] = useState('quick');
  const [isPushing, setIsPushing] = useState(false);
  const [pushStatus, setPushStatus] = useState({ type: '', message: '' });

  const [quickType, setQuickType] = useState('services');
  const [quickInput, setQuickInput] = useState({});
  const [quickList, setQuickList] = useState([]);

  const [isUploadingQuickImg, setIsUploadingQuickImg] = useState(false);
  const [isClearingQueue, setIsClearingQueue] = useState(false);

  // --- JSON Templates ---
  const jsonTemplates = {
    services: `{
  "services": [
    {
      "name": "Signature Haircut (Required)",
      "priority": 1,
      "category": "Hair | Beard | Face | Body | Packages (Required)",
      "price": "$40 | Free (Required)",
      "duration": "45 min | 1 Hour | 1.5 Hours",
      "image": "https://example.com/cover.jpg",
      "description": "Brief description goes here..."
    }
  ]
}`,

    gallery: `{
  "gallery": [
    {
      "title": "Classic Skin Fade (Required)",
      "priority": 1,
      "category": "Hair Cuts | Beard Styles | Face & Skin | Body & Spa | The Shop | Clients (Required)",
      "image": "https://example.com/image.jpg (Required)"
    }
  ]
}`,

    team: `{
  "team": [
    {
      "name": "Thomas Shelby (Required)",
      "priority": 1,
      "role": "Senior Stylist (Required)",
      "instagram": "https://instagram.com/username",
      "image": "https://example.com/portrait.jpg (Required)"
    }
  ]
}`,

    pricing: `{
  "pricing": [
    {
      "name": "Skin Fade (Required)",
      "priority": 1,
      "category": "Hair Cuts | Beard & Shave | Face & Skin | Body & Spa | Packages (Required)",
      "price": "$40 | Free (Required)",
      "duration": "30 min | 1 Hour | 1.5 Hour (Required)"
    }
  ]
}`,

    reviews: `{
  "reviews": [
    {
      "name": "John Doe (Required)",
      "priority": 1,
      "role": "Entrepreneur",
      "rating": 5 (Required),
      "image": "https://example.com/client.jpg",
      "text": "Client testimonial text goes here... (Required)"
    }
  ]
}`,

    all: `{
  "services": [
    {
      "name": "Signature Haircut (Required)",
      "priority": 1,
      "category": "Hair | Beard | Face | Body | Packages (Required)",
      "price": "$40 | Free (Required)",
      "duration": "45 min | 1 Hour | 1.5 Hours",
      "image": "https://example.com/cover.jpg",
      "description": "Brief description goes here..."
    }
  ],
  "gallery": [
    {
      "title": "Classic Skin Fade (Required)",
      "priority": 1,
      "category": "Hair Cuts | Beard Styles | Face & Skin | Body & Spa | The Shop | Clients (Required)",
      "image": "https://example.com/image.jpg (Required)"
    }
  ],
  "team": [
    {
      "name": "Thomas Shelby (Required)",
      "priority": 1,
      "role": "Senior Stylist (Required)",
      "instagram": "https://instagram.com/username",
      "image": "https://example.com/portrait.jpg (Required)"
    }
  ],
  "pricing": [
    {
      "name": "Skin Fade (Required)",
      "priority": 1,
      "category": "Hair Cuts | Beard & Shave | Face & Skin | Body & Spa | Packages (Required)",
      "price": "$40 | Free (Required)",
      "duration": "30 min | 1 Hour | 1.5 Hour (Required)"
    }
  ],
  "reviews": [
    {
      "name": "John Doe (Required)",
      "priority": 1,
      "role": "Entrepreneur",
      "rating": 5 (Required),
      "image": "https://example.com/client.jpg",
      "text": "Client testimonial text goes here... (Required)"
    }
  ]
}`
  };
  const [advancedJson, setAdvancedJson] = useState(jsonTemplates.services);

  const handleCreateShop = async (e) => {
    e.preventDefault();
    setLoadingShop(true);
    setShopStatus({ type: '', message: '' });

    try {
      const response = await fetch('/api/create-tenant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (response.ok) {
        setShopStatus({ type: 'success', message: `Shop created! Shop ID: ${data.shopId}` });
        setFormData({ shopName: '', ownerName: '', ownerEmail: '', password: '' });
        fetchShops();
        setTimeout(() => setIsCreateModalOpen(false), 2000);
      } else {
        setShopStatus({ type: 'error', message: data.error || 'Failed to create shop.' });
      }
    } catch (error) {
      setShopStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setLoadingShop(false);
    }
  };

  const initiateDeleteShop = (shopId) => {
    setShopToDelete(shopId);
    setDeleteStatus({ type: '', message: '' });
    setIsDeleteModalOpen(true);
  };

  const executeDeleteShop = async () => {
    setIsDeleting(true);
    setDeleteStatus({ type: '', message: '' });

    try {
      const response = await fetch('/api/delete-shop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopId: shopToDelete }),
      });
      
      const data = await response.json();

      if (response.ok) {
        // --- CLOUDINARY FOLDER CLEANUP ---
        fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folder_path: `shops/${shopToDelete}` })
        }).catch(err => console.log("Cloudinary folder cleanup failed", err));
        
        setDeleteStatus({ type: 'success', message: data.message });
        fetchShops();
        setTimeout(() => {
          setIsDeleteModalOpen(false);
          setShopToDelete(null);
        }, 2000);
      } else {
        setDeleteStatus({ type: 'error', message: data.error || 'Failed to delete shop.' });
      }
    } catch (error) {
      setDeleteStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setIsDeleting(false);
    }
  };

  // --- Handle Global Image Paste / Upload (Preview Only) ---
  const handleQuickImageUpload = async (eOrFile) => {
    const file = eOrFile?.target?.files ? eOrFile.target.files[0] : eOrFile;
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB.');
      return;
    }

    try {
      const base64Data = await fileToBase64(file);
      // শুধু ব্রাউজারে প্রিভিউ এবং পেন্ডিং হিসেবে সেভ রাখছি
      setQuickInput(prev => ({ 
        ...prev, 
        image: base64Data, // ইনস্ট্যান্ট প্রিভিউ দেখানোর জন্য
        pendingImageBase64: base64Data // "Add to Queue" তে ক্লিক করলে আপলোড হবে
      }));
    } catch (err) {
      console.error(err);
      alert("Failed to read image file.");
    }
  };

  // --- Smart Global Paste (Magnet) ---
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      // Only active if Quick Form is open and it's an image-supported type
      if (pushMode !== 'quick') return;
      if (quickType === 'pricing') return; // Pricing has no image field
      
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          
          e.preventDefault();
          const file = items[i].getAsFile();
          if (file) {
            handleQuickImageUpload(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [pushMode, quickType]);

  // --- Clear Entire Queue & Associated Unsaved Images ---
  const handleClearQueue = async () => {
    if (!window.confirm("Are you sure you want to clear the queue? Unsaved images will be permanently deleted.")) return;
    
    setIsClearingQueue(true);
    try {
      // কিউ লিস্টে থাকা সব ইমেজের আইডি ধরে ডিলিট করা
      const deletePromises = quickList
        .filter(item => item.tempPublicId)
        .map(item => fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: item.tempPublicId })
        }));
      
      await Promise.all(deletePromises);
      
      // ইনপুট বক্সে যদি কোনো ইমেজ আটকে থাকে, সেটাও ডিলিট করা
      if (quickInput.tempPublicId) {
        await fetch('/api/cloudinary', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: quickInput.tempPublicId })
        });
      }

      setQuickList([]);
      setQuickInput({});
      setPushStatus({ type: 'success', message: 'Queue and temporary images cleared successfully.' });
    } catch (error) {
      console.error(error);
      setPushStatus({ type: 'error', message: 'Failed to clear some images from Cloudinary.' });
    } finally {
      setIsClearingQueue(false);
    }
  };

  // --- Remove Single Item from Queue & Cloudinary ---
  const handleRemoveFromQueue = async (idx) => {
    const item = quickList[idx];
    
    // যদি ইমেজ থাকে এবং তার টেম্পোরারি আইডি থাকে, তবে ক্লাউডিনারি থেকে মুছবে
    if (item.tempPublicId) {
      fetch('/api/cloudinary', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public_id: item.tempPublicId })
      }).catch(err => console.log("Silent cleanup failed", err));
    }
    
    // এরপর লিস্ট থেকে সরিয়ে দেবে
    setQuickList(quickList.filter((_, i) => i !== idx));
  };

  const handleAddQuickItem = async () => {
    if (Object.keys(quickInput).length === 0) return;

    // Strict Validation Logic
    if (quickType === 'services' && (!quickInput.name || !quickInput.category || !quickInput.price)) {
      setPushStatus({ type: 'error', message: 'Name, Category, and Price are required for Services.' });
      return;
    } else if (quickType === 'team' && (!quickInput.name || !quickInput.role || !quickInput.image)) {
      setPushStatus({ type: 'error', message: 'Name, Role, and Image are required for Team.' });
      return;
    } else if (quickType === 'gallery' && (!quickInput.title || !quickInput.category || !quickInput.image)) {
      setPushStatus({ type: 'error', message: 'Title, Category, and Image are required for Gallery.' });
      return;
    } else if (quickType === 'pricing' && (!quickInput.name || !quickInput.category || !quickInput.price || !quickInput.duration)) {
      setPushStatus({ type: 'error', message: 'Name, Category, Price, and Duration are required for Pricing.' });
      return;
    } else if (quickType === 'reviews' && (!quickInput.name || !quickInput.text)) {
      setPushStatus({ type: 'error', message: 'Name and Text are required for Reviews.' });
      return;
    }

    setPushStatus({ type: '', message: '' }); // Clear error
    setIsAddingToQueue(true);

    try {
      let finalImageUrl = quickInput.image;
      let finalTempPublicId = quickInput.tempPublicId || null;

      // যদি পেন্ডিং Base64 ইমেজ থাকে, তবে এখন ক্লাউডিনারিতে আপলোড হবে
      if (quickInput.pendingImageBase64) {
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: quickInput.pendingImageBase64,
            folder: 'shops/global_queue'
          })
        });
        const uploadData = await response.json();
        if (!uploadData.success) throw new Error("Upload failed");

        finalImageUrl = uploadData.url;
        finalTempPublicId = uploadData.public_id;
      }

      // pendingImageBase64 বাদ দিয়ে ফ্রেশ ডেটা তৈরি করা হচ্ছে
      const { pendingImageBase64, ...cleanInput } = quickInput;

      const itemWithType = { 
        ...cleanInput, 
        image: finalImageUrl,
        tempPublicId: finalTempPublicId,
        _type: quickType 
      };

      setQuickList([...quickList, itemWithType]);
      setQuickInput({});
    } catch (error) {
      console.error("Queue Upload Error:", error);
      setPushStatus({ type: 'error', message: 'Failed to process image for queue.' });
    } finally {
      setIsAddingToQueue(false);
    }
  };

  const handleExecutePush = async () => {
    setIsPushing(true);
    setPushStatus({ type: '', message: '' });

    let payload = {};

    if (pushMode === 'quick') {
      if (quickList.length === 0) {
        setPushStatus({ type: 'error', message: 'Please add at least one item to push.' });
        setIsPushing(false);
        return;
      }

      quickList.forEach(item => {
        const type = item._type;
        if (!payload[type]) payload[type] = [];
        
        // Extract tempPublicId so it DOES NOT go to Firebase
        const { _type, serialIndex, priority, rating, tempPublicId, ...cleanItem } = item;
        
        // 1. Force Priority to be a Number
        const itemPriority = priority || serialIndex;
        cleanItem.priority = itemPriority ? Number(itemPriority) : 999;
        
        // 2. Force Rating to be a Number for Reviews
        if (type === 'reviews') {
           cleanItem.rating = rating ? Number(rating) : 5;
        }

        // 3. Setup Instagram object for Team
        if (type === 'team') {
           cleanItem.socials = { instagram: cleanItem.instagram || "#" };
           delete cleanItem.instagram;
        }

        // 4. Force imgPublicId to be null for Firebase
        if (cleanItem.image) {
           cleanItem.imgPublicId = null; 
        }

        payload[type].push(cleanItem);
      });

    } else {
      try {
        const rawPayload = JSON.parse(advancedJson);
        payload = {};
        // Force Number types and structured data on Advanced JSON payload
        Object.keys(rawPayload).forEach(collection => {
           payload[collection] = rawPayload[collection].map(item => {
              const formattedItem = {
                ...item,
                priority: item.priority ? Number(item.priority) : 999,
                ...(collection === 'reviews' && { rating: item.rating ? Number(item.rating) : 5 }),
                ...(collection === 'team' && { socials: { instagram: item.instagram || "#" } }),
                ...(item.image && { imgPublicId: null }) 
              };
              if (collection === 'team') delete formattedItem.instagram;
              return formattedItem;
           });
        });
      } catch (error) {
        setPushStatus({ type: 'error', message: 'Invalid JSON format in Advanced Config.' });
        setIsPushing(false);
        return;
      }
    }

    // Target Setup
    const target = pushTarget === 'all' ? 'all' : selectedTargetShops;
    
    if (pushTarget === 'selective' && selectedTargetShops.length === 0) {
      setPushStatus({ type: 'error', message: 'Please select at least one shop to push data.' });
      setIsPushing(false);
      return;
    }

    try {
      const response = await fetch('/api/master-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, payload }), 
      });
      const data = await response.json();

      if (response.ok) {
        setPushStatus({ type: 'success', message: data.message });
        setQuickList([]);
      } else {
        setPushStatus({ type: 'error', message: data.error || 'Push failed.' });
      }
    } catch (error) {
      setPushStatus({ type: 'error', message: 'Network error during push.' });
    } finally {
      setIsPushing(false);
    }
  };

  // Directory Filter
  const filteredShops = shops.filter(shop =>
    shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shop.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Target List Filter
  const filteredTargetShops = shops.filter(shop =>
    shop.name.toLowerCase().includes(targetSearchQuery.toLowerCase()) ||
    shop.id.toLowerCase().includes(targetSearchQuery.toLowerCase())
  );

  const handleTargetShopToggle = (id) => {
    if (selectedTargetShops.includes(id)) {
      setSelectedTargetShops(selectedTargetShops.filter(shopId => shopId !== id));
    } else {
      setSelectedTargetShops([...selectedTargetShops, id]);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      
      {/* MODAL: CREATE NEW SHOP */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1917]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-sm shadow-2xl max-w-2xl w-full border-[6px] border-[#1A1917] relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => { setIsCreateModalOpen(false); setShopStatus({ type: '', message: '' }); }}
              className="absolute top-6 right-6 text-gray-400 hover:text-red-500 transition-colors outline-none"
            >
              <X size={24} />
            </button>

            <h2 className="text-lg font-black uppercase tracking-widest mb-6 border-b-2 border-gray-100 pb-4 flex items-center gap-2">
              <Plus size={20} className="text-[#9C8465]" /> Onboard New Client Shop
            </h2>

            {shopStatus.message && (
              <div className={`mb-6 p-4 rounded-sm font-bold text-xs uppercase tracking-wider flex items-center gap-2 ${shopStatus.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {shopStatus.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />} {shopStatus.message}
              </div>
            )}

            <form onSubmit={handleCreateShop} className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Shop Name</label>
                  <input required name="shopName" value={formData.shopName} onChange={e => setFormData({ ...formData, shopName: e.target.value })} type="text" placeholder="e.g. Master Barbers" className="w-full p-4 border-2 border-gray-100 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Owner Name</label>
                  <input required name="ownerName" value={formData.ownerName} onChange={e => setFormData({ ...formData, ownerName: e.target.value })} type="text" placeholder="e.g. John Doe" className="w-full p-4 border-2 border-gray-100 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Owner Email</label>
                  <input required name="ownerEmail" value={formData.ownerEmail} onChange={e => setFormData({ ...formData, ownerEmail: e.target.value })} type="email" placeholder="john@example.com" className="w-full p-4 border-2 border-gray-100 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm bg-gray-50" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500">Temporary Password</label>
                  <input required name="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} type="password" placeholder="Min 6 characters" className="w-full p-4 border-2 border-gray-100 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm bg-gray-50" />
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t-2 border-gray-100">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 py-4 font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-colors rounded-sm">
                  Cancel
                </button>
                <button type="submit" disabled={loadingShop} className="flex-1 bg-[#1A1917] text-white py-4 font-black uppercase tracking-widest text-xs hover:bg-[#9C8465] transition-colors active:scale-95 flex justify-center items-center gap-2 rounded-sm">
                  {loadingShop ? <Loader2 size={16} className="animate-spin" /> : 'Create Shop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: DELETE SHOP CONFIRMATION */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-sm shadow-2xl max-w-md w-full border-t-[6px] border-red-600 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => { setIsDeleteModalOpen(false); setShopToDelete(null); }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 transition-colors outline-none"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle size={32} className="text-red-600" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-widest text-[#1A1917]">Danger Zone</h2>
              <p className="text-xs font-bold text-gray-500 mt-2 leading-relaxed">
                You are about to permanently delete <span className="text-red-600 uppercase">"{shopToDelete}"</span>. This will destroy all data and the associated admin user account.
              </p>
            </div>

            {deleteStatus.message && (
              <div className={`mb-6 p-4 rounded-sm font-bold text-xs uppercase tracking-wider flex items-center gap-2 ${deleteStatus.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {deleteStatus.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />} {deleteStatus.message}
              </div>
            )}

            <div className="flex gap-4 pt-6 border-t-2 border-gray-100">
              <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 py-4 font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-colors rounded-sm">
                Cancel
              </button>
              <button onClick={executeDeleteShop} disabled={isDeleting} className="flex-1 bg-red-600 text-white py-4 font-black uppercase tracking-widest text-xs hover:bg-red-700 transition-colors active:scale-95 flex justify-center items-center gap-2 rounded-sm shadow-md">
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: ACTIVE SHOPS DIRECTORY & SEARCH */}
      <div className="bg-white p-6 rounded-sm shadow-xl border-[4px] border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2"><Store size={18} className="text-[#9C8465]" /> Active Shops Directory</h2>
            <span className="bg-[#1A1917] text-white text-[10px] px-2 py-1 font-bold rounded-sm">{shops.length} Total</span>
          </div>

          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-72">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={14} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by Shop Name or ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 p-3 border-2 border-gray-100 focus:border-[#9C8465] outline-none font-bold text-xs rounded-sm bg-gray-50"
              />
            </div>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#1A1917] text-white px-6 py-3 font-black uppercase tracking-widest text-[10px] hover:bg-[#9C8465] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm whitespace-nowrap"
            >
              <Plus size={16} /> Add New Shop
            </button>
          </div>
        </div>

        <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {loadingShops ? (
            <div className="flex justify-center p-8"><Loader2 size={24} className="animate-spin text-[#9C8465]" /></div>
          ) : filteredShops.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredShops.map(shop => (
                <div key={shop.id} className="p-4 border-2 border-gray-100 rounded-sm hover:border-[#9C8465] transition-all group flex justify-between items-center bg-gray-50 hover:bg-white shadow-sm">
                  <div className="overflow-hidden pr-2">
                    <h3 className="font-bold text-xs uppercase tracking-wide text-[#1A1917] mb-1 truncate">{shop.name}</h3>
                    <p className="text-[10px] font-medium text-gray-500 truncate">{shop.id}</p>
                  </div>
                  
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => initiateDeleteShop(shop.id)}
                      className="bg-white border-2 border-gray-200 p-2 rounded-sm text-gray-400 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all"
                      title="Delete Shop"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      onClick={() => handleMagicLogin(shop.id)}
                      className="bg-white border-2 border-gray-200 p-2 rounded-sm text-[#9C8465] hover:bg-[#1A1917] hover:border-[#1A1917] hover:text-white transition-all"
                      title="Magic Login"
                    >
                      <ExternalLink size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-8 text-gray-400 text-xs font-bold uppercase tracking-widest">
              No shops found matching "{searchQuery}"
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: GLOBAL DATA PUSH */}
      <div className="bg-white p-8 rounded-sm shadow-xl border-[6px] border-[#9C8465]">
        <h2 className="text-lg font-black uppercase tracking-widest mb-6 border-b-2 border-gray-100 pb-4 flex items-center gap-2"><Send size={20} /> Global Data Operations</h2>

        {pushStatus.message && (
          <div className={`mb-6 p-4 rounded-sm font-bold text-sm flex items-center gap-3 ${pushStatus.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {pushStatus.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />} {pushStatus.message}
          </div>
        )}

        {/* TARGET DESTINATION AREA */}
        <div className="bg-gray-50 p-6 mb-6 border-l-4 border-[#1A1917]">
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4 block">Target Destination</label>
          <div className="flex flex-col md:flex-row gap-6 items-start">
            
            <select
              value={pushTarget} onChange={e => { setPushTarget(e.target.value); setSelectedTargetShops([]); setTargetSearchQuery(''); }}
              className="p-3 border-2 border-gray-200 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm bg-white cursor-pointer w-full md:w-64 shrink-0"
            >
              <option value="all">Broadcast to ALL Shops ({shops.length})</option>
              <option value="selective">Select Specific Shops</option>
            </select>

            {pushTarget === 'selective' && (
              <div className="w-full flex flex-col gap-3">
                <div className="relative w-full">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={14} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search shops to push data..."
                    value={targetSearchQuery}
                    onChange={e => setTargetSearchQuery(e.target.value)}
                    className="w-full pl-10 p-3 border-2 border-gray-200 focus:border-[#9C8465] outline-none font-bold text-xs rounded-sm bg-white"
                  />
                </div>
                
                <div className="border-2 border-gray-200 rounded-sm max-h-[220px] overflow-y-auto custom-scrollbar bg-white">
                  {filteredTargetShops.length > 0 ? (
                    filteredTargetShops.map(shop => (
                      <label key={shop.id} className="flex items-center gap-3 p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors last:border-b-0">
                        <input 
                          type="checkbox" 
                          checked={selectedTargetShops.includes(shop.id)}
                          onChange={() => handleTargetShopToggle(shop.id)}
                          className="w-4 h-4 accent-[#9C8465] cursor-pointer"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-[#1A1917] uppercase tracking-wide">{shop.name}</span>
                          <span className="text-[10px] text-gray-500 font-medium">{shop.id}</span>
                        </div>
                      </label>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">
                      No shops found
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center px-1">
                   <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{selectedTargetShops.length} Selected</span>
                   <div className="flex gap-4">
                     <button onClick={() => setSelectedTargetShops([])} className="text-[10px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-widest transition-colors">Clear</button>
                     <button onClick={() => {
                       const visibleIds = filteredTargetShops.map(s => s.id);
                       const merged = Array.from(new Set([...selectedTargetShops, ...visibleIds]));
                       setSelectedTargetShops(merged);
                     }} className="text-[10px] font-bold text-[#9C8465] hover:text-[#1A1917] uppercase tracking-widest transition-colors">Select All Visible</button>
                   </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex mb-6 border-2 border-gray-100 rounded-sm overflow-hidden">
          <button onClick={() => setPushMode('quick')} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${pushMode === 'quick' ? 'bg-[#1A1917] text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
            <Zap size={16} /> Quick Form
          </button>
          <button onClick={() => setPushMode('advanced')} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${pushMode === 'advanced' ? 'bg-[#1A1917] text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
            <Code size={16} /> Advanced JSON
          </button>
        </div>

        {pushMode === 'quick' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="w-full md:w-1/3">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Data Type</label>
              <select
                value={quickType} onChange={e => { setQuickType(e.target.value); setQuickInput({}); }}
                className="w-full p-3 border-2 border-[#1A1917] outline-none font-bold text-sm rounded-sm cursor-pointer bg-gray-50"
              >
                <option value="services">Services (Create New Service)</option>
                <option value="team">Team (Add Artisan)</option>
                <option value="gallery">Gallery (Add to Lookbook)</option>
                <option value="pricing">Pricing (Add New Price)</option>
                <option value="reviews">Reviews (Add Review)</option>
              </select>
            </div>

            <div className="bg-gray-50 p-6 border-2 border-gray-200 rounded-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* --- Shared Magnet Upload Box (For types that need images) --- */}
                {['services', 'team', 'gallery', 'reviews'].includes(quickType) && (
                  <div className="col-span-1 md:col-span-2 mb-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Image / Cover Photo</label>
                    <div className="relative border-2 border-dashed border-gray-300 hover:border-[#9C8465] p-6 text-center bg-white transition-colors cursor-pointer group min-h-[140px] flex flex-col items-center justify-center rounded-sm">
                      {quickInput.image ? (
                         <div className="absolute inset-0 w-full h-full p-2">
                            <img src={quickInput.image} className="w-full h-full object-contain rounded opacity-90" alt="Preview" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded">
                                <span className="bg-[#1A1917] text-white px-4 py-2 text-[10px] font-black uppercase tracking-widest">Change Image</span>
                            </div>
                         </div>
                      ) : (
                         <>
                           {isUploadingQuickImg ? (
                             <Loader2 size={28} className="mx-auto mb-2 text-[#9C8465] animate-spin" />
                           ) : (
                             <UploadCloud size={28} className="mx-auto mb-2 text-gray-400 group-hover:text-[#9C8465] transition-colors" />
                           )}
                           <p className="text-[10px] font-bold uppercase text-gray-500 group-hover:text-[#9C8465] transition-colors">
                             {isUploadingQuickImg ? 'Uploading to Cloudinary...' : 'Click or Paste (Ctrl+V) Image Here'}
                           </p>
                           <p className="text-[9px] font-normal normal-case text-gray-400 mt-1">JPG, PNG (Max 2MB)</p>
                         </>
                      )}
                      <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && handleQuickImageUpload(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    </div>
                    <input type="text" placeholder="Or Paste Direct Image URL Here...  [Mandatory for Gallery / Team]" value={quickInput.image || ''} onChange={e => setQuickInput({ ...quickInput, image: e.target.value })} className="w-full mt-3 p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465] rounded-sm" />
                  </div>
                )}

                {/* --- Input Fields depending on Type --- */}
                {quickType === 'services' && (
                  <>
                    <input type="text" placeholder="Service Name (e.g. Signature Haircut) *" value={quickInput.name || ''} onChange={e => setQuickInput({ ...quickInput, name: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="number" placeholder="Serial Index (e.g. 1)" value={quickInput.priority || ''} onChange={e => setQuickInput({ ...quickInput, priority: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <select value={quickInput.category || ''} onChange={e => setQuickInput({ ...quickInput, category: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold uppercase outline-none focus:border-[#9C8465] cursor-pointer">
                      <option value="">Select Category *</option>
                      <option value="Hair">Hair</option>
                      <option value="Beard">Beard</option>
                      <option value="Face">Face</option>
                      <option value="Body">Body</option>
                      <option value="Packages">Packages</option>
                    </select>
                    <input type="text" placeholder="Price (e.g. $40) *" value={quickInput.price || ''} onChange={e => setQuickInput({ ...quickInput, price: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="text" placeholder="Duration (e.g. 45 min)" value={quickInput.duration || ''} onChange={e => setQuickInput({ ...quickInput, duration: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <textarea placeholder="Description" value={quickInput.description || ''} onChange={e => setQuickInput({ ...quickInput, description: e.target.value })} className="col-span-1 md:col-span-2 p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" rows="2"></textarea>
                  </>
                )}
                {quickType === 'team' && (
                  <>
                    <input type="text" placeholder="Full Name (e.g. Thomas Shelby) *" value={quickInput.name || ''} onChange={e => setQuickInput({ ...quickInput, name: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="number" placeholder="Serial Index (e.g. 1)" value={quickInput.priority || ''} onChange={e => setQuickInput({ ...quickInput, priority: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="text" placeholder="Professional Role (e.g. Senior Stylist) *" value={quickInput.role || ''} onChange={e => setQuickInput({ ...quickInput, role: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="text" placeholder="Instagram Link (Optional)" value={quickInput.instagram || ''} onChange={e => setQuickInput({ ...quickInput, instagram: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                  </>
                )}
                {quickType === 'gallery' && (
                  <>
                    <input type="text" placeholder="Photo Title (e.g. Classic Skin Fade) *" value={quickInput.title || ''} onChange={e => setQuickInput({ ...quickInput, title: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <select value={quickInput.category || ''} onChange={e => setQuickInput({ ...quickInput, category: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold uppercase outline-none focus:border-[#9C8465] cursor-pointer">
                      <option value="">Select Category *</option>
                      <option value="Hair Cuts">Hair Cuts</option>
                      <option value="Beard Styles">Beard Styles</option>
                      <option value="Face & Skin">Face & Skin</option>
                      <option value="Body & Spa">Body & Spa</option>
                      <option value="The Shop">The Shop</option>
                      <option value="Clients">Clients</option>
                    </select>
                    <input type="number" placeholder="Serial Index (e.g. 1)" value={quickInput.priority || ''} onChange={e => setQuickInput({ ...quickInput, priority: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                  </>
                )}
                {quickType === 'pricing' && (
                  <>
                    <input type="text" placeholder="Service Name (e.g. Skin Fade) *" value={quickInput.name || ''} onChange={e => setQuickInput({ ...quickInput, name: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <select value={quickInput.category || ''} onChange={e => setQuickInput({ ...quickInput, category: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold uppercase outline-none focus:border-[#9C8465] cursor-pointer">
                      <option value="">Select Category *</option>
                      <option value="Hair Cuts">Hair Cuts</option>
                      <option value="Beard Styles">Beard Styles</option>
                      <option value="Face & Skin">Face & Skin</option>
                      <option value="Body & Spa">Body & Spa</option>
                      <option value="Packages">Packages</option>
                    </select>
                    <input type="text" placeholder="Price (e.g. $40) *" value={quickInput.price || ''} onChange={e => setQuickInput({ ...quickInput, price: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="text" placeholder="Duration (e.g. 30 min) *" value={quickInput.duration || ''} onChange={e => setQuickInput({ ...quickInput, duration: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="number" placeholder="Serial Index (e.g. 1)" value={quickInput.priority || ''} onChange={e => setQuickInput({ ...quickInput, priority: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                  </>
                )}
                {quickType === 'reviews' && (
                  <>
                    <input type="text" placeholder="Client Name (e.g. John Doe) *" value={quickInput.name || ''} onChange={e => setQuickInput({ ...quickInput, name: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <input type="text" placeholder="Role / Title (e.g. Entrepreneur)" value={quickInput.role || ''} onChange={e => setQuickInput({ ...quickInput, role: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <select value={quickInput.rating || ''} onChange={e => setQuickInput({ ...quickInput, rating: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465] cursor-pointer">
                      <option value="">Select Rating *</option>
                      <option value="5">5 Stars - Excellent</option>
                      <option value="4">4 Stars - Very Good</option>
                      <option value="3">3 Stars - Average</option>
                      <option value="2">2 Stars - Poor</option>
                      <option value="1">1 Star - Terrible</option>
                    </select>
                    <input type="number" placeholder="Index Position (e.g. 1)" value={quickInput.priority || ''} onChange={e => setQuickInput({ ...quickInput, priority: e.target.value })} className="p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" />
                    <textarea placeholder="Review Text / Testimonial... *" value={quickInput.text || ''} onChange={e => setQuickInput({ ...quickInput, text: e.target.value })} className="col-span-1 md:col-span-2 p-3 border-2 border-gray-200 text-sm font-bold outline-none focus:border-[#9C8465]" rows="3"></textarea>
                  </>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button 
                  onClick={handleAddQuickItem} 
                  disabled={isAddingToQueue}
                  className="w-full bg-[#1A1917] text-white py-4 font-black uppercase tracking-widest text-[10px] hover:bg-[#9C8465] transition-colors active:scale-95 flex justify-center items-center gap-2 rounded-sm disabled:opacity-70"
                >
                  {isAddingToQueue ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} 
                  {isAddingToQueue ? 'Processing...' : 'Add to Queue'}
                </button>
              </div>
            </div>

            {quickList.length > 0 && (
              <div className="bg-white border-2 border-dashed border-[#9C8465] p-6 rounded-sm shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Mixed Push Queue ({quickList.length} items)</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider hidden sm:inline">Ready to broadcast</span>
                    {/* Clear Global Queue Button */}
                    <button 
                      onClick={handleClearQueue} 
                      disabled={isClearingQueue}
                      className="text-[9px] font-black uppercase tracking-widest text-red-500 hover:text-white bg-red-50 hover:bg-red-500 px-3 py-1.5 rounded-sm transition-colors flex items-center gap-1"
                    >
                      {isClearingQueue ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} Clear Queue
                    </button>
                  </div>
                </div>
                <ul className="space-y-2">
                  {quickList.map((item, idx) => (
                    <li key={idx} className="bg-gray-50 p-4 text-xs font-bold flex justify-between items-center border border-gray-200 rounded-sm hover:border-[#1A1917] transition-colors">
                      <div className="flex items-center gap-4">
                        {item.image && (
                          <div className="w-12 h-12 shrink-0 bg-white border border-gray-200 rounded-sm overflow-hidden">
                            <img src={item.image} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex flex-col">
                          <span className="text-[#1A1917] uppercase tracking-wide">
                            {item._type.toUpperCase()} - {item.name || item.title || 'Untitled Item'}
                          </span>
                          {(item.price || item.role || item.category) && <span className="text-[10px] text-gray-500 tracking-widest mt-1">{item.price || item.role || item.category}</span>}
                        </div>
                      </div>
                      <button onClick={() => handleRemoveFromQueue(idx)} className="text-red-400 hover:text-red-600 bg-white p-2 rounded-sm shadow-sm border border-gray-200"><Trash2 size={16} /></button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {pushMode === 'advanced' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-3 gap-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
                <FileJson size={14} /> JSON Payload <span className="text-red-500 normal-case tracking-normal font-normal">*Must be valid format</span>
              </label>

              <div className="flex flex-wrap gap-2">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center mr-2">Templates:</span>
                {Object.keys(jsonTemplates).map((key) => (
                  <button
                    key={key}
                    onClick={() => setAdvancedJson(jsonTemplates[key])}
                    className="bg-gray-100 text-gray-600 hover:bg-[#1A1917] hover:text-white px-3 py-1 rounded-sm text-[9px] font-black uppercase tracking-widest transition-colors"
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={advancedJson} onChange={e => setAdvancedJson(e.target.value)}
              rows={12}
              className="w-full p-6 border-2 border-gray-200 focus:border-[#9C8465] outline-none font-mono text-xs rounded-sm bg-gray-50 custom-scrollbar leading-relaxed"
              spellCheck="false"
            />
          </div>
        )}

        <button
          onClick={handleExecutePush} disabled={isPushing}
          className="w-full mt-8 bg-[#9C8465] text-white py-5 font-black uppercase tracking-[0.2em] hover:bg-[#1A1917] transition-colors active:scale-95 flex justify-center items-center gap-3 rounded-sm shadow-xl text-xs"
        >
          {isPushing ? <><Loader2 size={20} className="animate-spin" /> Executing Push...</> : <><Zap size={20} /> Execute Data Push</>}
        </button>
      </div>
    </div>
  );
}