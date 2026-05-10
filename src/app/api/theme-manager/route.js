import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

// একটি ডিফল্ট থিম ব্লুপ্রিন্ট (যখন কোনো শপের নিজস্ব থিম থাকবে না)
const defaultThemeBlueprint = [
  { id: "sec_navbar", name: "Navbar", isActive: true, order: 1, code: "<!-- WIDGET: Navbar -->" },
  { id: "sec_hero", name: "Hero Banner", isActive: true, order: 2, code: "<!-- WIDGET: Hero -->" },
  { id: "sec_about", name: "About Us", isActive: true, order: 3, code: "<!-- WIDGET: About -->" },
  { id: "sec_services", name: "Services", isActive: true, order: 4, code: "<!-- WIDGET: Service -->" },
  { id: "sec_team", name: "Our Team", isActive: true, order: 5, code: "<!-- WIDGET: Team -->" },
  { id: "sec_gallery", name: "Gallery", isActive: true, order: 6, code: "<!-- WIDGET: Gallery -->" },
  { id: "sec_pricing", name: "Pricing", isActive: true, order: 7, code: "<!-- WIDGET: Pricing -->" },
  { id: "sec_review", name: "Reviews", isActive: true, order: 8, code: "<!-- WIDGET: Review -->" },
  { id: "sec_contact", name: "Contact", isActive: true, order: 9, code: "<!-- WIDGET: Contact -->" },
  { id: "sec_footer", name: "Footer", isActive: true, order: 10, code: "<!-- WIDGET: Footer -->" }
];

// GET: শপের থিম, লোগো এবং হিরো ডেটা ফেচ করা
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  if (!shopId) return NextResponse.json({ error: 'Shop ID is required' }, { status: 400 });

  try {
    const shopRef = adminDb.collection('shops').doc(shopId);
    const themeRef = shopRef.collection('theme').doc('frontend');

    // লোগো/হিরো সেটিং এবং থিম সেকশন একইসাথে ফেচ করা
    const [shopDoc, themeDoc] = await Promise.all([
      shopRef.get(),
      themeRef.get()
    ]);

    // শপ ডকুমেন্ট থেকে লোগো এবং হিরো সেটিং বের করা
    const logoSettings = shopDoc.exists && shopDoc.data().theme 
      ? shopDoc.data().theme 
      : { logoComponent: 'Logo', logoImage: '' };
      
    const heroData = shopDoc.exists && shopDoc.data().hero
      ? shopDoc.data().hero
      : { 
          title: "Mastering The Art Of Grooming", 
          subtitle: "Experience world-class haircuts, classic hot towel shaves, and premium styling in an atmosphere designed for the modern man.", 
          buttonText: "Make Appointment" 
        };

    if (!themeDoc.exists) {
      return NextResponse.json({
        success: true,
        // নতুন স্ট্রাকচার: ফ্ল্যাট sections-এর বদলে pages অবজেক্ট
        pages: {
          home: { name: "Home", sections: defaultThemeBlueprint }
        },
        logoSettings,
        heroData,
        actions: {},
        isDefault: true
      });
    }

    const data = themeDoc.data();
    
    // Backward compatibility: যদি পুরনো শপের ডাটাবেসে শুধু sections থাকে
    let pagesData = data.pages;
    if (!pagesData && data.sections) {
      pagesData = { 
        home: { name: "Home", sections: data.sections } 
      };
    }

    // ========================================================
    // ACTIONS BACKWARD COMPATIBILITY (Page Scoped)
    // ========================================================
    let actionsData = data.actions || {};
    // যদি সরাসরি সেকশন আইডি দিয়ে শুরু হয় (ওল্ড স্ট্রাকচার), তবে 'home' দিয়ে র‍্যাপ করুন
    const isOldActions = Object.keys(actionsData).some(key => key.startsWith('sec_'));
    if (isOldActions) {
      actionsData = {
        home: actionsData
      };
    }

    // ========================================================
    // HERO DATA BACKWARD COMPATIBILITY (Page Scoped)
    // ========================================================
    // থিম ডকুমেন্ট থেকে পেজ-স্কোপড heroData নেওয়া
    let themeHeroData = data.heroData || {};
    // যদি থিম ডকে কোনো heroData না থাকে, তবে গ্লোবাল শপ ডকুমেন্টের hero ডেটাকে 'home' এর ডিফল্ট হিসেবে ধরুন
    if (Object.keys(themeHeroData).length === 0) {
      themeHeroData = {
        home: heroData
      };
    }

    return NextResponse.json({
      success: true,
      pages: pagesData || { home: { name: "Home", sections: [] } },
      actions: actionsData,
      logoSettings,
      heroData: themeHeroData,
      isDefault: false
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: শপের থিম ডেটা, লোগো এবং হিরো সেটিং আপডেট/সেভ করা
export async function POST(request) {
  try {
    // request.json() থেকে sections এর বদলে pages রিসিভ করছি
    const { shopId, pages, logoSettings, heroData, actions } = await request.json();

    if (!shopId || !pages) {
      return NextResponse.json({ error: 'Shop ID and pages data are required' }, { status: 400 });
    }

    const batch = adminDb.batch();

    // ১. থিম সেকশন সেভ করা (এখানে এখন pages সেভ হবে)
    const themeRef = adminDb.collection('shops').doc(shopId).collection('theme').doc('frontend');
    batch.set(themeRef, {
      pages: pages,
      actions: actions || {},
      heroData: heroData || {},
      updatedAt: new Date().toISOString()
    }, { mergeFields: ['pages', 'actions', 'heroData', 'updatedAt'] });

    // ২. মেইন শপ ডকুমেন্টে লোগো এবং হিরো ডেটা পুশ করা (মার্জ পদ্ধতিতে)
    const shopUpdates = {};
    
    if (logoSettings) {
      shopUpdates.theme = {
        logoComponent: logoSettings.logoComponent || 'Logo',
        logoImage: logoSettings.logoImage || ''
      };
    }
    
    if (heroData) {
      shopUpdates.hero = {
        title: heroData.title || '',
        subtitle: heroData.subtitle || '',
        buttonText: heroData.buttonText || ''
      };
    }

    // যদি শপ আপডেটের কোনো ডেটা থাকে, তবে সেটি সেভ করো
    if (Object.keys(shopUpdates).length > 0) {
      const shopRef = adminDb.collection('shops').doc(shopId);
      batch.set(shopRef, shopUpdates, { merge: true });
    }

    // সবকিছু একসাথে ডাটাবেসে পুশ করা
    await batch.commit();

    return NextResponse.json({ success: true, message: 'Theme components and settings saved successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}