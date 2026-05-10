import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Palette, Store, Code2, Eye, EyeOff, Save, Plus, GripVertical, Settings2, Trash2, CheckCircle, Image as ImageIcon, X, FolderPlus, FilePlus, UploadCloud, ChevronRight, ChevronDown, FileCode2, Edit2, Search, Type, Link2 } from 'lucide-react';
import { WidgetSchema } from '@/lib/componentRegistry';

// Helper: File to Base64 Converter
const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = () => resolve(reader.result);
  reader.onerror = (error) => reject(error);
});

// ============================================================================
// ১. INITIAL THEME MAP DICTIONARY
// ============================================================================
const initialThemeMap = {
  widgets: {
    Core: {
      _type: 'folder',
      Navbar: { _type: 'folder', MainNavbar: { _type: 'file', name: "Main Navbar", code: "<!-- WIDGET: Navbar -->" } },
      Footer: { _type: 'folder', MainFooter: { _type: 'file', name: "Main Footer", code: "<!-- WIDGET: Footer -->" } },
      Logo: { _type: 'folder' }
    },
    Body: {
      _type: 'folder',
      Hero: { _type: 'folder', DefaultHero: { _type: 'file', name: "Hero Banner (Default)", code: "<!-- WIDGET: Hero -->" } },
      Sections: {
        _type: 'folder',
        AboutBlock: { _type: 'file', name: "About Us Block", code: "<!-- WIDGET: About -->" },
        ServiceGrid: { _type: 'file', name: "Services Grid", code: "<!-- WIDGET: Service -->" }
      }
    }
  },
  presets: {
    HeroLayouts: {
      _type: 'folder',
      SimpleHTMLHero: { _type: 'file', name: "Simple HTML Hero", code: "<section class='py-20 bg-gray-900 text-white text-center'>\n  <h1 class='text-4xl font-black'>Custom HTML Hero</h1>\n</section>" }
    },
    OtherSections: {
      _type: 'folder',
      CallToAction: { _type: 'file', name: "Call To Action", code: "<section class='py-16 bg-[#9C8465] text-white text-center'>\n  <h2 class='text-3xl'>Book Your Appointment Today!</h2>\n</section>" }
    }
  }
};

