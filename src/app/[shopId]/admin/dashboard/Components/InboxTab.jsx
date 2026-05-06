"use client";
import React, { useState, useEffect } from 'react';
import { 
  Mail, Phone, Clock, CheckCircle2, Archive, Trash2, 
  Copy, Users, UserPlus, Inbox, Send, Loader2, AlertCircle
} from 'lucide-react';

// Import Firestore functions from central config
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Phone Formatter Import (Ensure this path is correct)
import { formatPhoneNumber, getCallableNumber } from '@/lib/phoneFormatter';

export default function InboxTab({ shopId, showStatus }) {
  const [activeSubTab, setActiveSubTab] = useState('active'); 
  
  const [appointments, setAppointments] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  // State for Read More logic
  const [expandedMsgs, setExpandedMsgs] = useState({});
  
  // Custom Confirmation Modal State
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, action: null, message: '' });

  // Fetch Leads (Appointments) and Subscribers dynamically based on shopId
  useEffect(() => {
    if (!shopId) return;

    // Use 'leads' collection inside the specific shop
    const apptsRef = collection(db, 'shops', shopId, 'leads');
    const qAppts = query(apptsRef, orderBy('createdAt', 'desc'));
    
    const unsubAppts = onSnapshot(qAppts, (snapshot) => {
      const apptsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAppointments(apptsData);
    }, (error) => {
      console.error("Leads Fetch Error:", error);
    });

    // Use 'subscribers' collection inside the specific shop
    const subsRef = collection(db, 'shops', shopId, 'subscribers');
    const qSubs = query(subsRef, orderBy('subscribedAt', 'desc'));
    
    const unsubSubs = onSnapshot(qSubs, (snapshot) => {
      const subsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSubscribers(subsData);
      setLoading(false);
    }, (error) => {
      console.error("Subscribers Fetch Error:", error);
      setLoading(false);
    });

    return () => {
      unsubAppts();
      unsubSubs();
    };
  }, [shopId]);

  const activeLeads = appointments.filter(a => a.status !== 'archived');
  const archivedLeads = appointments.filter(a => a.status === 'archived');

  const updateLeadStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'pending' ? 'contacted' : 'pending';
    try {
      await updateDoc(doc(db, 'shops', shopId, 'leads', id), {
        status: newStatus
      });
      showStatus('success', `Status updated to ${newStatus}`);
    } catch (error) {
      showStatus('error', 'Failed to update status');
    }
  };

  const archiveLead = async (id) => {
    try {
      await updateDoc(doc(db, 'shops', shopId, 'leads', id), {
        status: 'archived'
      });
      showStatus('success', 'Lead archived successfully');
    } catch (error) {
      showStatus('error', 'Failed to archive lead');
    }
  };

  // Custom Confirm Delete for Lead
  const triggerDeleteLead = (id) => {
    setConfirmDialog({
      isOpen: true,
      message: "Are you sure you want to permanently delete this lead?",
      action: async () => {
        try {
          await deleteDoc(doc(db, 'shops', shopId, 'leads', id));
          showStatus('success', 'Lead permanently deleted');
        } catch (error) {
          showStatus('error', 'Failed to delete lead');
        }
        setConfirmDialog({ isOpen: false, action: null, message: '' });
      }
    });
  };

  // Custom Confirm Delete for Subscriber
  const triggerDeleteSubscriber = (id) => {
    setConfirmDialog({
      isOpen: true,
      message: "Remove this subscriber?",
      action: async () => {
        try {
          await deleteDoc(doc(db, 'shops', shopId, 'subscribers', id));
          showStatus('success', 'Subscriber removed');
        } catch (error) {
          showStatus('error', 'Failed to remove subscriber');
        }
        setConfirmDialog({ isOpen: false, action: null, message: '' });
      }
    });
  };

  const toggleMsg = (id) => {
    setExpandedMsgs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyAllSubscribers = () => {
    const emails = subscribers.map(s => s.email).join(', ');
    navigator.clipboard.writeText(emails);
    showStatus('success', 'All emails copied to clipboard!');
  };

  const getMailtoLink = (lead) => {
    const subject = encodeURIComponent("Regarding Your Booking at Master Barbers");
    const body = encodeURIComponent(
      `Hello ${lead.fullName},\n\nThank you for reaching out to us regarding your ${lead.service ? lead.service.replace('_', ' ') : 'appointment'}.\n\nHow can we assist you further today?\n\nBest Regards,\nThe Management Team`
    );
    return `mailto:${lead.email}?subject=${subject}&body=${body}`;
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Just now";
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' 
    }).format(date);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <Loader2 size={30} className="animate-spin text-[#9C8465] mb-2" />
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Inbox...</span>
    </div>
  );

  return (
    <div className="max-w-6xl animate-in fade-in duration-500 pb-10">
      
      {/* Custom CSS for internal scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #9C8465; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #1A1917; }
      `}} />

      {/* Sub-Tabs Header */}
      <div className="flex flex-wrap gap-2 md:gap-4 mb-10 bg-white p-2 rounded-lg shadow-sm border border-[#1A1917]/5 w-fit">
        <button 
          onClick={() => setActiveSubTab('active')}
          className={`flex items-center gap-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-md transition-all duration-300 ${activeSubTab === 'active' ? 'bg-[#1A1917] text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 hover:text-[#1A1917]'}`}
        >
          <Inbox size={14} /> Active Leads 
          <span className={`ml-1 px-2 py-0.5 rounded-full text-[9px] ${activeSubTab === 'active' ? 'bg-[#9C8465] text-white' : 'bg-gray-200 text-gray-500'}`}>
            {activeLeads.length}
          </span>
        </button>
        <button 
          onClick={() => setActiveSubTab('archived')}
          className={`flex items-center gap-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-md transition-all duration-300 ${activeSubTab === 'archived' ? 'bg-[#1A1917] text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 hover:text-[#1A1917]'}`}
        >
          <Archive size={14} /> Archived
        </button>
        <button 
          onClick={() => setActiveSubTab('subscribers')}
          className={`flex items-center gap-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest rounded-md transition-all duration-300 ${activeSubTab === 'subscribers' ? 'bg-[#1A1917] text-white shadow-md' : 'text-gray-400 hover:bg-gray-50 hover:text-[#1A1917]'}`}
        >
          <Users size={14} /> Subscribers
          <span className={`ml-1 px-2 py-0.5 rounded-full text-[9px] ${activeSubTab === 'subscribers' ? 'bg-[#9C8465] text-white' : 'bg-gray-200 text-gray-500'}`}>
            {subscribers.length}
          </span>
        </button>
      </div>

      {/* ================================================== */}
      {/* 1. ACTIVE LEADS VIEW */}
      {/* ================================================== */}
      {activeSubTab === 'active' && (
        <div className="space-y-6">
          {activeLeads.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 p-12 text-center rounded-lg flex flex-col items-center justify-center text-gray-400">
               <Inbox size={48} className="mb-4 opacity-20" />
               <p className="text-xs font-black uppercase tracking-widest">Inbox is Empty</p>
               <p className="text-[10px] font-bold mt-2">No new booking requests at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeLeads.map(lead => (
                <div key={lead.id} className="bg-white border-[6px] border-[#1A1917] p-6 shadow-xl relative group animate-in slide-in-from-bottom-4 duration-300 flex flex-col h-full">
                  
                  {/* Status Badge */}
                  <div className="absolute -top-4 right-6 flex gap-2">
                     <button 
                       onClick={() => updateLeadStatus(lead.id, lead.status)}
                       className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest border-2 shadow-sm transition-all active:scale-95 flex items-center gap-1 ${lead.status === 'contacted' ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200' : 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200'}`}
                       title="Click to toggle status"
                     >
                       {lead.status === 'contacted' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                       {lead.status || 'pending'}
                     </button>
                  </div>

                  {/* Header */}
                  <div className="mb-6 mt-2">
                    <h3 className="text-xl font-black uppercase tracking-tighter text-[#1A1917] flex items-center gap-2">
                      {lead.fullName}
                    </h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                       <Clock size={10} /> {formatDate(lead.createdAt)}
                    </p>
                  </div>

                  {/* Info Grid */}
                  <div className="space-y-4 mb-6">
                    <div className="flex flex-wrap gap-4">
                      {lead.email && (
                        <div className="bg-gray-50 px-4 py-3 rounded border border-gray-100 flex-1 min-w-[200px]">
                           <span className="text-[8px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Email Address</span>
                           <span className="text-sm font-bold text-[#1A1917]">{lead.email}</span>
                        </div>
                      )}
                      {lead.phoneNumber && (
                        <div className="bg-gray-50 px-4 py-3 rounded border border-gray-100 flex-1 min-w-[150px]">
                           <span className="text-[8px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Phone Number</span>
                           {/* Phone formatting applied here */}
                           <span className="text-sm font-bold text-[#1A1917]">{formatPhoneNumber(lead.phoneNumber, lead.phoneCode)}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="bg-gray-50 px-4 py-3 rounded border border-gray-100">
                       <span className="text-[8px] font-black uppercase tracking-widest text-[#9C8465] block mb-1">Service Requested</span>
                       <span className="text-xs font-black uppercase tracking-wider text-[#1A1917]">{lead.service ? lead.service.replace('_', ' ') : 'N/A'}</span>
                    </div>

                    {lead.message && (
                      <div className="bg-[#1A1917]/5 px-4 py-3 rounded border-l-2 border-[#1A1917]">
                         <span className="text-[8px] font-black uppercase tracking-widest text-gray-500 block mb-1">Message / Note</span>
                         
                         {/* Smart Read More / Scrollable Area */}
                         <div className={`text-xs font-medium italic text-[#1A1917]/80 leading-relaxed transition-all duration-300 ${expandedMsgs[lead.id] ? 'max-h-[120px] overflow-y-auto pr-2 custom-scrollbar' : ''}`}>
                            {lead.message.length > 250 && !expandedMsgs[lead.id] 
                              ? lead.message.slice(0, 250) + "..." 
                              : lead.message}
                         </div>
                         
                         {lead.message.length > 250 && (
                           <button 
                             onClick={() => toggleMsg(lead.id)} 
                             className="text-[#9C8465] font-black uppercase text-[9px] tracking-widest hover:text-[#1A1917] transition-colors block mt-3 outline-none text-left w-full"
                           >
                             {expandedMsgs[lead.id] ? 'Read Less' : 'Read More'}
                           </button>
                         )}
                      </div>
                    )}
                  </div>

                  {/* Actions - Added mt-auto to push to bottom */}
                  <div className="flex flex-wrap gap-3 pt-6 border-t border-dashed border-gray-200 mt-auto">
                     {lead.phoneNumber && (
                       <a href={`tel:${getCallableNumber(lead.phoneNumber, lead.phoneCode)}`} className="flex-1 bg-[#1A1917] text-white py-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-[#9C8465] transition-colors active:scale-95 rounded-sm">
                         <Phone size={14} /> Call
                       </a>
                     )}
                     {lead.email && (
                       <a href={getMailtoLink(lead)} className="flex-1 bg-[#1A1917] text-white py-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-[#9C8465] transition-colors active:scale-95 rounded-sm">
                         <Mail size={14} /> Email
                       </a>
                     )}
                     <button onClick={() => archiveLead(lead.id)} className="w-12 flex items-center justify-center bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-[#1A1917] transition-colors rounded-sm active:scale-95" title="Move to Archive">
                       <Archive size={16} />
                     </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================== */}
      {/* 2. ARCHIVED LEADS VIEW */}
      {/* ================================================== */}
      {activeSubTab === 'archived' && (
        <div className="space-y-4">
          <div className="bg-white p-6 border-l-4 border-gray-400 shadow-sm mb-6 flex items-start gap-4">
             <AlertCircle className="text-gray-400 shrink-0 mt-0.5" size={20} />
             <div>
               <h4 className="text-xs font-black uppercase tracking-widest text-[#1A1917] mb-1">Archived Storage</h4>
               <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed">
                 Leads moved here are kept for record-keeping. They occupy minimal UI space.
               </p>
             </div>
          </div>

          {archivedLeads.length === 0 ? (
             <p className="text-xs font-bold text-gray-400 italic py-10 text-center">No archived leads.</p>
          ) : (
            <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
               {archivedLeads.map(lead => (
                 <div key={lead.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors gap-4">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center shrink-0 font-black text-sm uppercase">
                         {lead.fullName.charAt(0)}
                       </div>
                       <div>
                         <h4 className="text-sm font-black text-[#1A1917] uppercase tracking-tight">{lead.fullName}</h4>
                         <div className="flex gap-3 mt-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            <span>{lead.service ? lead.service.replace('_', ' ') : 'N/A'}</span>
                            <span>•</span>
                            <span>{formatDate(lead.createdAt)}</span>
                         </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <button onClick={() => updateLeadStatus(lead.id, 'contacted')} className="px-4 py-2 bg-gray-100 hover:bg-[#1A1917] hover:text-white text-gray-600 text-[9px] font-black uppercase tracking-widest transition-colors rounded-sm active:scale-95">
                         Restore to Inbox
                       </button>
                       <button onClick={() => triggerDeleteLead(lead.id)} className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-colors rounded-sm active:scale-95" title="Permanently Delete">
                         <Trash2 size={14} />
                       </button>
                    </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      )}

      {/* ================================================== */}
      {/* 3. SUBSCRIBERS VIEW */}
      {/* ================================================== */}
      {activeSubTab === 'subscribers' && (
        <div className="space-y-6">
          
          <div className="bg-white border-[6px] border-[#1A1917] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative pt-10">
             <div className="absolute -top-4 left-6 bg-[#9C8465] text-[#1A1917] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] border-2 border-[#1A1917] shadow-[4px_4px_0px_rgba(26,25,23,1)]">
               Marketing List
             </div>
             <div>
               <h3 className="text-2xl font-black uppercase tracking-tighter text-[#1A1917] mb-2">Newsletter Subscribers</h3>
               <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed">
                 {subscribers.length} Active subscribers ready for your next marketing campaign.
               </p>
             </div>
             <button onClick={copyAllSubscribers} disabled={subscribers.length === 0} className="w-full md:w-auto bg-[#1A1917] text-white px-6 py-4 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest hover:bg-[#9C8465] transition-colors active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed rounded-sm">
               <Copy size={16} /> Copy All Emails
             </button>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
             {subscribers.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center text-gray-400">
                  <UserPlus size={40} className="mb-4 opacity-20" />
                  <p className="text-xs font-black uppercase tracking-widest">No Subscribers Yet</p>
                </div>
             ) : (
                <div className="divide-y divide-gray-100">
                  {subscribers.map((sub, index) => (
                    <div key={sub.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:px-6 hover:bg-gray-50 transition-colors gap-4 group animate-in fade-in">
                       <div className="flex items-center gap-4">
                          <span className="text-[#9C8465] font-black text-xs w-6">{index + 1}.</span>
                          <div className="w-8 h-8 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center shrink-0">
                            <Mail size={12} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-[#1A1917] lowercase tracking-wide">{sub.email}</h4>
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1 block">
                              Joined: {formatDate(sub.subscribedAt)}
                            </span>
                          </div>
                       </div>
                       
                       <div className="flex gap-2">
                         <a href={`mailto:${sub.email}`} className="w-8 h-8 flex items-center justify-center bg-gray-100 text-gray-500 hover:bg-[#1A1917] hover:text-white transition-colors rounded-sm active:scale-95" title="Direct Mail">
                           <Send size={12} />
                         </a>
                         <button onClick={() => triggerDeleteSubscriber(sub.id)} className="w-8 h-8 flex items-center justify-center bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-colors rounded-sm active:scale-95" title="Remove Subscriber">
                           <Trash2 size={14} />
                         </button>
                       </div>
                    </div>
                  ))}
                </div>
             )}
          </div>

        </div>
      )}

      {/* ================================================== */}
      {/* CUSTOM CONFIRMATION MODAL */}
      {/* ================================================== */}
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
                  onClick={() => setConfirmDialog({ isOpen: false, action: null, message: '' })}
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