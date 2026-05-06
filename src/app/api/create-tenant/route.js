import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

// ============================================================================
// THE MASTER BLUEPRINT: এই ডিফল্ট থিমটি প্রতিটি নতুন শপে কপি হবে
// এতে আমাদের ১০টি কোর উইজেট কল করা আছে।
// ============================================================================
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

export async function POST(request) {
  try {
    // ফায়ারবেস অ্যাডমিন ইনিশিয়ালাইজেশন
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
    }

    const db = admin.firestore();
    const body = await request.json();
    const { shopName, ownerName, ownerEmail, password } = body;

    if (!shopName || !ownerName || !ownerEmail || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // ১. শপের জন্য একটি ইউনিক ID (Slug) তৈরি করা
    const shopId = shopName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    // চেক করা শপ আইডি আগে থেকেই আছে কি না
    const shopRef = db.collection('shops').doc(shopId);
    const shopDoc = await shopRef.get();
    if (shopDoc.exists) {
      return NextResponse.json({ error: 'A shop with a similar name already exists. Please choose a different name.' }, { status: 409 });
    }

    // ২. Firebase Auth-এ ক্লায়েন্টের জন্য নতুন ইউজার তৈরি করা
    const userRecord = await admin.auth().createUser({
      email: ownerEmail,
      password: password,
      displayName: ownerName,
    });

    // ৩. শপের প্রাথমিক ডেটাবেস স্ট্রাকচার তৈরি করা (Batch Operation)
    const batch = db.batch();

    batch.set(shopRef, {
      shopInfo: {
        name: shopName,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        isActive: true,
      },
      contact: {
        email: ownerEmail,
      },
      theme: {
        logoComponent: "Logo" // গ্লোবাল লোগো সেটিং
      }
    });

    // ৪. গ্লোবাল Users কালেকশনে ক্লায়েন্টকে Super Admin হিসেবে অ্যাড করা
    const userRoleRef = db.collection('users').doc(userRecord.uid);
    batch.set(userRoleRef, {
      email: ownerEmail,
      name: ownerName,
      roleType: 'super_admin',
      shopId: shopId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // ৫. **The Magic:** শপ ক্রিয়েট হওয়ার সাথে সাথেই ডিফল্ট থিম উইজেটগুলো ক্লোন করে দেওয়া
    const themeRef = shopRef.collection('theme').doc('frontend');
    batch.set(themeRef, {
      sections: defaultThemeBlueprint,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // সব ডেটা একসাথে সেভ করা (Atomicity নিশ্চিত করা)
    await batch.commit();

    return NextResponse.json({ success: true, shopId: shopId, uid: userRecord.uid }, { status: 201 });
    
  } catch (error) {
    console.error('API Error (Create Tenant):', error); 
    if (error.code === 'auth/email-already-exists') {
        return NextResponse.json({ error: 'This email is already in use.' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}