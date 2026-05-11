import { adminDb } from '@/lib/firebase-admin';
import { WidgetMap } from '@/lib/componentRegistry';
import MagicScrollInterceptor from '@/app/[shopId]/components/core/MagicScrollInterceptor';
import { unstable_cache } from 'next/cache';

// ============================================================================
// ১.৫. FIRESTORE DATA SERIALIZER (The Fix for Next.js Error)
// ============================================================================
// এই ফাংশনটি ফায়ারবেসের স্পেশাল টাইমস্ট্যাম্পকে সাধারণ স্ট্রিংয়ে কনভার্ট করে দেয়
const serializeFirestoreData = (data) => {
  if (!data) return data;
  return JSON.parse(JSON.stringify(data, (key, value) => {
    if (value && typeof value === 'object' && '_seconds' in value && '_nanoseconds' in value) {
      return new Date(value._seconds * 1000).toISOString();
    }
    return value;
  }));
};

const getCachedShopBase = async (shopId) => {
  return unstable_cache(
    async () => {
      const shopDoc = await adminDb.collection('shops').doc(shopId).get();
      if (!shopDoc.exists) return null;
      return serializeFirestoreData({ id: shopDoc.id, ...shopDoc.data() });
    },
    [`shop-base-${shopId}`],
    { tags: [`shop-settings-${shopId}`], revalidate: 86400 }
  )();
};

const getCachedSubCollections = async (shopId) => {
  return unstable_cache(
    async () => {
      const fetchSub = async (colName) => {
        const snap = await adminDb.collection('shops').doc(shopId).collection(colName).orderBy('serialIndex').get();
        return snap.docs.map(doc => serializeFirestoreData({ id: doc.id, ...doc.data() }));
      };
      const [services, gallery, team, pricing, reviews] = await Promise.all([
        fetchSub('services'), fetchSub('gallery'), fetchSub('team'), fetchSub('pricing'), fetchSub('reviews')
      ]);
      return { services, gallery, team, pricing, reviews };
    },
    [`shop-content-${shopId}`],
    { tags: [`shop-content-${shopId}`], revalidate: 86400 }
  )();
};

const getCachedTheme = async (shopId) => {
  return unstable_cache(
    async () => {
      const themeDoc = await adminDb.collection('shops').doc(shopId).collection('theme').doc('frontend').get();
      if (!themeDoc.exists) return null;
      return serializeFirestoreData(themeDoc.data());
    },
    [`shop-theme-${shopId}`],
    { tags: [`shop-theme-${shopId}`], revalidate: 86400 }
  )();
};

// ============================================================================
// ২. THE MAGIC ENGINE (For Raw HTML + Tailwind Max Potential)
// ============================================================================
const processThemeCode = (codeString, shopData) => {
  if (!codeString) return { __html: '' };

  let finalCode = codeString;
  finalCode = finalCode.replace(/className=/g, 'class=');

  const loopRegex = /<!-- LOOP_START:([a-zA-Z0-9_]+) -->([\s\S]*?)<!-- LOOP_END:\1 -->/g;
  
  finalCode = finalCode.replace(loopRegex, (match, arrayName, loopContent) => {
    const dataArray = shopData[arrayName];
    if (!Array.isArray(dataArray) || dataArray.length === 0) return '';

    let generatedHTML = '';
    dataArray.forEach((item) => {
      let itemHTML = loopContent;
      const variableRegex = /\{\{item\.([a-zA-Z0-9_]+)\}\}/g;
      itemHTML = itemHTML.replace(variableRegex, (vMatch, key) => {
        return item[key] !== undefined ? item[key] : '';
      });
      generatedHTML += itemHTML;
    });

    return generatedHTML;
  });

  const singleVarRegex = /\{\{shopData\.([a-zA-Z0-9_.]+)\}\}/g;
  finalCode = finalCode.replace(singleVarRegex, (match, path) => {
    const keys = path.split('.');
    let value = shopData;
    for (const key of keys) {
      if (value && value[key] !== undefined) {
        value = value[key];
      } else {
        return '';
      }
    }
    return value;
  });

  return { __html: finalCode };
};

