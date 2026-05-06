"use client";
import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCircle, Plus, Trash2, Edit3, X, Loader2, Link as LinkIcon, Check, Users, Save, Camera, AlertCircle, ChevronDown, Eye, EyeOff, Download, Smartphone, Monitor, Share, MoreVertical, Copy } from 'lucide-react';

// Import Firestore functions
import { collection, onSnapshot, doc, updateDoc, setDoc, query, where } from 'firebase/firestore';
import { getAuth, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

const ALL_TABS = [
  { id: 'inbox', label: 'Inbox & Leads' },
  { id: 'services', label: 'Services' },
  { id: 'team', label: 'Team' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'review', label: 'Reviews' },
  { id: 'settings', label: 'Settings' }
];

export default function ProfileTab({ shopId, db, showStatus, currentUser, onProfileUpdate }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ==========================================
  // PWA Install & Standalone Detection Logic
  // ==========================================
  const [isAppMode, setIsAppMode] = useState(false);
  const [promptEvent, setPromptEvent] = useState(null);
  
  // Smart Dialog Modal States
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [activeTab, setActiveTab] = useState('desktop');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('chrome://apps');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); 
  };

  useEffect(() => {
    // 1. Initial Check
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    if (mediaQuery.matches || window.navigator.standalone) {
      setIsAppMode(true);
    }

    // 2. Live Listener
    const handleDisplayModeChange = (e) => {
      setIsAppMode(e.matches);
    };
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    // 3. Catch the natural install prompt event
    const handlePrompt = (e) => {
      e.preventDefault(); 
      setPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handlePrompt);
    
    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', handlePrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (promptEvent) {
      promptEvent.prompt(); 
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        setPromptEvent(null); 
      }
    } else {
      // Auto-detect device OS for fallback dialog
      const userAgent = window.navigator.userAgent.toLowerCase();
      if (/iphone|ipad|ipod/.test(userAgent)) {
        setActiveTab('ios');
      } else if (/android/.test(userAgent)) {
        setActiveTab('android');
      } else {
        setActiveTab('desktop');
      }
      setShowInstallModal(true);
    }
  };

  // ==========================================
  // Live Update Display State 
  // ==========================================
  const [localUser, setLocalUser] = useState(currentUser);
  
  useEffect(() => {
    setLocalUser(currentUser);
  }, [currentUser]);

  const isSuperAdmin = localUser?.roleType === 'super_admin';

  // 1. Super Admin Profile States
  const [isEditingAdmin, setIsEditingAdmin] = useState(false);
  const [isUpdatingAdmin, setIsUpdatingAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState({ name: '', roleName: '' });
  const [adminImgFile, setAdminImgFile] = useState(null);
  const [adminExtUrl, setAdminExtUrl] = useState('');
  const [adminImgPreview, setAdminImgPreview] = useState(null);

  // 2. Regular User Profile States
  const [isEditingRegUser, setIsEditingRegUser] = useState(false);
  const [isUpdatingRegUser, setIsUpdatingRegUser] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [regImgFile, setRegImgFile] = useState(null);
  const [regExtUrl, setRegExtUrl] = useState('');
  const [regImgPreview, setRegImgPreview] = useState(null);

  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
  const [showModalPwd, setShowModalPwd] = useState(false);

  // 3. User Management Modal States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [userModalImgFile, setUserModalImgFile] = useState(null);
  const [userModalExtUrl, setUserModalExtUrl] = useState('');
  const [userModalImgPreview, setUserModalImgPreview] = useState(null);

  const [userFormData, setUserFormData] = useState({
    name: '', email: '', password: '', roleType: 'template', templateRole: 'website_manager', customTitle: '', allowedTabs: []
  });

  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, id: null, message: '', action: null });

  // Universal Hybrid Paste: Capture Ctrl+V Images for active forms
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      // Check which form is currently active
      if (!isEditingAdmin && !isEditingRegUser && !isUserModalOpen) return;
      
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
            
            // Route the file to the currently active state
            if (isUserModalOpen) {
              setUserModalImgFile(file);
              setUserModalImgPreview(URL.createObjectURL(file));
              setUserModalExtUrl('');
            } else if (isEditingAdmin) {
              setAdminImgFile(file);
              setAdminImgPreview(URL.createObjectURL(file));
              setAdminExtUrl('');
            } else if (isEditingRegUser) {
              setRegImgFile(file);
              setRegImgPreview(URL.createObjectURL(file));
              setRegExtUrl('');
            }
            
            showStatus('success', 'Image pasted from clipboard!');
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [isEditingAdmin, isEditingRegUser, isUserModalOpen]);

  const getFallbackUrl = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=9C8465&color=fff`;

  // Fetch only users belonging to this specific shop
  useEffect(() => {
    if (isSuperAdmin && shopId) {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('shopId', '==', shopId));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUsers(data.filter(u => u.id !== localUser?.id));
        setLoading(false);
      }, (error) => {
        console.error("Users Fetch Error:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, [shopId, db, isSuperAdmin, localUser]);

  // ==========================================
  // Handlers: Super Admin Profile
  // ==========================================
  const handleAdminImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { showStatus('error', 'Image size must be less than 2MB.'); return; }
      setAdminImgFile(file);
      setAdminImgPreview(URL.createObjectURL(file));
      setAdminExtUrl('');
    }
  };

  const handleAdminUrlChange = (e) => {
    const url = e.target.value;
    setAdminExtUrl(url); 
    if (url === '' || url.startsWith('http')) {
       setAdminImgPreview(url); 
    }
    setAdminImgFile(null);
  };

  const handleAdminSave = async () => {
    if (!adminProfile.name || !adminProfile.roleName) {
      showStatus('error', 'Name and Title cannot be empty.'); return;
    }
    if (passwords.new) {
       if (passwords.new !== passwords.confirm) {
          showStatus('error', 'New passwords do not match!'); return;
       }
       if (!passwords.current) {
          showStatus('error', 'Current password is required to change password.'); return;
       }
    }

    setIsUpdatingAdmin(true);
    try {
      if (passwords.new) {
        const auth = getAuth();
        const user = auth.currentUser;
        const credential = EmailAuthProvider.credential(user.email, passwords.current);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, passwords.new);
      }

      let finalImageUrl = localUser?.image;
      let finalPublicId = localUser?.imgPublicId || null;

      if (adminImgFile) {
        const base64Image = await fileToBase64(adminImgFile);
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64Image, folder: `shops/${shopId}/users` })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        // Background Cleanup
        if (localUser?.imgPublicId && localUser.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: localUser.imgPublicId })
          }).catch(err => console.log("Silent image cleanup failed"));
        }
      } else if (adminExtUrl && adminExtUrl.startsWith('http')) {
        finalImageUrl = adminExtUrl;
        finalPublicId = null;
      }
      
      const userRef = doc(db, 'users', localUser.id);
      await setDoc(userRef, {
        name: adminProfile.name.trim(),
        roleName: adminProfile.roleName.trim(),
        image: finalImageUrl || '',
        imgPublicId: finalPublicId || null
      }, { merge: true });

      setLocalUser(prev => ({
        ...prev,
        name: adminProfile.name.trim(),
        roleName: adminProfile.roleName.trim(),
        image: finalImageUrl || '',
        imgPublicId: finalPublicId || null
      }));

      if (onProfileUpdate) {
        onProfileUpdate({
          name: adminProfile.name.trim(),
          roleName: adminProfile.roleName.trim(),
          image: finalImageUrl || '',
          imgPublicId: finalPublicId || null
        });
      }

      showStatus('success', passwords.new ? 'Profile and password updated successfully!' : 'Profile updated successfully!');
      setIsEditingAdmin(false);
      setAdminImgFile(null); 
      setAdminExtUrl('');
      setPasswords({ current: '', new: '', confirm: '' });
      setShowPwd({ current: false, new: false, confirm: false });
    } catch (error) {
       if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
           showStatus('error', 'Incorrect current password.');
       } else if (error.code === 'auth/weak-password') {
           showStatus('error', 'New password is too weak (min 6 chars).');
       } else {
           showStatus('error', 'Failed to update profile or password.');
       }
    } finally {
      setIsUpdatingAdmin(false);
    }
  };

  // ==========================================
  // Handlers: Regular User Profile
  // ==========================================
  const handleRegImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { showStatus('error', 'Image size must be less than 2MB.'); return; }
      setRegImgFile(file);
      setRegImgPreview(URL.createObjectURL(file));
      setRegExtUrl('');
    }
  };

  const handleRegUrlChange = (e) => {
    const url = e.target.value;
    setRegExtUrl(url); 
    if (url === '' || url.startsWith('http')) {
       setRegImgPreview(url); 
    }
    setRegImgFile(null);
  };

  const handleRegProfileUpdate = async (e) => {
    e.preventDefault();
    if (passwords.new) {
       if (passwords.new !== passwords.confirm) {
          showStatus('error', 'New passwords do not match!'); return;
       }
       if (!passwords.current) {
          showStatus('error', 'Current password is required to change password.'); return;
       }
    }

    setIsUpdatingRegUser(true);
    try {
      if (passwords.new) {
        const auth = getAuth();
        const user = auth.currentUser;
        const credential = EmailAuthProvider.credential(user.email, passwords.current);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, passwords.new);
      }

      let finalImageUrl = localUser?.image;
      let finalPublicId = localUser?.imgPublicId || null;

      if (regImgFile) {
        const base64Image = await fileToBase64(regImgFile);
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64Image, folder: `shops/${shopId}/users` })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        if (localUser?.imgPublicId && localUser.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: localUser.imgPublicId })
          }).catch(err => console.log("Silent image cleanup failed"));
        }
      } else if (regExtUrl && regExtUrl.startsWith('http')) {
        finalImageUrl = regExtUrl;
        finalPublicId = null;
      }

      if (finalImageUrl !== localUser?.image) {
         const userRef = doc(db, 'users', localUser.id);
         await setDoc(userRef, { image: finalImageUrl, imgPublicId: finalPublicId || null }, { merge: true });
         
         setLocalUser(prev => ({ ...prev, image: finalImageUrl, imgPublicId: finalPublicId || null }));

         if (onProfileUpdate) {
           onProfileUpdate({ 
             image: finalImageUrl, 
             imgPublicId: finalPublicId || null 
           });
         }
         
         setRegImgFile(null);
         setRegExtUrl('');
      }

      showStatus('success', passwords.new ? 'Profile and password updated successfully!' : 'Profile updated successfully!');
      setPasswords({ current: '', new: '', confirm: '' });
      setShowPwd({ current: false, new: false, confirm: false });
      setIsEditingRegUser(false);
    } catch (error) {
       if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
           showStatus('error', 'Incorrect current password.');
       } else if (error.code === 'auth/weak-password') {
           showStatus('error', 'New password is too weak (min 6 chars).');
       } else {
           showStatus('error', 'Failed to update profile or password.');
       }
    } finally {
      setIsUpdatingRegUser(false);
    }
  };

  // ==========================================
  // Handlers: User Management Modal
  // ==========================================
  const closeUserModal = () => {
    setIsUserModalOpen(false);
    setEditUserId(null);
    setUserModalImgFile(null);
    setUserModalImgPreview(null);
    setUserModalExtUrl('');
    setShowModalPwd(false);
  };

  const handleUserModalImgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { showStatus('error', 'Image size must be less than 2MB.'); return; }
      setUserModalImgFile(file); 
      setUserModalImgPreview(URL.createObjectURL(file)); 
      setUserModalExtUrl('');
    }
  };

  const handleUserModalUrlChange = (e) => {
    const url = e.target.value;
    setUserModalExtUrl(url); 
    if (url === '' || url.startsWith('http')) {
       setUserModalImgPreview(url); 
    }
    setUserModalImgFile(null);
  };

  const openAddUser = () => {
    setEditUserId(null);
    setUserFormData({ name: '', email: '', password: '', roleType: 'template', templateRole: 'website_manager', customTitle: '', allowedTabs: ['services', 'gallery', 'pricing'] });
    setUserModalImgFile(null); setUserModalExtUrl(''); setUserModalImgPreview(null); 
    setShowModalPwd(false);
    setIsUserModalOpen(true);
  };

  const openEditUser = (user) => {
    setEditUserId(user.id);
    const isTemplate = user.roleType === 'template';
    setUserFormData({
      name: user.name || '', email: user.email || '', password: '', roleType: user.roleType || 'custom', 
      templateRole: isTemplate ? (user.allowedTabs?.includes('inbox') ? 'lead_manager' : 'website_manager') : 'website_manager', 
      customTitle: !isTemplate ? user.roleName : '', allowedTabs: user.allowedTabs || []
    });
    setUserModalImgPreview(user.image || null); 
    setUserModalImgFile(null); setUserModalExtUrl('');
    setIsUserModalOpen(true);
  };

  const handleTemplateChange = (e) => {
    const template = e.target.value;
    let tabs = [];
    if (template === 'website_manager') tabs = ['services', 'gallery', 'pricing'];
    if (template === 'lead_manager') tabs = ['inbox', 'review'];
    setUserFormData({ ...userFormData, templateRole: template, allowedTabs: tabs });
  };

  const handleTabToggle = (tabId) => {
    setUserFormData(prev => {
      const tabs = prev.allowedTabs.includes(tabId) ? prev.allowedTabs.filter(id => id !== tabId) : [...prev.allowedTabs, tabId];
      return { ...prev, allowedTabs: tabs };
    });
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    if (!userFormData.name || (!editUserId && (!userFormData.email || !userFormData.password))) {
      showStatus('error', 'Please fill all required fields.'); return;
    }
    if (userFormData.roleType === 'custom' && userFormData.allowedTabs.length === 0) {
      showStatus('error', 'Please select at least one tab for custom role.'); return;
    }

    setIsSubmittingUser(true);
    try {
      let finalImageUrl = userModalImgPreview;
      let finalPublicId = editUserId ? users.find(u => u.id === editUserId)?.imgPublicId || null : null;

      if (userModalImgFile) {
        const base64Image = await fileToBase64(userModalImgFile);
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64Image, folder: `shops/${shopId}/users` })
        });
        
        const uploadData = await response.json();
        if(!uploadData.success) throw new Error("Image upload failed");
        
        finalImageUrl = uploadData.url;
        finalPublicId = uploadData.public_id;

        const oldUser = users.find(u => u.id === editUserId);
        if (oldUser && oldUser.imgPublicId && oldUser.imgPublicId !== finalPublicId) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldUser.imgPublicId })
          }).catch(err => console.log("Silent image cleanup failed"));
        }
      } else if (userModalExtUrl && userModalExtUrl.startsWith('http')) {
        finalImageUrl = userModalExtUrl;
        finalPublicId = null;
      }
      
      if (!finalImageUrl) {
        finalImageUrl = getFallbackUrl(userFormData.name);
        finalPublicId = null;
      }

      const roleName = userFormData.roleType === 'template' ? (userFormData.templateRole === 'website_manager' ? 'Website Manager' : 'Lead Manager') : userFormData.customTitle;

      if (editUserId) {
        const userRef = doc(db, 'users', editUserId);
        await updateDoc(userRef, { name: userFormData.name.trim(), roleType: userFormData.roleType, roleName: roleName, allowedTabs: userFormData.allowedTabs, image: finalImageUrl || '', imgPublicId: finalPublicId || null });
        showStatus('success', 'User updated successfully!');
      } else {
        const payload = { 
          email: userFormData.email, 
          password: userFormData.password, 
          name: userFormData.name, 
          roleType: userFormData.roleType, 
          roleName: roleName, 
          allowedTabs: userFormData.allowedTabs, 
          image: finalImageUrl,
          imgPublicId: finalPublicId || null,
          shopId: shopId // Attach user to specific shop
        };
        const res = await fetch('/api/create-admin-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) throw new Error("API Endpoint not found.");

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Failed to create user');
        showStatus('success', 'New user added successfully!');
      }
      closeUserModal();
    } catch (error) {
      showStatus('error', error.message || 'Error processing request.');
    } finally {
      setIsSubmittingUser(false);
    }
  };

  const triggerDeleteUser = (id) => {
    setConfirmDialog({
      isOpen: true,
      message: "Are you sure you want to permanently delete this user? They will lose all access to the system.",
      action: async () => {
        try {
          const res = await fetch('/api/delete-admin-user', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid: id, shopId: shopId })
          });
          const result = await res.json();
          if (!res.ok) throw new Error(result.error);

          // ==========================================
          // Cloudinary Background Cleanup
          // ==========================================
          const userToDelete = users.find(u => u.id === id);
          if (userToDelete && userToDelete.imgPublicId) {
             fetch('/api/cloudinary', {
               method: 'DELETE',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ public_id: userToDelete.imgPublicId })
             }).catch(err => console.log("Silent image cleanup failed"));
          }
          // ==========================================
          
          showStatus('success', 'User permanently removed from system.');
        } catch (error) {
          showStatus('error', 'Failed to remove user.');
        }
        setConfirmDialog({ isOpen: false, action: null, message: '' });
      }
    });
  };

  if (loading) return <div className="flex flex-col items-center justify-center py-20"><Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" /><span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Configuration...</span></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-10 max-w-6xl mx-auto">
      
      {/* Top Header Card */}
      <div className="bg-white border-[10px] border-[#1A1917] p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all">
        <div>
          <h3 className="font-black uppercase tracking-widest text-xs text-[#9C8465] mb-1">My Profile & Security</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">Manage your credentials and system access</p>
        </div>
        
        {/* PWA Install Button */}
        {!isAppMode && (
          <button
            onClick={handleInstallClick}
            className="w-full sm:w-auto bg-[#1A1917] text-white px-6 py-3 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 rounded-sm shrink-0"
          >
            <Download size={14} /> Install App
          </button>
        )}
      </div>

      {/* ========================================== */}
      {/* SUPER ADMIN VIEW */}
      {/* ========================================== */}
      {isSuperAdmin ? (
        <div className="space-y-10">
          
          <div className="bg-white border-[6px] border-[#1A1917] p-4 md:p-6 shadow-xl relative w-full transition-all">
             
             {!isEditingAdmin && (
                <div className="absolute top-4 right-4 z-20">
                   <button onClick={() => { setIsEditingAdmin(true); setAdminProfile({name: localUser?.name || '', roleName: localUser?.roleName || ''}); }} className="p-2 bg-gray-100 text-[#1A1917] rounded-md hover:bg-[#9C8465] hover:text-white transition-all shadow-sm" title="Edit Profile">
                     <Edit3 size={16} />
                   </button>
                </div>
             )}

             {!isEditingAdmin ? (
                 <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6">
                    <div className="relative w-24 h-24 shrink-0 mt-8 md:mt-0 group cursor-pointer">
                        <div className="w-full h-full rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center">
                          <img src={adminImgPreview || localUser?.image || getFallbackUrl(localUser?.name)} onError={(e) => {e.target.src = getFallbackUrl(localUser?.name);}} className="w-full h-full object-cover" alt="Profile" />
                        </div>
                    </div>
                    <div className="flex-1 w-full flex flex-col items-center md:items-start text-center md:text-left mt-2 md:mt-0 md:pr-16">
                       <h2 className="text-3xl font-black uppercase tracking-tighter text-[#1A1917] leading-none mb-2 md:mt-2">{localUser?.name || 'Administrator'}</h2>
                       <span className="inline-block px-3 py-1 bg-[#1A1917] text-[#9C8465] rounded-sm text-[10px] font-black uppercase tracking-widest shadow-sm">{localUser?.roleName || 'Super Admin'}</span>
                       <div className="mt-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                          <ShieldCheck size={14} className="text-[#9C8465]"/> Full System Access
                       </div>
                    </div>
                 </div>
             ) : (
                 <div className="w-full animate-in fade-in slide-in-from-top-4 duration-300">
                    
                    {/* Section 1: Avatar + URL (Grouped like Normal User) */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-6">
                       <div className="relative w-24 h-24 shrink-0 group cursor-pointer mt-2">
                          <div className="w-full h-full rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center transition-all group-hover:border-[#1A1917]">
                             <img src={adminImgPreview || localUser?.image || getFallbackUrl(localUser?.name)} onError={(e) => {e.target.src = getFallbackUrl(localUser?.name);}} className="w-full h-full object-cover" alt="Profile" />
                          </div>
                          <div className="absolute bottom-0 right-0 bg-[#1A1917] p-2 rounded-full border-2 border-white text-white shadow-md z-20 group-hover:bg-[#9C8465] transition-colors">
                             <Camera size={16} />
                          </div>
                          <input type="file" accept="image/*" title="" onChange={handleAdminImgChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-30" />
                       </div>

                       <div className="flex-1 w-full mt-2">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="h-px bg-gray-200 flex-1"></div>
                            <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest text-center whitespace-nowrap">UPLOAD IMAGE OR PASTE URL</span>
                            <div className="h-px bg-gray-200 flex-1"></div>
                          </div>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LinkIcon size={14} className="text-gray-400" /></div>
                            <input type="text" name="adminUrlFix" autoComplete="off" value={adminExtUrl} onChange={handleAdminUrlChange} placeholder="Direct Image URL..." className="w-full p-2.5 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] transition-colors rounded-sm" />
                          </div>
                       </div>
                    </div>

                    {/* Section 2: Name & Title */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-6">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-1 block">Display Name</label>
                        <input type="text" value={adminProfile.name} onChange={e => setAdminProfile({...adminProfile, name: e.target.value})} className="w-full p-2.5 border-2 border-gray-100 font-bold text-sm outline-none focus:border-[#1A1917] rounded-sm" placeholder="e.g. Thomas" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-1 block">Custom Title</label>
                        <input type="text" value={adminProfile.roleName} onChange={e => setAdminProfile({...adminProfile, roleName: e.target.value})} className="w-full p-2.5 border-2 border-gray-100 font-bold text-sm outline-none focus:border-[#1A1917] rounded-sm" placeholder="e.g. CEO" />
                      </div>
                    </div>

                    {/* Section 3: Passwords */}
                    <div className="mt-8 pt-6 border-t border-gray-100 text-left">
                       <h4 className="text-[#1A1917] font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><ShieldCheck size={14}/> Security Settings (Optional)</h4>
                       
                       <input type="text" name="hidden_username_admin" autoComplete="username" defaultValue={localUser?.email || ''} style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, border: 'none', top: '-9999px' }} tabIndex="-1" />
                       
                       <div className="space-y-4 w-full">
                         <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">Current Password</label>
                            <div className="relative">
                              <input type={showPwd.current ? "text" : "password"} name="currentPassAdmin" autoComplete="current-password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                              <button type="button" onClick={() => setShowPwd({...showPwd, current: !showPwd.current})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                                {showPwd.current ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">New Password</label>
                              <div className="relative">
                                <input type={showPwd.new ? "text" : "password"} name="newPassAdmin" autoComplete="new-password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                                <button type="button" onClick={() => setShowPwd({...showPwd, new: !showPwd.new})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                                  {showPwd.new ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">Confirm Password</label>
                              <div className="relative">
                                <input type={showPwd.confirm ? "text" : "password"} name="confirmPassAdmin" autoComplete="new-password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                                <button type="button" onClick={() => setShowPwd({...showPwd, confirm: !showPwd.confirm})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                                  {showPwd.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                              </div>
                            </div>
                         </div>
                       </div>
                    </div>

                    <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-6 border-t border-gray-100 mt-6">
                       <button type="button" onClick={() => { setIsEditingAdmin(false); setAdminImgFile(null); setAdminImgPreview(null); setAdminExtUrl(''); setPasswords({ current: '', new: '', confirm: '' }); setShowPwd({ current: false, new: false, confirm: false }); }} className="w-full md:w-auto px-6 py-3 md:py-2 bg-gray-100 text-gray-500 font-bold text-[10px] uppercase tracking-widest rounded-md hover:bg-red-50 hover:text-red-500 transition-all shadow-sm">
                         Cancel
                       </button>
                       <button type="button" onClick={handleAdminSave} disabled={isUpdatingAdmin} className="w-full md:w-auto px-6 py-3 md:py-2 bg-[#1A1917] text-white font-black text-[10px] uppercase tracking-widest rounded-md hover:bg-[#9C8465] transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                         {isUpdatingAdmin ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save
                       </button>
                    </div>
                 </div>
             )}
          </div>

          <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#1A1917] p-6 rounded-sm shadow-xl gap-4">
                 <div>
                   <h3 className="font-black uppercase tracking-widest text-sm text-white mb-1 flex items-center gap-2"><Users size={16} className="text-[#9C8465]"/> Additional Users</h3>
                   <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Manage access roles</span>
                 </div>
                 <button onClick={openAddUser} className="w-full sm:w-auto bg-white text-[#1A1917] px-6 py-3 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-[#9C8465] hover:text-white transition-all active:scale-95 rounded-sm">
                   <Plus size={14} /> Add User
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {users.length === 0 ? (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-300 rounded-sm">
                       <p className="text-xs font-black uppercase tracking-widest text-gray-400">No additional users found.</p>
                    </div>
                 ) : (
                   users.map(user => (
                     <div key={user.id} className="bg-white border-2 border-gray-200 p-6 flex flex-col justify-between rounded-sm shadow-sm relative hover:border-[#1A1917] transition-all">
                        <div className="absolute top-4 right-4 flex gap-2">
                           <button onClick={() => openEditUser(user)} className="p-1.5 bg-gray-100 text-[#1A1917] hover:bg-[#9C8465] hover:text-white rounded-md transition-colors" title="Edit Permissions"><Edit3 size={14} /></button>
                           <button onClick={() => triggerDeleteUser(user.id)} className="p-1.5 bg-red-50 text-red-500 hover:bg-red-600 hover:text-white rounded-md transition-colors" title="Remove User"><Trash2 size={14} /></button>
                        </div>
                        <div className="flex items-start gap-4 mb-4 pr-16">
                           <img src={user.image || getFallbackUrl(user.name)} onError={(e) => {e.target.src = getFallbackUrl(user.name);}} className="w-12 h-12 rounded-full object-cover border border-gray-100" alt="User" />
                           <div>
                              <h4 className="font-black text-sm text-[#1A1917] uppercase tracking-tighter">{user.name}</h4>
                              <span className="text-[9px] font-bold uppercase tracking-widest text-[#9C8465] block mt-0.5">{user.roleName || user.roleType}</span>
                           </div>
                        </div>
                        <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed line-clamp-2">
                          Access: {user.allowedTabs?.length > 0 ? user.allowedTabs.join(', ') : 'None'}
                        </div>
                     </div>
                   ))
                 )}
              </div>
          </div>
        </div>

      ) : (
        /* ========================================== */
        /* REGULAR USER VIEW */
        /* ========================================== */
        <div className="bg-white border-[6px] border-[#1A1917] p-4 md:p-6 shadow-xl relative w-full max-w-4xl mx-auto transition-all">
            
            {!isEditingRegUser && (
               <div className="absolute top-4 right-4 z-20">
                  <button onClick={() => setIsEditingRegUser(true)} className="p-2 bg-gray-100 text-[#1A1917] rounded-md hover:bg-[#9C8465] hover:text-white transition-all shadow-sm" title="Edit Security">
                    <Edit3 size={16} />
                  </button>
               </div>
            )}

            {!isEditingRegUser ? (
               <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6">
                 <div className="relative w-24 h-24 shrink-0 mt-8 md:mt-0">
                    <div className="w-full h-full rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center">
                       <img src={regImgPreview || localUser?.image || getFallbackUrl(localUser?.name)} onError={(e) => {e.target.src = getFallbackUrl(localUser?.name);}} className="w-full h-full object-cover" alt="Profile" />
                    </div>
                 </div>
                 <div className="flex-1 w-full flex flex-col items-center md:items-start text-center md:text-left mt-2 md:mt-0 md:pr-16">
                    <h2 className="text-3xl font-black uppercase tracking-tighter text-[#1A1917] leading-none mb-2 md:mt-2">{localUser?.name}</h2>
                    <span className="inline-block px-3 py-1 bg-[#1A1917] text-[#9C8465] rounded-sm text-[10px] font-black uppercase tracking-widest shadow-sm">{localUser?.roleName || 'System User'}</span>
                 </div>
               </div>
            ) : (
               <form onSubmit={handleRegProfileUpdate} className="w-full animate-in fade-in slide-in-from-top-4 duration-300">
                  
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                     <div className="relative w-24 h-24 shrink-0 mt-4 md:mt-0 group cursor-pointer">
                        <div className="w-full h-full rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center transition-all group-hover:border-[#1A1917]">
                           <img src={regImgPreview || localUser?.image || getFallbackUrl(localUser?.name)} onError={(e) => {e.target.src = getFallbackUrl(localUser?.name);}} className="w-full h-full object-cover" alt="Profile" />
                        </div>
                        <div className="absolute bottom-0 right-0 bg-[#1A1917] p-2 rounded-full border-2 border-white text-white shadow-md z-20 group-hover:bg-[#9C8465] transition-colors">
                           <Camera size={16} />
                        </div>
                        <input type="file" accept="image/*" title="" onChange={handleRegImgChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-30" />
                     </div>

                     <div className="flex-1 w-full mt-2">
                        <div className="flex items-center gap-4 mb-4 mt-2">
                          <div className="h-px bg-gray-200 flex-1"></div>
                          <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest text-center whitespace-nowrap">UPLOAD IMAGE OR PASTE URL</span>
                          <div className="h-px bg-gray-200 flex-1"></div>
                        </div>
                        <div className="relative mb-2">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LinkIcon size={14} className="text-gray-400" /></div>
                          <input type="text" name="regUrlFix" autoComplete="off" value={regExtUrl} onChange={handleRegUrlChange} placeholder="Direct Image URL..." className="w-full p-2.5 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] transition-colors rounded-sm" />
                        </div>
                     </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-gray-100 text-left">
                     <h4 className="text-[#1A1917] font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><ShieldCheck size={14}/> Security Settings</h4>
                     
                     <input type="text" name="hidden_username_reg" autoComplete="username" defaultValue={localUser?.email || ''} style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, border: 'none', top: '-9999px' }} tabIndex="-1" />
                     
                     <div className="space-y-4 w-full">
                       <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">Current Password</label>
                          <div className="relative">
                            <input type={showPwd.current ? "text" : "password"} name="regCurrentPass" autoComplete="current-password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                            <button type="button" onClick={() => setShowPwd({...showPwd, current: !showPwd.current})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                               {showPwd.current ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                         <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">New Password</label>
                           <div className="relative">
                             <input type={showPwd.new ? "text" : "password"} name="regNewPass" autoComplete="new-password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                             <button type="button" onClick={() => setShowPwd({...showPwd, new: !showPwd.new})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                               {showPwd.new ? <EyeOff size={16} /> : <Eye size={16} />}
                             </button>
                           </div>
                         </div>
                         <div>
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1 block">Confirm Password</label>
                           <div className="relative">
                             <input type={showPwd.confirm ? "text" : "password"} name="regConfirmPass" autoComplete="new-password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} className="w-full p-2.5 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" placeholder="••••••••" />
                             <button type="button" onClick={() => setShowPwd({...showPwd, confirm: !showPwd.confirm})} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                               {showPwd.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                             </button>
                           </div>
                         </div>
                       </div>
                     </div>
                  </div>

                  <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-6 border-t border-gray-100 mt-6">
                     <button type="button" onClick={() => { setIsEditingRegUser(false); setRegImgFile(null); setRegImgPreview(null); setRegExtUrl(''); setPasswords({ current: '', new: '', confirm: '' }); setShowPwd({ current: false, new: false, confirm: false }); }} className="w-full md:w-auto px-6 py-3 md:py-2 bg-gray-100 text-gray-500 font-bold text-[10px] uppercase tracking-widest rounded-md hover:bg-red-50 hover:text-red-500 transition-all shadow-sm">
                       Cancel
                     </button>
                     <button type="submit" disabled={isUpdatingRegUser} className="w-full md:w-auto px-6 py-3 md:py-2 bg-[#1A1917] text-white font-black text-[10px] uppercase tracking-widest rounded-md hover:bg-[#9C8465] transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                       {isUpdatingRegUser ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Update
                     </button>
                  </div>
               </form>
            )}
        </div>
      )}

      {/* ========================================== */}
      {/* Add / Edit User Modal (Super Admin Only) */}
      {/* ========================================== */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl border-[8px] border-[#1A1917] shadow-2xl relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 md:p-6 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-base md:text-lg text-[#1A1917]">{editUserId ? 'Edit User Access' : 'Create New User'}</h2>
              <button onClick={closeUserModal} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <div className="p-4 md:p-6 overflow-y-auto">
              <form id="userModalForm" onSubmit={handleUserSubmit} className="space-y-8">
                
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block text-center md:text-left">User Avatar (Optional)</label>
                  <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                    
                    <div className="relative w-24 h-24 shrink-0 group cursor-pointer mt-2">
                       <div className="w-full h-full rounded-full overflow-hidden border-4 border-gray-100 shadow-sm bg-gray-50 flex items-center justify-center transition-all group-hover:border-[#1A1917]">
                           <img src={userModalImgPreview || getFallbackUrl(userFormData.name)} onError={(e) => {e.target.src = getFallbackUrl(userFormData.name);}} className="w-full h-full object-cover transition-all" alt="Preview" />
                       </div>
                       <div className="absolute bottom-0 right-0 bg-[#1A1917] p-2 rounded-full border-2 border-white text-white shadow-md z-20 group-hover:bg-[#9C8465] transition-colors">
                          <Camera size={16} />
                       </div>
                       <input type="file" accept="image/*" title="" onChange={handleUserModalImgChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-30" />
                    </div>

                    <div className="flex-1 w-full mt-2">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="h-px bg-gray-200 flex-1"></div>
                        <span className="text-[8px] md:text-[9px] font-black text-gray-400 uppercase tracking-widest text-center whitespace-nowrap">UPLOAD IMAGE OR PASTE URL</span>
                        <div className="h-px bg-gray-200 flex-1"></div>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LinkIcon size={14} className="text-gray-400" /></div>
                        <input type="text" name="modalUrlFix" autoComplete="off" value={userModalExtUrl} onChange={handleUserModalUrlChange} placeholder="Direct Image URL..." className="w-full p-2.5 pl-9 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] transition-colors rounded-sm" />
                      </div>
                      <p className="text-[9px] font-bold text-gray-400 mt-2 uppercase text-center md:text-left">Leave blank to auto-generate from name.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Full Name *</label>
                    <input type="text" required value={userFormData.name} onChange={e => setUserFormData({...userFormData, name: e.target.value})} placeholder="e.g. John Doe" className="w-full p-3 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Email Address *</label>
                    <input type="email" required={!editUserId} disabled={editUserId} value={userFormData.email} onChange={e => setUserFormData({...userFormData, email: e.target.value})} placeholder="e.g. user@barbershop.com" className={`w-full p-3 border-2 font-bold text-xs outline-none rounded-sm ${editUserId ? 'bg-gray-100 border-transparent text-gray-400 cursor-not-allowed' : 'border-gray-100 focus:border-[#1A1917]'}`} />
                  </div>
                  {!editUserId && (
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2 block">Password *</label>
                      <div className="relative">
                         <input type={showModalPwd ? "text" : "password"} required minLength="6" value={userFormData.password} onChange={e => setUserFormData({...userFormData, password: e.target.value})} placeholder="Minimum 6 chars" className="w-full p-3 pr-10 border-2 border-gray-100 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" />
                         <button type="button" onClick={() => setShowModalPwd(!showModalPwd)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1A1917]">
                           {showModalPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                         </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 md:p-6 bg-gray-50 border-2 border-gray-200 rounded-sm">
                   <label className="text-[10px] font-black uppercase tracking-widest text-[#1A1917] mb-4 block flex items-center gap-2"><ShieldCheck size={14} className="text-[#9C8465]" /> Role & Permissions</label>
                   
                   <div className="flex flex-wrap gap-6 mb-6">
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="roleType" value="template" checked={userFormData.roleType === 'template'} onChange={() => setUserFormData({...userFormData, roleType: 'template'})} className="accent-[#9C8465]" />
                        <span className="text-xs font-bold uppercase tracking-widest text-[#1A1917]">Template</span>
                     </label>
                     <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="roleType" value="custom" checked={userFormData.roleType === 'custom'} onChange={() => setUserFormData({...userFormData, roleType: 'custom', allowedTabs: []})} className="accent-[#9C8465]" />
                        <span className="text-xs font-bold uppercase tracking-widest text-[#1A1917]">Custom</span>
                     </label>
                   </div>

                   {userFormData.roleType === 'template' ? (
                     <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-widest text-gray-500">Select Preset</label>
                       <div className="relative">
                         <select value={userFormData.templateRole} onChange={handleTemplateChange} className="w-full p-3 pr-10 border-2 border-gray-200 bg-white font-bold text-xs text-[#1A1917] outline-none focus:border-[#1A1917] hover:border-gray-300 transition-colors rounded-sm cursor-pointer appearance-none shadow-sm">
                           <option value="website_manager">Website Manager (Services, Gallery, Pricing)</option>
                           <option value="lead_manager">Lead Manager (Inbox, Reviews)</option>
                         </select>
                         <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                            <ChevronDown size={16} className="text-gray-400" />
                         </div>
                       </div>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       <div>
                         <label className="text-[9px] font-black uppercase tracking-widest text-gray-500 block mb-2">Custom Title / Designation</label>
                         <input type="text" required value={userFormData.customTitle} onChange={e => setUserFormData({...userFormData, customTitle: e.target.value})} placeholder="e.g. Content Writer" className="w-full p-3 border-2 border-gray-200 font-bold text-xs outline-none focus:border-[#1A1917] rounded-sm" />
                       </div>
                       <div>
                         <label className="text-[9px] font-black uppercase tracking-widest text-gray-500 block mb-2">Select Accessible Tabs</label>
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                           {ALL_TABS.map(tab => (
                             <label key={tab.id} className={`flex items-center gap-2 p-3 border-2 rounded-sm cursor-pointer transition-colors ${userFormData.allowedTabs.includes(tab.id) ? 'border-[#1A1917] bg-[#1A1917] text-white' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'}`}>
                               <input type="checkbox" className="hidden" checked={userFormData.allowedTabs.includes(tab.id)} onChange={() => handleTabToggle(tab.id)} />
                               <div className={`w-4 h-4 shrink-0 rounded-sm border flex items-center justify-center ${userFormData.allowedTabs.includes(tab.id) ? 'bg-[#9C8465] border-[#9C8465]' : 'border-gray-300'}`}>
                                  {userFormData.allowedTabs.includes(tab.id) && <Check size={12} className="text-white" />}
                               </div>
                               <span className="text-[9px] font-black uppercase tracking-widest truncate">{tab.label}</span>
                             </label>
                           ))}
                         </div>
                       </div>
                     </div>
                   )}
                </div>

              </form>
            </div>

            <div className="p-4 md:p-6 border-t border-gray-100 bg-white flex flex-col-reverse md:flex-row justify-end gap-3 shrink-0">
               <button type="button" onClick={closeUserModal} disabled={isSubmittingUser} className="w-full md:w-auto px-6 py-3 md:py-3 font-bold uppercase tracking-widest text-[10px] text-gray-500 hover:text-[#1A1917] hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50">Cancel</button>
               <button type="submit" form="userModalForm" disabled={isSubmittingUser} className="w-full md:w-auto bg-[#1A1917] text-white px-8 py-3 md:py-3 font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-lg hover:bg-[#9C8465] transition-all active:scale-95 disabled:opacity-50 rounded-sm">
                 {isSubmittingUser ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : (editUserId ? 'Update Access' : 'Create User')}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* Smart Install Guide Modal (Fallback) */}
      {/* ========================================== */}
      {showInstallModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg border-[6px] border-[#1A1917] shadow-2xl relative flex flex-col">
            
            <div className="flex justify-between items-center p-4 md:p-5 border-b border-gray-100 shrink-0">
              <h2 className="font-black uppercase tracking-widest text-sm text-[#1A1917]">Install App Manually</h2>
              <button onClick={() => setShowInstallModal(false)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"><X size={18} /></button>
            </div>
            
            <div className="flex border-b border-gray-100 bg-gray-50 shrink-0">
              <button onClick={() => setActiveTab('ios')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${activeTab === 'ios' ? 'bg-white border-b-2 border-[#1A1917] text-[#1A1917]' : 'text-gray-400 hover:text-gray-600'}`}>
                <Smartphone size={14}/> iOS
              </button>
              <button onClick={() => setActiveTab('android')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${activeTab === 'android' ? 'bg-white border-b-2 border-[#1A1917] text-[#1A1917]' : 'text-gray-400 hover:text-gray-600'}`}>
                <Smartphone size={14}/> Android
              </button>
              <button onClick={() => setActiveTab('desktop')} className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${activeTab === 'desktop' ? 'bg-white border-b-2 border-[#1A1917] text-[#1A1917]' : 'text-gray-400 hover:text-gray-600'}`}>
                <Monitor size={14}/> PC
              </button>
            </div>
            
            <div className="p-6 md:p-8 text-center overflow-y-auto max-h-[60vh]">
              
              {/* iOS Tab */}
              {activeTab === 'ios' && (
                <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex justify-center mb-2">
                     <div className="p-4 bg-gray-100 rounded-full shadow-inner"><Share size={28} className="text-[#1A1917]"/></div>
                  </div>
                  <div className="text-xs font-bold text-gray-600 leading-relaxed space-y-3 px-2">
                    <p>
                       1. Open this page in <strong>Safari Browser</strong>.
                    </p>
                    <p>
                       2. Tap the <strong>Share</strong> icon <span className="inline-flex align-middle mx-1"><Share size={14} className="text-[#9C8465]" /></span> at the bottom menu.
                    </p>
                    <p>
                       3. Scroll down and select <strong>Add to Home Screen</strong> <span className="inline-flex align-middle mx-1"><Plus size={14} className="text-[#9C8465]" /></span>.
                    </p>
                  </div>
                </div>
              )}
              
              {/* Android Tab */}
              {activeTab === 'android' && (
                 <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex justify-center mb-2">
                     <div className="p-4 bg-gray-100 rounded-full shadow-inner"><MoreVertical size={28} className="text-[#1A1917]"/></div>
                  </div>
                  <div className="text-xs font-bold text-gray-600 leading-relaxed space-y-3 px-2">
                    <p>
                       1. Tap the <strong>3-dot menu</strong> <span className="inline-flex align-middle mx-1"><MoreVertical size={14} className="text-[#9C8465]" /></span> at the top right of your browser.
                    </p>
                    <p>
                       2. Select <strong>Install App</strong> or <strong>Add to Home screen</strong> <span className="inline-flex align-middle mx-1"><Download size={14} className="text-[#9C8465]" /></span>.
                    </p>
                    <p>
                       3. Confirm the installation.
                    </p>
                  </div>
                </div>
              )}
              
              {/* Desktop Tab */}
              {activeTab === 'desktop' && (
                 <div className="space-y-5 animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex justify-center mb-2">
                     <div className="p-4 bg-gray-100 rounded-full shadow-inner"><Monitor size={28} className="text-[#1A1917]"/></div>
                  </div>
                  <div className="text-xs font-bold text-gray-600 leading-relaxed space-y-3 px-2">
                    <p>
                       1. Look at the right side of your <strong>URL address bar</strong>.
                    </p>
                    <p>
                       2. Click the <strong>Install</strong> icon <span className="inline-flex align-middle mx-1"><Monitor size={14} className="text-[#9C8465]" /></span>.
                    </p>
                    <p>
                       3. Click <strong>Install</strong> to add the app to your PC.
                    </p>
                  </div>
                  
                  {/* Shortcut Recovery Helper Section */}
                  <div className="mt-8 pt-6 border-t border-gray-100">
                     <p className="text-[10px] font-black uppercase tracking-widest text-[#9C8465] mb-2">Can't find the desktop shortcut?</p>
                     <p className="text-[10px] font-bold text-gray-400 mb-4">If you installed the app but the icon is missing from your desktop:</p>
                     
                     <div className="bg-gray-50 p-4 rounded-md border border-gray-200 text-left space-y-3">
                       
                       <p className="text-xs font-bold text-gray-600">
                          1. Click below to copy the link, then paste it into a new Chrome tab: 
                       </p>
                       
                       {/* Click to Copy Box */}
                       <div 
                         onClick={handleCopy}
                         className="flex items-center justify-between gap-3 bg-white p-3 rounded-md border border-gray-200 cursor-pointer hover:border-[#9C8465] hover:shadow-sm transition-all group"
                         title="Click to copy"
                       >
                         <code className="text-[#1A1917] font-mono text-xs select-none">
                           chrome://apps
                         </code>
                         {copied ? (
                           <span className="flex items-center gap-1 text-[9px] font-black uppercase text-green-500 animate-in zoom-in"><Check size={14} /> Copied</span>
                         ) : (
                           <span className="flex items-center gap-1 text-[9px] font-black uppercase text-gray-400 group-hover:text-[#9C8465] transition-colors"><Copy size={14} /> Copy</span>
                         )}
                       </div>

                       <p className="text-xs font-bold text-gray-600 leading-relaxed pt-1">
                          2. Right-click the <strong>Barbershop Admin</strong> icon and select <strong>Create shortcuts...</strong>
                       </p>
                     </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-center shrink-0">
               <button onClick={() => setShowInstallModal(false)} className="px-8 py-3 bg-[#1A1917] text-white font-black text-[10px] uppercase tracking-widest rounded-sm hover:bg-[#9C8465] transition-all shadow-md">Got It</button>
            </div>
            
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* Custom Global Confirm Dialog */}
      {/* ========================================== */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-[#E2E4E5] p-8 max-w-sm w-full shadow-2xl relative border-t-[6px] border-[#1A1917] animate-in zoom-in-95 duration-300 rounded-sm">
            <div className="flex flex-col items-center text-center mt-2">
              <div className="p-3 bg-red-500/10 rounded-full mb-5">
                 <AlertCircle size={40} className="text-red-500" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-widest text-[#1A1917] mb-3">
                Confirm Action
              </h3>
              <p className="text-[#1A1917]/70 font-bold text-xs leading-relaxed mb-8">
                {confirmDialog.message}
              </p>
              <div className="flex gap-4 w-full">
                <button 
                  onClick={() => setConfirmDialog({ isOpen: false, id: null, message: '', action: null })}
                  className="flex-1 bg-gray-300 text-[#1A1917] px-4 py-3.5 font-bold uppercase tracking-widest text-[10px] hover:bg-gray-400 transition-colors active:scale-95 rounded-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDialog.action}
                  className="flex-1 bg-red-500 text-white px-4 py-3.5 font-bold uppercase tracking-widest text-[10px] hover:bg-red-600 transition-colors active:scale-95 rounded-sm"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}