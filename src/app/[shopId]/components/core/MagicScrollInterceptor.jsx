// src/app/[shopId]/components/core/MagicScrollInterceptor.jsx
"use client";

import { useEffect } from 'react';
import { magicScrollTo } from '@/lib/magicScroll';

export default function MagicScrollInterceptor() {
  useEffect(() => {
    const handleGlobalClick = (e) => {
      // ক্লিক করা এলিমেন্ট বা তার প্যারেন্ট যদি <a> হয়
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');

      // যদি লিংকটি শুধুমাত্র '#' হয় অথবা '#' দিয়ে শুরু হয়
      if (href && (href === '#' || href.startsWith('#'))) {
        e.preventDefault(); // ব্রাউজারের ডিফল্ট লাফানো বন্ধ করবে
        
        // যদি শুধু '#' হয় তবে আমরা টার্গেট হিসেবে 'top' পাঠাবো
        const targetId = (href === '#' || href === '#top') ? 'top' : href.substring(1);
        
        magicScrollTo(targetId);
      }
    };

    document.addEventListener('click', handleGlobalClick, { capture: true });
    return () => document.removeEventListener('click', handleGlobalClick, { capture: true });
  }, []);

  return null;
}