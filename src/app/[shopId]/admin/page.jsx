"use client";
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Scissors, Lock, Mail, ArrowRight, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, signInWithCustomToken, setPersistence, browserSessionPersistence } from 'firebase/auth'; 
import { doc, getDoc } from 'firebase/firestore'; 

import { auth, db } from '@/lib/firebase';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); 
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  const router = useRouter();
  const params = useParams();
  const currentShopId = params?.shopId;

  // MAGIC LOGIN TOKEN HANDLER
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const magicToken = urlParams.get('magicToken');

    if (magicToken) {
      setCheckingAuth(true); 
      setPersistence(auth, browserSessionPersistence)
        .then(() => signOut(auth))
        .then(() => signInWithCustomToken(auth, magicToken))
        .then(() => console.log("Magic token accepted. Tab isolated."))
        .catch((err) => {
           console.error("Magic Token Error:", err);
           setError("Magic link expired or invalid.");
           setCheckingAuth(false);
        });
    }
  }, []);

  useEffect(() => {
    // Set persistence to SESSION (Tab isolated) before checking auth state
    setPersistence(auth, browserSessionPersistence).then(() => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          if (user.isAnonymous) {
            await signOut(auth);
            setCheckingAuth(false);
          } else {
            try {
               const userDocRef = doc(db, 'users', user.uid);
               const userDoc = await getDoc(userDocRef);

               if (!userDoc.exists()) {
                  await signOut(auth);
                  setError("Invalid email or password for this shop.");
                  setCheckingAuth(false);
                  return;
               }

               const userData = userDoc.data();
               
               if (userData.shopId !== currentShopId) {
                  await signOut(auth); // Safe to sign out here due to tab isolation
                  setCheckingAuth(false);
                  return;
               }

               router.push(`/${currentShopId}/admin/dashboard`);

            } catch (err) {
               console.error("Auth check error:", err);
               setCheckingAuth(false);
            }
          }
        } else {
          setCheckingAuth(false);
        }
      });
      return () => unsubscribe();
    });
  }, [router, currentShopId]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Force session persistence so tabs are completely isolated during manual login
      await setPersistence(auth, browserSessionPersistence);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
         await signOut(auth);
         setError("Invalid email or password for this shop.");
         setLoading(false);
         return; 
      }

      const userData = userDoc.data();

      // Check if trying to access the wrong shop's admin panel
      if (userData.shopId !== currentShopId) {
         await signOut(auth); // Sign out safely because it's only in this tab's session
         setError("Invalid email or password for this shop.");
         setLoading(false);
         return;
      }

      router.push(`/${currentShopId}/admin/dashboard`);
    } catch (err) {
      console.error(err);
      setError('Invalid email or password. Please try again.');
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
         <Loader2 className="animate-spin text-[#9C8465]" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E2E4E5] flex flex-col justify-center items-center p-6 relative overflow-hidden">
      
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#1A1917] z-0 border-b-[16px] border-[#9C8465]"></div>

      <div className="w-full max-w-md bg-white border-[8px] sm:border-[12px] border-[#1A1917] shadow-2xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500 rounded-sm">
        
        <div className="bg-[#1A1917] p-8 text-center flex flex-col items-center border-b-[4px] border-[#9C8465]">
           <div className="p-3 bg-[#9C8465] text-[#1A1917] rounded-sm mb-4">
              <Scissors size={28} className="transform -rotate-45" />
           </div>
           <h1 className="text-2xl font-black uppercase tracking-widest text-white mb-1">Admin Portal</h1>
           <p className="text-[10px] font-bold text-[#9C8465] uppercase tracking-[0.3em]">
             {currentShopId ? `Shop: ${currentShopId}` : 'Restricted Access'}
           </p>
        </div>

        <div className="p-8 sm:p-10">
          <form onSubmit={handleLogin} className="space-y-6">
            
            {error && (
               <div className="bg-red-50 text-red-500 p-4 flex items-center gap-3 text-xs font-bold uppercase tracking-widest border border-red-100 rounded-sm leading-snug">
                 <AlertCircle size={16} className="shrink-0" />
                 {error}
               </div>
            )}

            <div className="space-y-2 group">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail size={16} className="text-gray-400 group-focus-within:text-[#1A1917] transition-colors" />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@barbershop.com"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 outline-none focus:bg-white focus:border-[#1A1917] transition-all text-sm font-bold placeholder:text-gray-300 text-[#1A1917]"
                />
              </div>
            </div>

            <div className="space-y-2 group">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#9C8465]">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={16} className="text-gray-400 group-focus-within:text-[#1A1917] transition-colors" />
                </div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-gray-50 border-2 border-gray-100 outline-none focus:bg-white focus:border-[#1A1917] transition-all text-sm font-bold placeholder:text-gray-300 text-[#1A1917]"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#1A1917] transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#1A1917] text-white mt-4 py-5 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-[#9C8465] active:scale-95 transition-all disabled:opacity-70 disabled:active:scale-100"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : (
                <>Secure Login <ArrowRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </div>
      
    </div>
  );
}