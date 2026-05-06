import Link from 'next/link';
import { AlertCircle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#E2E4E5] p-6 text-center">
      <div className="bg-white p-12 border-[10px] border-[#1A1917] shadow-2xl max-w-md w-full">
        <AlertCircle size={64} className="mx-auto mb-6 text-[#9C8465]" />
        <h2 className="text-4xl font-black uppercase tracking-tighter text-[#1A1917] mb-4">
          Shop Not Found
        </h2>
        <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-8 leading-relaxed">
          The studio you are looking for does not exist or has been moved. 
          Please check the URL or contact the administrator.
        </p>
        <Link 
          href="/" 
          className="inline-flex items-center gap-3 bg-[#1A1917] text-white px-8 py-4 font-black uppercase tracking-widest text-xs hover:bg-[#9C8465] transition-all active:scale-95 shadow-xl"
        >
          <Home size={18} /> Back to Homepage
        </Link>
      </div>
    </div>
  );
}