export default async function ShopFrontend({ params }) {
  const { shopId, slug } = await params;
  const currentPageKey = (slug && slug.length > 0) ? slug[0] : 'home';
  
  if (!shopId || typeof shopId !== 'string') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
         <h1 className="text-2xl font-black text-gray-800 uppercase tracking-widest">Invalid URL</h1>
      </div>
    );
  }

  const shopDoc = await adminDb.collection('shops').doc(shopId).get();
  if (!shopDoc.exists) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
         <h1 className="text-3xl font-black text-gray-800 uppercase tracking-widest">404 | Shop Not Found</h1>
      </div>
    );
  }

  // ১. শপের বেস ডেটা ফেচ
  const shopBaseData = await getCachedShopBase(shopId);
  if (!shopBaseData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
         <h1 className="text-3xl font-black text-gray-800 uppercase tracking-widest">404 | Shop Not Found</h1>
      </div>
    );
  }

  // ২. সাব-কালেকশন ডেটা ফেচ
  const subCollections = await getCachedSubCollections(shopId);
  
  const shopData = {
    ...shopBaseData,
    ...subCollections
  };

  // ৩. থিম ডেটা ফেচ
  const themeData = await getCachedTheme(shopId);
  let pageSections = [];

  if (themeData && (themeData.sections || themeData.pages)) {
    const pages = themeData.pages || { home: { name: "Home", sections: themeData.sections || [] } };
    const currentPageData = pages[currentPageKey];

    // যদি ভিজিট করা পেজটি ডাটাবেসে না থাকে
    if (!currentPageData) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
           <h1 className="text-3xl font-black text-gray-800 uppercase tracking-widest">404 | Page Not Found</h1>
        </div>
      );
    }
    
    pageSections = currentPageData.sections;
  } else {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#E2E4E5]">
        <div className="text-center p-10 bg-white shadow-xl border-t-4 border-[#1A1917]">
          <h1 className="text-2xl font-black uppercase tracking-widest text-[#1A1917] mb-2">Theme Not Configured</h1>
          <p className="text-gray-500 font-bold text-sm tracking-widest uppercase">No design found for this shop.</p>
        </div>
      </div>
    );
  }

  const activeSections = pageSections
    .filter(section => section.isActive)
    .sort((a, b) => a.order - b.order);

  // ============================================================================
  // ৩. THE HYBRID RENDERER
  // ============================================================================
  const renderSection = (section) => {
    const widgetMatch = section.code.match(/<!--\s*WIDGET:\s*([a-zA-Z0-9_]+)\s*-->/);

    if (widgetMatch && widgetMatch[1]) {
      const WidgetName = widgetMatch[1];
      const WidgetComponent = WidgetMap[WidgetName];

      if (WidgetComponent) {
        return (
          <div key={section.id} id={section.id}>
            <WidgetComponent shopId={shopId} shopData={shopData} pageSlug={currentPageKey} />
          </div>
        );
      } else {
        return (
          <div key={section.id} className="p-4 bg-red-50 text-red-500 text-center text-xs font-mono uppercase tracking-widest border border-red-200">
            Error: Widget "{WidgetName}" not found in Registry!
          </div>
        );
      }
    }

    return (
      <div 
        key={section.id} 
        id={section.id}
        dangerouslySetInnerHTML={processThemeCode(section.code, shopData)} 
      />
    );
  };

  return (
    <div className="w-full min-h-screen bg-white">
      {/* গ্লোবাল স্ক্রল হ্যান্ডলার (অদৃশ্য থাকবে) */}
      <MagicScrollInterceptor />
      
      {activeSections.map((section) => renderSection(section))}
    </div>
  );
}