export default function ThemeBuilderTab({ shops }) {
  const [selectedShop, setSelectedShop] = useState('');
  const [loadingTheme, setLoadingTheme] = useState(false);
  const [themeSections, setThemeSections] = useState([]);

  const [pagesData, setPagesData] = useState({});
  const [activePageSlug, setActivePageSlug] = useState('home');
  
  const [viewMode, setViewMode] = useState('components');

  const [actions, setActions] = useState({});
  
  // --- Branding & Hero States ---
  const [logoSettings, setLogoSettings] = useState({ logoComponent: 'Logo', logoImage: '', logoPublicId: null });
  const [heroData, setHeroData] = useState({ title: '', subtitle: '', buttonText: '' });
  const [activeLogoMode, setActiveLogoMode] = useState('default_text'); 
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  // --- নতুন স্টেট যুক্ত করুন ---
  const [pendingLogoFile, setPendingLogoFile] = useState(null); 
  const [pendingLogoPreview, setPendingLogoPreview] = useState(null);
  
  // --- Shop Searchable Dropdown States ---
  const [isShopDropdownOpen, setIsShopDropdownOpen] = useState(false);
  const [shopSearchQuery, setShopSearchQuery] = useState('');
  const shopDropdownRef = useRef(null);

  const [activeEditor, setActiveEditor] = useState(null);
  const [editedCode, setEditedCode] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const [themeMap, setThemeMap] = useState(initialThemeMap);
  const [expandedFolders, setExpandedFolders] = useState(new Set(['Core', 'Body', 'HeroLayouts']));

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalTab, setAddModalTab] = useState('widget'); 

  // Map Editor States
  const [mapEditor, setMapEditor] = useState({ isOpen: false, type: '', action: '', path: [], itemType: '', oldKey: '' });
  const [mapInputName, setMapInputName] = useState('');
  const [mapInputCode, setMapInputCode] = useState('');

  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  // Handle click outside for shop dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (shopDropdownRef.current && !shopDropdownRef.current.contains(event.target)) {
        setIsShopDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleShopSelectTrigger = async (shopId) => {
    setShopSearchQuery('');
    setIsShopDropdownOpen(false);
    setSelectedShop(shopId);
    setThemeSections([]);
    setActiveEditor(null);
    setSaveStatus(null);
    
    if(shopId) {
      setLoadingTheme(true);
      try {
        const response = await fetch(`/api/theme-manager?shopId=${shopId}`);
        const data = await response.json();
        if (data.success) {
          setPagesData(data.pages); // ডেটাবেস থেকে পাওয়া পুরো পেজ অবজেক্ট সেভ করছি
          
          // 'home' পেজ ডিফল্ট সিলেক্টেড থাকবে, না থাকলে প্রথম যে পেজটি আছে সেটি
          const initialPage = data.pages['home'] ? 'home' : Object.keys(data.pages)[0];
          setActivePageSlug(initialPage);
          
          // শুধুমাত্র সিলেক্টেড পেজের সেকশনগুলো themeSections-এ লোড করছি
          const sortedSections = (data.pages[initialPage]?.sections || []).sort((a, b) => a.order - b.order);
          setThemeSections(sortedSections);
          
          setActions(data.actions || {});
          
          if (data.logoSettings) {
            setLogoSettings(data.logoSettings);
            if (data.logoSettings.logoComponent === 'LogoText' || data.logoSettings.logoComponent === 'Logo') {
              setActiveLogoMode('default_text');
            } else if (data.logoSettings.logoComponent === 'LogoImage') {
              setActiveLogoMode('default_image');
            } else {
              setActiveLogoMode('custom');
            }
          }
          
          if (data.heroData) {
            setHeroData(data.heroData);
          } else {
            setHeroData({ title: "Mastering The Art Of Grooming", subtitle: "Experience world-class haircuts, classic hot towel shaves, and premium styling in an atmosphere designed for the modern man.", buttonText: "Make Appointment" });
          }
        }
      } catch (error) {
        console.error(error);
        alert('Network error while loading theme.');
      } finally {
        setLoadingTheme(false);
      }
    }
  };

  // পেজ পরিবর্তন করার ফাংশন
  const handlePageChange = (newSlug) => {
    // ১. বর্তমান পেজের পরিবর্তনগুলো pagesData-তে সেভ করে রাখা
    const updatedPages = {
      ...pagesData,
      [activePageSlug]: {
        ...pagesData[activePageSlug],
        sections: themeSections
      }
    };
    setPagesData(updatedPages);

    // ২. নতুন পেজ সিলেক্ট করা এবং তার সেকশনগুলো লোড করা
    setActivePageSlug(newSlug);
    const newSections = updatedPages[newSlug]?.sections || [];
    setThemeSections(newSections);
    setActiveEditor(null);
  };

  // নতুন পেজ তৈরি করার ফাংশন
  const handleAddNewPage = () => {
    const newSlug = window.prompt("Enter new page slug (e.g. about, services, contact):");
    if (!newSlug || newSlug.trim() === '') return;
    
    // স্পেস বা বড় হাতের অক্ষর থাকলে সেটি ঠিক করে নেওয়া
    const slugFormat = newSlug.trim().toLowerCase().replace(/\s+/g, '-');
    
    if (pagesData[slugFormat]) {
      alert("This page already exists!");
      return;
    }

    // বর্তমান পেজটি সেভ করে নতুন পেজ অ্যাড করা
    const updatedPages = {
      ...pagesData,
      [activePageSlug]: { ...pagesData[activePageSlug], sections: themeSections },
      [slugFormat]: { name: slugFormat.charAt(0).toUpperCase() + slugFormat.slice(1), sections: [] }
    };
    
    setPagesData(updatedPages);
    setActivePageSlug(slugFormat);
    setThemeSections([]); // নতুন পেজ তাই সেকশন ফাঁকা
    setActiveEditor(null);
  };

  // পেজ ডিলিট করার ফাংশন
  const handleDeletePage = () => {
    if (activePageSlug === 'home') {
      alert("You cannot delete the home page!");
      return;
    }
    
    if (!window.confirm(`Are you sure you want to delete the "/${activePageSlug}" page? This action cannot be undone.`)) {
      return;
    }

    // ১. pagesData থেকে পেজটি রিমুভ করা
    const updatedPages = { ...pagesData };
    delete updatedPages[activePageSlug];
    setPagesData(updatedPages);

    // ২. actions থেকেও রিমুভ করা (যাতে গারবেজ ডেটা না থাকে)
    const updatedActions = { ...actions };
    delete updatedActions[activePageSlug];
    setActions(updatedActions);

    // ৩. heroData থেকেও রিমুভ করা
    const updatedHeroData = { ...heroData };
    delete updatedHeroData[activePageSlug];
    setHeroData(updatedHeroData);
    
    // ডিলিট করার পর অটোমেটিক 'home' পেজে চলে যাবে
    setActivePageSlug('home');
    setThemeSections(updatedPages['home']?.sections || []);
    setActiveEditor(null);
  };

  const openEditor = (section) => {
    setActiveEditor(section);
    setEditedCode(section.code);
  };

  const handleCodeChange = (e) => {
    const newCode = e.target.value;
    setEditedCode(newCode);
    setThemeSections(sections => 
      sections.map(sec => sec.id === activeEditor.id ? { ...sec, code: newCode } : sec)
    );
  };

  const toggleSectionStatus = (id) => {
    setThemeSections(sections => 
      sections.map(sec => sec.id === id ? { ...sec, isActive: !sec.isActive } : sec)
    );
  };

  const handleDeleteSection = () => {
    if (!activeEditor) return;
    if (window.confirm(`Delete "${activeEditor.name}"?`)) {
      setThemeSections(sections => sections.filter(sec => sec.id !== activeEditor.id));
      setActiveEditor(null);
      setEditedCode('');
    }
  };

  // --- Updated: Only keep file in state, upload will happen on Save ---
  const handleImageUpload = async (eOrFile) => {
    const file = eOrFile?.target?.files ? eOrFile.target.files[0] : eOrFile;
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2MB.');
      return;
    }

    try {
      const base64Image = await fileToBase64(file);
      setPendingLogoFile(base64Image); // Base64 ফর্মে সেভ রাখছি যাতে পরে আপলোড করা সহজ হয়
      setPendingLogoPreview(URL.createObjectURL(file)); // শুধু ব্রাউজারে দেখানোর জন্য
      setLogoSettings({ ...logoSettings, logoImage: '' }); // URL ইনপুট খালি করে দিচ্ছি
    } catch (err) {
      console.error(err);
      alert("Failed to read image file.");
    }
  };

  // Global Magic Paste (Ctrl+V) targeted only for Logo Upload
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      // Strictly target Magnet Paste: only if in Branding view and Image mode
      if (viewMode !== 'branding' || activeLogoMode !== 'default_image') return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          // Check if typing in an input or textarea
          if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return; // Let native paste handle it
          }

          e.preventDefault();
          const file = items[i].getAsFile();
          if (file) {
            handleImageUpload(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [viewMode, activeLogoMode, selectedShop, logoSettings]);

  // ============================================================================
  // MAP MANAGEMENT
  // ============================================================================
  const toggleFolder = (pathStr) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(pathStr)) newExpanded.delete(pathStr);
    else newExpanded.add(pathStr);
    setExpandedFolders(newExpanded);
  };

  const openMapEditor = (type, path, itemType, action = 'add', existingKey = '', existingValue = null) => {
    setMapEditor({ isOpen: true, type, path, action, itemType, oldKey: existingKey });
    if (action === 'edit' && existingValue) {
      setMapInputName(existingValue.name || existingKey);
      setMapInputCode(existingValue.code || '');
    } else {
      setMapInputName('');
      setMapInputCode('');
    }
  };

  const handleMapDelete = (type, path, keyToDelete) => {
    if(!window.confirm(`Are you sure you want to delete "${keyToDelete}"?`)) return;
    
    const newMap = JSON.parse(JSON.stringify(themeMap)); 
    let target = newMap[type];
    for (const key of path) { target = target[key]; }
    
    delete target[keyToDelete];
    setThemeMap(newMap);
  };

  const handleMapSave = (e) => {
    e.preventDefault();
    if (!mapInputName) return;

    const newMap = JSON.parse(JSON.stringify(themeMap));
    let target = newMap[mapEditor.type];
    for (const key of mapEditor.path) { target = target[key]; }

    const keyName = mapEditor.itemType === 'folder' ? mapInputName.replace(/\s+/g, '') : mapInputName.replace(/\s+/g, '_');

    if (mapEditor.action === 'edit' && mapEditor.oldKey && mapEditor.oldKey !== keyName) {
      target[keyName] = target[mapEditor.oldKey];
      delete target[mapEditor.oldKey];
    }

    if (mapEditor.itemType === 'folder') {
      if (mapEditor.action === 'add') target[keyName] = { _type: 'folder' };
      setExpandedFolders(new Set([...expandedFolders, mapEditor.path.concat(keyName).join('-')]));
    } else if (mapEditor.itemType === 'file') {
      target[keyName] = { _type: 'file', name: mapInputName, code: mapInputCode };
    }

    setThemeMap(newMap);
    setMapEditor({ ...mapEditor, isOpen: false });
  };

  const renderTree = (node, path, type) => {
    if (!node) return null;

    return Object.entries(node).map(([key, value]) => {
      if (key === '_type') return null; 
      const currentPath = [...path, key];
      const pathStr = currentPath.join('-');

      if (value._type === 'folder') {
        const isExpanded = expandedFolders.has(pathStr);
        return (
          <div key={pathStr} className="ml-4 mt-2">
            <div className="flex justify-between items-center bg-gray-50 border border-gray-200 p-2 rounded-sm group hover:border-[#9C8465] transition-colors">
              <button onClick={() => toggleFolder(pathStr)} className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-widest flex-1 text-left">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <FolderPlus size={14} className="text-[#9C8465]" /> {key}
              </button>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openMapEditor(type, currentPath, 'folder')} className="text-gray-400 hover:text-indigo-600" title="Add Subfolder"><FolderPlus size={12}/></button>
                <button onClick={() => openMapEditor(type, currentPath, 'file')} className="text-gray-400 hover:text-green-600" title="Add File"><FilePlus size={12}/></button>
                <button onClick={() => openMapEditor(type, path, 'folder', 'edit', key, value)} className="text-gray-400 hover:text-blue-500" title="Edit Folder"><Edit2 size={12}/></button>
                <button onClick={() => handleMapDelete(type, path, key)} className="text-gray-400 hover:text-red-500" title="Delete Folder"><Trash2 size={12}/></button>
              </div>
            </div>
            {isExpanded && (
              <div className="border-l-2 border-gray-200 ml-3 pl-2">
                 {renderTree(value, currentPath, type)}
                 {Object.keys(value).length === 1 && <p className="text-[9px] text-gray-400 italic ml-4 mt-2">Empty Folder</p>}
              </div>
            )}
          </div>
        );
      } else if (value._type === 'file') {
        return (
          <div key={pathStr} className="ml-4 mt-2 flex justify-between items-center bg-white border border-gray-100 p-2 rounded-sm group hover:border-[#9C8465] hover:shadow-sm transition-all">
             <div className="flex items-center gap-2 overflow-hidden flex-1 cursor-pointer" onClick={() => insertSection(value.name, value.code)}>
               <FileCode2 size={14} className="text-gray-400 shrink-0 group-hover:text-[#9C8465]" />
               <div className="flex flex-col truncate">
                 <span className="text-[11px] font-bold text-[#1A1917] truncate">{value.name}</span>
                 <span className="text-[9px] font-mono text-gray-400 truncate">{value.code}</span>
               </div>
             </div>
             
             <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
               <button onClick={() => openMapEditor(type, path, 'file', 'edit', key, value)} className="p-1 text-gray-400 hover:text-blue-500 bg-gray-50 rounded-sm" title="Edit File"><Edit2 size={12}/></button>
               <button onClick={() => handleMapDelete(type, path, key)} className="p-1 text-gray-400 hover:text-red-500 bg-gray-50 rounded-sm" title="Delete File"><Trash2 size={12}/></button>
               <button onClick={() => insertSection(value.name, value.code)} className="bg-[#1A1917] text-white px-2 py-1 text-[9px] uppercase tracking-widest rounded-sm hover:bg-[#9C8465] transition-colors">
                 Insert
               </button>
             </div>
          </div>
        );
      }
      return null;
    });
  };

  const insertSection = (name, code) => {
    const newSection = {
      id: `sec_${Date.now()}`,
      name: name,
      isActive: true,
      order: themeSections.length + 1,
      code: code
    };
    setThemeSections([...themeSections, newSection]);
    setActiveEditor(newSection);
    setEditedCode(newSection.code);
    setIsAddModalOpen(false);
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    const sectionName = e.target.customName.value;
    if (!sectionName) return;
    insertSection(sectionName, `<section class="py-10 bg-white">\n  <div class="max-w-6xl mx-auto px-6">\n    <h2 class="text-2xl font-black text-[#1A1917]">${sectionName}</h2>\n    {/* Start Custom HTML Coding Here */}\n  </div>\n</section>`);
  };

  // Drag and Drop
  const handleDragStart = (e, index) => {
    dragItem.current = index;
    e.dataTransfer.setData('text/plain', index);
    e.currentTarget.classList.add('opacity-50');
  };
  const handleDragEnter = (e, index) => { dragOverItem.current = index; };
  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('opacity-50');
    if (dragItem.current !== null && dragOverItem.current !== null) {
      const newSections = [...themeSections];
      const draggedItemContent = newSections[dragItem.current];
      newSections.splice(dragItem.current, 1);
      newSections.splice(dragOverItem.current, 0, draggedItemContent);
      const reordered = newSections.map((sec, i) => ({ ...sec, order: i + 1 }));
      setThemeSections(reordered);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const saveThemeToDatabase = async () => {
    if (!selectedShop) return;
    setIsSaving(true);
    setSaveStatus(null);
    try {
      let finalLogoSettings = { ...logoSettings };

      // ===============================================
      // ১. যদি নতুন ছবি ব্রাউজারে সিলেক্ট করা থাকে (Pending File)
      // ===============================================
      if (activeLogoMode === 'default_image' && pendingLogoFile) {
        setIsUploadingLogo(true);
        
        // আপলোড টু ক্লাউডিনারি
        const response = await fetch('/api/cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file: pendingLogoFile,
            folder: `shops/${selectedShop}/theme`
          })
        });

        const uploadData = await response.json();
        if (!uploadData.success) throw new Error("Image upload failed");

        // ব্যাকগ্রাউন্ড ক্লিনআপ (পুরনো লোগো ডিলিট করা)
        if (logoSettings.logoPublicId && logoSettings.logoPublicId !== uploadData.public_id) {
          fetch('/api/cloudinary', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: logoSettings.logoPublicId })
          }).catch(err => console.log("Silent old logo cleanup failed"));
        }

        finalLogoSettings = {
          ...finalLogoSettings,
          logoImage: uploadData.url,
          logoPublicId: uploadData.public_id
        };
        
        setLogoSettings(finalLogoSettings);
        setPendingLogoFile(null); // আপলোড শেষে পেন্ডিং ফাইল ক্লিয়ার
        setIsUploadingLogo(false);
      }

      // ===============================================
      // ২. ফায়ারবেস/ডাটাবেস সেভ লজিক
      // ===============================================
      
      // সেভ করার আগে বর্তমান পেজের লেটেস্ট সেকশনগুলো pagesData-তে সিঙ্ক করে নেওয়া
      const pagesToSave = {
        ...pagesData,
        [activePageSlug]: {
          ...pagesData[activePageSlug],
          sections: themeSections.map((s, i) => ({ ...s, order: i + 1 }))
        }
      };

      const response = await fetch('/api/theme-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: selectedShop,
          pages: pagesToSave, // sections-এর বদলে লেটেস্ট pages অবজেক্ট পাঠাচ্ছি
          logoSettings: finalLogoSettings,
          heroData: heroData,
          actions: actions
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch (error) {
      alert('Error saving theme or uploading image.');
      setIsUploadingLogo(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoModeSelection = (e) => {
    const val = e.target.value;
    setActiveLogoMode(val); 
    if (val === 'default_text') setLogoSettings({ logoComponent: 'LogoText', logoImage: logoSettings.logoImage, logoPublicId: logoSettings.logoPublicId }); 
    else if (val === 'default_image') setLogoSettings({ logoComponent: 'LogoImage', logoImage: logoSettings.logoImage, logoPublicId: logoSettings.logoPublicId });
    else if (val === 'custom') setLogoSettings({ logoComponent: '', logoImage: logoSettings.logoImage, logoPublicId: logoSettings.logoPublicId });
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-sm shadow-xl border-[6px] border-[#1A1917] animate-in fade-in duration-300 min-h-[600px] flex flex-col">
      
      {/* ======================================================================== */}
      {/* MAP EDITOR MODAL */}
      {/* ======================================================================== */}
      {mapEditor.isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
           <form onSubmit={handleMapSave} className="bg-white p-6 rounded-sm shadow-2xl w-full max-w-md border-[4px] border-[#1A1917] animate-in zoom-in-95">
             <h3 className="text-sm font-black uppercase tracking-widest mb-4 border-b pb-2 flex items-center gap-2">
               {mapEditor.action === 'edit' ? <Edit2 size={16}/> : <Plus size={16}/>} 
               {mapEditor.action === 'edit' ? 'Edit' : 'Add New'} {mapEditor.itemType === 'folder' ? 'Folder' : 'File'}
             </h3>
             <p className="text-[10px] text-gray-500 mb-4 font-mono tracking-widest">Path: root/{mapEditor.path.join('/')}</p>
             
             <div className="space-y-4">
               <input autoFocus required value={mapInputName} onChange={e => setMapInputName(e.target.value)} type="text" placeholder={`${mapEditor.itemType === 'folder' ? 'Folder Name (e.g. Navbars)' : 'Display Name (e.g. Premium Navbar)'}`} className="w-full p-3 border-2 border-gray-200 outline-none text-xs font-bold focus:border-[#9C8465]"/>
               
               {mapEditor.itemType === 'file' && (
                 <textarea required value={mapInputCode} onChange={e => setMapInputCode(e.target.value)} rows={4} placeholder={`Exact Code or Tag\n(e.g. <!-- WIDGET: NavbarV2 -->)`} className="w-full p-3 border-2 border-gray-200 outline-none font-mono text-[10px] focus:border-[#9C8465] custom-scrollbar"/>
               )}
             </div>

             <div className="flex gap-2 mt-6">
               <button type="button" onClick={() => setMapEditor({ ...mapEditor, isOpen: false })} className="flex-1 py-3 bg-gray-100 text-xs font-bold uppercase tracking-widest hover:bg-gray-200">Cancel</button>
               <button type="submit" className="flex-1 py-3 bg-[#1A1917] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#9C8465]">Save</button>
             </div>
           </form>
        </div>
      )}

      {/* ======================================================================== */}
      {/* ADVANCED ADD MODAL (DIALOG POPUP) */}
      {/* ======================================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#1A1917]/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-sm shadow-2xl max-w-4xl w-full border-[6px] border-[#1A1917] relative flex flex-col h-[85vh] animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center p-6 border-b-2 border-gray-100 shrink-0">
               <h2 className="text-lg font-black uppercase tracking-widest text-[#1A1917] flex items-center gap-2">
                 <Plus size={20} className="text-[#9C8465]" /> Add New Section
               </h2>
               <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                 <X size={24} />
               </button>
            </div>

            <div className="flex border-b-2 border-gray-100 bg-gray-50 shrink-0">
               <button onClick={() => setAddModalTab('widget')} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-colors ${addModalTab === 'widget' ? 'bg-[#1A1917] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Widget Mapping</button>
               <button onClick={() => setAddModalTab('preset')} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-colors ${addModalTab === 'preset' ? 'bg-[#1A1917] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>HTML Presets</button>
               <button onClick={() => setAddModalTab('custom')} className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-colors ${addModalTab === 'custom' ? 'bg-[#1A1917] text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Custom Code</button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 bg-gray-50 custom-scrollbar">
              {addModalTab === 'widget' && (
                <div className="bg-white border-2 border-gray-200 rounded-sm p-4 min-h-full">
                  <div className="flex justify-between items-center mb-6 pb-2 border-b border-gray-100">
                    <h3 className="text-sm font-black uppercase tracking-widest text-[#1A1917]">Component Directory</h3>
                    <button onClick={() => openMapEditor('widgets', [], 'folder')} className="text-[10px] bg-gray-100 text-gray-700 px-3 py-1.5 rounded-sm uppercase font-bold flex items-center gap-1 hover:bg-gray-200 transition-colors">
                      <FolderPlus size={12}/> New Root Folder
                    </button>
                  </div>
                  <div className="pr-4">
                    {renderTree(themeMap.widgets, [], 'widgets')}
                  </div>
                </div>
              )}

              {addModalTab === 'preset' && (
                <div className="bg-white border-2 border-gray-200 rounded-sm p-4 min-h-full">
                  <div className="flex justify-between items-center mb-6 pb-2 border-b border-gray-100">
                    <h3 className="text-sm font-black uppercase tracking-widest text-[#1A1917]">HTML Presets Library</h3>
                    <button onClick={() => openMapEditor('presets', [], 'folder')} className="text-[10px] bg-gray-100 text-gray-700 px-3 py-1.5 rounded-sm uppercase font-bold flex items-center gap-1 hover:bg-gray-200 transition-colors">
                      <FolderPlus size={12}/> New Category
                    </button>
                  </div>
                  <div className="pr-4">
                    {renderTree(themeMap.presets, [], 'presets')}
                  </div>
                </div>
              )}

              {addModalTab === 'custom' && (
                <form onSubmit={handleCreateCustom} className="max-w-md mx-auto bg-white p-8 border-2 border-gray-200 rounded-sm mt-10 shadow-lg">
                   <div className="text-center mb-6">
                     <Code2 size={40} className="mx-auto text-[#9C8465] mb-4" />
                     <h3 className="text-lg font-black uppercase tracking-widest text-[#1A1917]">Create Custom Block</h3>
                     <p className="text-xs text-gray-500 font-medium mt-2">Initialize a blank Tailwind/HTML section for coding.</p>
                   </div>
                   <input required name="customName" type="text" placeholder="Enter Section Name (e.g. Testimonial)" className="w-full p-4 border-2 border-gray-200 focus:border-[#9C8465] outline-none font-bold text-sm rounded-sm mb-4" />
                   <button type="submit" className="w-full bg-[#1A1917] text-white py-4 font-black uppercase tracking-widest text-xs rounded-sm hover:bg-[#9C8465] transition-colors">Generate Block</button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}


      {/* ======================================================================== */}
      {/* MAIN UI DASHBOARD */}
      {/* ======================================================================== */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 border-b-2 border-gray-100 pb-6">
        <h2 className="text-lg font-black uppercase tracking-widest flex items-center gap-2">
          <Palette size={20} className="text-[#9C8465]"/> Theme Builder Interface
        </h2>
        
        <div className="w-full md:w-1/3 flex items-center gap-4">
          {saveStatus === 'success' && <span className="text-green-600 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest animate-in fade-in"><CheckCircle size={14}/> Saved</span>}
          
          {/* Custom Searchable Shop Dropdown */}
          <div className="flex-grow relative" ref={shopDropdownRef}>
            <div 
              onClick={() => setIsShopDropdownOpen(!isShopDropdownOpen)}
              className="w-full p-3 border-2 border-[#1A1917] outline-none font-bold text-sm rounded-sm cursor-pointer bg-gray-50 text-[#1A1917] flex justify-between items-center"
            >
              <span className="truncate">
                {selectedShop 
                  ? `${shops.find(s => s.id === selectedShop)?.name || 'Unknown'} (${selectedShop})` 
                  : '-- Select Shop to Edit Theme --'}
              </span>
              <ChevronDown size={16} className={`transition-transform ${isShopDropdownOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {isShopDropdownOpen && (
              <div className="absolute top-[110%] left-0 w-full bg-white border-2 border-[#1A1917] shadow-xl z-50 rounded-sm overflow-hidden animate-in fade-in slide-in-from-top-2">
                <div className="p-2 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                  <Search size={14} className="text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search by name or ID..." 
                    value={shopSearchQuery}
                    onChange={(e) => setShopSearchQuery(e.target.value)}
                    className="w-full bg-transparent outline-none text-xs font-bold text-[#1A1917]"
                    autoFocus
                  />
                </div>
                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                  <button 
                    onClick={() => { setSelectedShop(''); setIsShopDropdownOpen(false); }} 
                    className="w-full text-left p-3 text-xs font-bold text-gray-500 hover:bg-gray-100 border-b border-gray-100 transition-colors"
                  >
                    -- Clear Selection --
                  </button>
                  {shops.filter(s => s.name.toLowerCase().includes(shopSearchQuery.toLowerCase()) || s.id.toLowerCase().includes(shopSearchQuery.toLowerCase())).map(shop => (
                    <button 
                      key={shop.id} 
                      onClick={() => handleShopSelectTrigger(shop.id)}
                      className="w-full flex justify-between items-center text-left p-3 text-xs font-bold text-[#1A1917] hover:bg-[#9C8465] hover:text-white border-b border-gray-50 transition-colors group"
                    >
                      <span className="truncate">{shop.name}</span>
                      <span className="opacity-50 text-[9px] uppercase tracking-widest shrink-0">{shop.id}</span>
                    </button>
                  ))}
                  {shops.filter(s => s.name.toLowerCase().includes(shopSearchQuery.toLowerCase()) || s.id.toLowerCase().includes(shopSearchQuery.toLowerCase())).length === 0 && (
                    <div className="p-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">No shops found</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {!selectedShop ? (
        <div className="flex-grow flex flex-col items-center justify-center text-gray-400 opacity-60">
           <Store size={64} className="mb-4 text-[#9C8465]" />
           <h3 className="text-sm font-black uppercase tracking-widest text-[#1A1917] mb-2">No Shop Selected</h3>
        </div>
      ) : loadingTheme ? (
        <div className="flex-grow flex items-center justify-center">
          <Loader2 size={40} className="animate-spin text-[#9C8465]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-grow">
          
          {/* Left Panel */}
          <div className="lg:col-span-1 border-2 border-gray-200 rounded-sm bg-gray-50 p-4 flex flex-col h-[600px]">
            
            <div className="flex mb-5 border-2 border-gray-200 rounded-sm overflow-hidden shrink-0">
              <button 
                onClick={() => setViewMode('components')} 
                className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors ${viewMode === 'components' ? 'bg-[#1A1917] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
              >
                Layout
              </button>
              <button 
                onClick={() => setViewMode('branding')} 
                className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors ${viewMode === 'branding' ? 'bg-[#1A1917] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
              >
                Branding
              </button>
              <button 
                onClick={() => setViewMode('actions')} 
                className={`flex-1 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors ${viewMode === 'actions' ? 'bg-[#1A1917] text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
              >
                CTA & Links
              </button>
            </div>

            {viewMode === 'components' ? (
              <>
                {/* --- PAGE MANAGER UI (Redesigned) --- */}
                <div className="bg-gray-200 p-3 rounded-sm mb-6 border border-gray-300 flex flex-col gap-3">
                  
                  {/* Top Row: Title & Action Buttons */}
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                      Page Manager
                    </span>
                    <div className="flex items-center gap-2">
                      {activePageSlug !== 'home' && (
                        <button
                          onClick={handleDeletePage}
                          className="text-[10px] bg-red-100 text-red-600 px-2.5 py-1.5 rounded-sm uppercase font-black tracking-widest flex items-center gap-1 hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                          title="Delete Current Page"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      )}
                      <button
                        onClick={handleAddNewPage}
                        className="text-[10px] bg-white text-[#1A1917] px-2.5 py-1.5 rounded-sm uppercase font-black tracking-widest flex items-center gap-1 hover:bg-[#1A1917] hover:text-white transition-colors shadow-sm border border-gray-300"
                        title="Create a New Page"
                      >
                        <Plus size={12} /> New Page
                      </button>
                    </div>
                  </div>
                  
                  {/* Bottom Row: Full-width Dropdown */}
                  <select
                    value={activePageSlug}
                    onChange={(e) => handlePageChange(e.target.value)}
                    className="w-full bg-white border-2 border-gray-300 p-2.5 text-xs font-black text-[#1A1917] outline-none cursor-pointer uppercase tracking-widest rounded-sm focus:border-[#9C8465] transition-colors"
                  >
                    {Object.keys(pagesData).map((slug) => (
                      <option key={slug} value={slug} className="font-bold">
                        /{slug} - {pagesData[slug].name || slug}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* --- COMPONENTS HEADER --- */}
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200 relative">
                   <h3 className="text-xs font-black uppercase tracking-widest text-[#1A1917] flex items-center gap-2">
                     <Settings2 size={14}/> Components
                   </h3>
                   
                   <button 
                     onClick={() => setIsAddModalOpen(true)} 
                     className="text-[10px] bg-[#1A1917] text-white px-3 py-1.5 rounded-sm uppercase font-bold flex items-center gap-1 hover:bg-[#9C8465] transition-colors shadow-md"
                   >
                     <Plus size={12}/> Add
                   </button>
                </div>
                
                {/* Draggable Component List */}
                <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-2 mb-4">
                   {themeSections.map((section, index) => (
                     <div 
                       key={section.id} 
                       draggable
                       onDragStart={(e) => handleDragStart(e, index)}
                       onDragEnter={(e) => handleDragEnter(e, index)}
                       onDragEnd={handleDragEnd}
                       onDragOver={(e) => e.preventDefault()}
                       className={`p-3 border-2 rounded-sm cursor-pointer transition-all flex items-center justify-between group ${activeEditor?.id === section.id ? 'border-[#9C8465] bg-white shadow-md' : 'border-gray-200 bg-white hover:border-gray-300'}`}
                       onClick={() => openEditor(section)}
                     >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-[#9C8465] p-1">
                            <GripVertical size={16} />
                          </div>
                          
                          <div className="flex-1 pointer-events-none">
                            <p className={`text-xs font-bold uppercase tracking-wide ${!section.isActive && 'text-gray-400 line-through'}`}>{section.name}</p>
                            <p className="text-[9px] text-gray-500 font-mono tracking-widest mt-0.5">
                              {section.code.includes('WIDGET:') ? 'Core Widget' : 'Raw HTML'}
                            </p>
                          </div>
                        </div>
                        
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleSectionStatus(section.id); }}
                          className={`p-1.5 rounded-sm shrink-0 ${section.isActive ? 'text-green-600 bg-green-50 hover:bg-green-100' : 'text-gray-400 bg-gray-100 hover:bg-gray-200'}`}
                        >
                          {section.isActive ? <Eye size={14}/> : <EyeOff size={14}/>}
                        </button>
                     </div>
                   ))}
                </div>
              </>
            ) : (
              // BRANDING INSTRUCTIONS IN LEFT PANEL
              <div className="flex-grow flex flex-col items-center justify-center text-center px-4">
                 <ImageIcon size={48} className="mb-4 text-gray-300" />
                 <h3 className="text-sm font-black uppercase tracking-widest text-[#1A1917] mb-2">Global Branding</h3>
                 <p className="text-[10px] font-bold tracking-widest text-gray-500 leading-relaxed">
                   Manage shop logo, hero content, and global configurations from the right panel.
                 </p>
              </div>
            )}

            <button 
              onClick={saveThemeToDatabase} disabled={isSaving}
              className="w-full mt-4 bg-[#1A1917] text-white py-4 font-black uppercase tracking-widest text-[10px] rounded-sm hover:bg-[#9C8465] transition-colors flex items-center justify-center gap-2 shadow-md"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <><Save size={14}/> Save Changes</>}
            </button>
          </div>

          {/* Right Panel: Dynamic (Editor vs Branding) */}
          <div className="lg:col-span-2 border-2 border-gray-200 rounded-sm bg-[#1e1e1e] flex flex-col h-[600px] overflow-hidden shadow-inner">
            
            {viewMode === 'components' ? (
              // CODE EDITOR
              activeEditor ? (
                <>
                  <div className="bg-[#2d2d2d] border-b border-[#404040] p-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Code2 size={16} className="text-[#9C8465]" />
                      <h3 className="text-xs font-mono font-bold text-gray-300">
                        {activeEditor.name}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={handleDeleteSection} className="text-red-400 hover:text-white hover:bg-red-500 p-1.5 rounded-sm transition-colors">
                         <Trash2 size={14}/>
                       </button>
                    </div>
                  </div>
                  
                  <textarea 
                    value={editedCode}
                    onChange={handleCodeChange}
                    className="flex-grow bg-transparent text-[#d4d4d4] font-mono text-[13px] p-6 outline-none resize-none custom-scrollbar leading-relaxed whitespace-pre"
                    spellCheck="false"
                  />
                </>
              ) : (
                <div className="flex-grow flex flex-col items-center justify-center text-gray-500">
                  <p className="text-xs font-mono tracking-widest text-center px-8">Select a section to edit its code.</p>
                </div>
              )
            ) : viewMode === 'branding' ? (
              // BRANDING SETTINGS PANEL (Logo + Hero Section)
              <>
                <div className="bg-[#2d2d2d] border-b border-[#404040] p-3 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Palette size={16} className="text-[#9C8465]" />
                    <h3 className="text-xs font-mono font-bold text-gray-300">Logo & Branding Setup</h3>
                  </div>
                </div>
                
                <div className="flex-grow p-8 overflow-y-auto custom-scrollbar">
                  <div className="max-w-md space-y-12">
                    
                    {/* --- LOGO SETTINGS BLOCK --- */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 block">Logo Component Mode</label>
                        <select
                          value={activeLogoMode}
                          onChange={handleLogoModeSelection}
                          className="w-full p-4 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-bold text-xs rounded-sm cursor-pointer focus:border-[#9C8465]"
                        >
                          <option value="default_text">Default Component (Text Based)</option>
                          <option value="default_image">Default Component (Image / Hosted)</option>
                          <option value="custom">Custom React Component</option>
                        </select>
                        
                        <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-2 leading-relaxed">
                          {activeLogoMode === 'default_text' && 'Automatically generates the dual-tone typography using the Shop Name.'}
                          {activeLogoMode === 'default_image' && 'Image will be shown. Text will be hidden for SEO (Screen Reader Only).'}
                          {activeLogoMode === 'custom' && 'Injects a completely different Component mapping from your codebase.'}
                        </p>
                      </div>

                      {activeLogoMode === 'default_image' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300 bg-[#252525] p-5 rounded-sm border border-[#404040]">
                          <div className="relative border-2 border-dashed border-[#555] p-8 text-center hover:border-[#9C8465] transition-colors rounded-sm group cursor-pointer bg-[#1e1e1e]">
                             <input type="file" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Upload to Cloudinary" />
                             {isUploadingLogo ? (
                               <Loader2 size={24} className="mx-auto mb-3 text-[#9C8465] animate-spin" />
                             ) : (
                               <UploadCloud size={24} className="mx-auto mb-3 text-[#9C8465] group-hover:scale-110 transition-transform" />
                             )}
                             <p className="text-xs font-bold text-gray-300 uppercase tracking-wide">
                               {isUploadingLogo ? 'Uploading to CDN...' : 'Click or Paste Image Here'}
                             </p>
                             <p className="text-[9px] font-mono mt-2 text-gray-500 uppercase tracking-widest">Cloudinary Global CDN</p>
                          </div>

                          <div className="space-y-2 mt-4">
                             <label className="text-[9px] font-black uppercase tracking-widest text-gray-500 block">Or Paste Direct CDN URL</label>
                             <input
                               type="text"
                               value={logoSettings.logoImage || ''}
                               onChange={e => setLogoSettings({...logoSettings, logoImage: e.target.value})}
                               placeholder="https://res.cloudinary.com/..."
                               className="w-full p-3 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-mono text-[10px] rounded-sm focus:border-[#9C8465]"
                             />
                          </div>
                          
                          {/* পেন্ডিং প্রিভিউ অথবা অলরেডি সেভ হওয়া লোগো দেখাবে */}
                          {(pendingLogoPreview || logoSettings.logoImage) && (
                            <div className="mt-4 p-4 bg-white rounded-sm inline-block shadow-lg border border-gray-200">
                              <img src={pendingLogoPreview || logoSettings.logoImage} alt="Logo Preview" className="h-12 w-auto object-contain" />
                            </div>
                          )}
                        </div>
                      )}

                      {activeLogoMode === 'custom' && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300 bg-[#252525] p-5 rounded-sm border border-[#404040]">
                           <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block flex items-center gap-2">
                             <Code2 size={12}/> Exact Component Name
                           </label>
                           <input
                             type="text"
                             value={logoSettings.logoComponent || ''}
                             onChange={e => setLogoSettings({...logoSettings, logoComponent: e.target.value})}
                             placeholder="e.g., LogoV2"
                             className="w-full p-4 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-bold text-sm rounded-sm focus:border-[#9C8465]"
                           />
                           <p className="text-[9px] font-mono mt-2 text-[#9C8465] uppercase tracking-widest">
                             Must match the key in LogoRegistry (Footer/Navbar)
                           </p>
                        </div>
                      )}
                    </div>

                    {/* --- HERO SECTION EDITOR BLOCK --- */}
                    <div className="space-y-6 pt-6 border-t border-[#404040]">
                      <div className="flex items-center gap-2">
                        <Type size={16} className="text-[#9C8465]" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-300">Hero Section Content</h3>
                      </div>
                      
                      <div className="space-y-4 animate-in fade-in duration-300 bg-[#252525] p-5 rounded-sm border border-[#404040]">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Main Title (Dynamic)</label>
                          <textarea
                            value={heroData[activePageSlug]?.title || ''}
                            onChange={e => setHeroData({
                              ...heroData,
                              [activePageSlug]: {
                                ...(heroData[activePageSlug] || {}),
                                title: e.target.value
                              }
                            })}
                            placeholder="e.g., Mastering The Art Of Grooming"
                            rows={2}
                            className="w-full p-4 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-bold text-sm rounded-sm focus:border-[#9C8465] resize-none custom-scrollbar"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Subtitle</label>
                          <textarea
                            value={heroData[activePageSlug]?.subtitle || ''}
                            onChange={e => setHeroData({
                              ...heroData,
                              [activePageSlug]: {
                                ...(heroData[activePageSlug] || {}),
                                subtitle: e.target.value
                              }
                            })}
                            placeholder="e.g., Experience world-class haircuts..."
                            rows={3}
                            className="w-full p-4 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-medium text-xs rounded-sm focus:border-[#9C8465] resize-none custom-scrollbar leading-relaxed"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block">Primary Button Text</label>
                          <input
                            type="text"
                            value={heroData[activePageSlug]?.buttonText || ''}
                            onChange={e => setHeroData({
                              ...heroData,
                              [activePageSlug]: {
                                ...(heroData[activePageSlug] || {}),
                                buttonText: e.target.value
                              }
                            })}
                            placeholder="e.g., Make Appointment"
                            className="w-full p-4 border-2 border-[#404040] bg-[#1e1e1e] text-white outline-none font-bold text-sm rounded-sm focus:border-[#9C8465]"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </>
            ) : (
              // =========================================================
              // নতুন ACTIONS UI ব্লক (CTA & Links)
              // =========================================================
              <>
                <div className="bg-[#2d2d2d] border-b border-[#404040] p-3 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-2">
                    <Link2 size={16} className="text-[#9C8465]" />
                    <h3 className="text-xs font-mono font-bold text-gray-300">Action & CTA Configuration</h3>
                  </div>
                </div>
                
                <div className="flex-grow p-8 overflow-y-auto custom-scrollbar">
                  <div className="max-w-xl space-y-6">
                    
                    {themeSections.filter(s => s.isActive).map(section => {
                      // Markdown হিডেন ইস্যু এড়াতে new RegExp ব্যবহার করা হয়েছে
                      const widgetRegex = new RegExp('WIDGET: \s*([A-Za-z0-9_]+)');
                      
                      // কোড থেকে উইজেটের নাম বের করা (যেমন: Hero)
                      const widgetMatch = section.code ? section.code.match(widgetRegex) : null;
                      const widgetType = widgetMatch ? widgetMatch[1] : null;
                      
                      // Component Registry থেকে বাটন স্কিমা বের করা
                      const expectedButtons = widgetType && WidgetSchema[widgetType] ? WidgetSchema[widgetType].buttons : null;

                      // যদি এই উইজেটের জন্য কোনো বাটন রেজিস্ট্রি না থাকে, তবে স্কিপ করবে
                      if (!expectedButtons || expectedButtons.length === 0) return null;

                      return (
                        <div key={section.id} className="space-y-4 animate-in fade-in duration-300 bg-[#252525] p-6 rounded-sm border border-[#404040]">
                          <div className="border-b border-[#404040] pb-2 mb-4 flex justify-between items-center">
                            <h4 className="text-xs font-black uppercase tracking-widest text-[#9C8465]">
                              {section.name}
                            </h4>
                            <span className="text-[9px] font-mono text-gray-500 uppercase">{widgetType}</span>
                          </div>
                          
                          <div className="space-y-6">
                            {expectedButtons.map(btn => (
                              <div key={btn.id} className="space-y-3 bg-[#1e1e1e] p-4 rounded-sm border border-[#333]">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                  <ChevronRight size={12} className="text-[#9C8465]"/> {btn.label}
                                </label>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  {/* ১. Button Text Input */}
                                  <input 
                                    type="text" 
                                    placeholder="Button Text (e.g. Learn More)"
                                    value={actions[activePageSlug]?.[section.id]?.[btn.id]?.text || ''}
                                    onChange={(e) => setActions(prev => ({
                                      ...prev,
                                      [activePageSlug]: {
                                        ...(prev[activePageSlug] || {}),
                                        [section.id]: {
                                          ...(prev[activePageSlug]?.[section.id] || {}),
                                          [btn.id]: { 
                                            ...(prev[activePageSlug]?.[section.id]?.[btn.id] || {}), 
                                            text: e.target.value 
                                          }
                                        }
                                      }
                                    }))}
                                    className="w-full p-4 border-2 border-[#404040] bg-[#2d2d2d] text-white outline-none font-bold text-xs rounded-sm focus:border-[#9C8465] transition-colors"
                                  />
                                  
                                  {/* ২. Button URL Input */}
                                  <input 
                                    type="text" 
                                    placeholder="URL (e.g. /contact or #about)"
                                    value={actions[activePageSlug]?.[section.id]?.[btn.id]?.url || ''}
                                    onChange={(e) => setActions(prev => ({
                                      ...prev,
                                      [activePageSlug]: {
                                        ...(prev[activePageSlug] || {}),
                                        [section.id]: {
                                          ...(prev[activePageSlug]?.[section.id] || {}),
                                          [btn.id]: { 
                                            ...(prev[activePageSlug]?.[section.id]?.[btn.id] || {}), 
                                            url: e.target.value 
                                          }
                                        }
                                      }
                                    }))}
                                    className="w-full p-4 border-2 border-[#404040] bg-[#2d2d2d] text-white outline-none font-mono text-[10px] rounded-sm focus:border-[#9C8465] transition-colors"
                                  />

                                  {/* ৩. New: Target Mode Dropdown */}
                                  <select
                                    value={actions[activePageSlug]?.[section.id]?.[btn.id]?.targetMode || '_self'}
                                    onChange={(e) => setActions(prev => ({
                                      ...prev,
                                      [activePageSlug]: {
                                        ...(prev[activePageSlug] || {}),
                                        [section.id]: {
                                          ...(prev[activePageSlug]?.[section.id] || {}),
                                          [btn.id]: { 
                                            ...(prev[activePageSlug]?.[section.id]?.[btn.id] || {}), 
                                            targetMode: e.target.value 
                                          }
                                        }
                                      }
                                    }))}
                                    className="w-full p-4 border-2 border-[#404040] bg-[#2d2d2d] text-gray-300 outline-none font-bold text-[10px] uppercase tracking-widest rounded-sm focus:border-[#9C8465] transition-colors cursor-pointer"
                                  >
                                    <option value="_self">Same Tab (Default)</option>
                                    <option value="_blank">New Tab</option>
                                    <option value="modal">In-App Popup</option>
                                  </select>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* যদি কোনো সেকশনে বাটন না থাকে তবে মেসেজ দেখাবে */}
                    {themeSections.filter(s => {
                      const widgetRegex = new RegExp('WIDGET: \s*([A-Za-z0-9_]+)');
                      const match = s.code ? s.code.match(widgetRegex) : null;
                      return s.isActive && match && WidgetSchema[match[1]];
                    }).length === 0 && (
                      <div className="text-center text-gray-500 mt-10 text-[10px] font-bold uppercase tracking-widest border-2 border-dashed border-[#404040] p-10 rounded-sm">
                        No configurable buttons found in active sections.
                      </div>
                    )}
                    
                  </div>
                </div>
              </>
            )}
            
          </div>

        </div>
      )}
    </div>
  );
}