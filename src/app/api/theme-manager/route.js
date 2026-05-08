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
        sections: defaultThemeBlueprint,
        logoSettings,
        heroData,
        actions: {},
        isDefault: true
      });
    }

    return NextResponse.json({
      success: true,
      sections: themeDoc.data().sections || [],
      actions: themeDoc.data().actions || {},
      logoSettings,
      heroData,
      isDefault: false
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: শপের থিম ডেটা, লোগো এবং হিরো সেটিং আপডেট/সেভ করা
export async function POST(request) {
  try {
    const { shopId, sections, logoSettings, heroData, actions } = await request.json();

    if (!shopId || !sections) {
      return NextResponse.json({ error: 'Shop ID and sections data are required' }, { status: 400 });
    }

    // Batch Operation শুরু করা
    const batch = adminDb.batch();

    // ১. থিম সেকশন সেভ করা
    const themeRef = adminDb.collection('shops').doc(shopId).collection('theme').doc('frontend');
    batch.set(themeRef, {
      sections: sections,
      actions: actions || {},
      updatedAt: new Date().toISOString()
    }, { merge: true });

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