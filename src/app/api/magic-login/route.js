import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import * as admin from 'firebase-admin';

export async function POST(request) {
  try {
    const { shopId } = await request.json();
    
    if (!shopId) {
      return NextResponse.json({ error: 'Shop ID is required' }, { status: 400 });
    }

    // ১. ডেটাবেস থেকে এই শপের মালিককে (Owner) খুঁজে বের করা
    const usersRef = adminDb.collection('users');
    const snapshot = await usersRef.where('shopId', '==', shopId).limit(1).get();

    if (snapshot.empty) {
      return NextResponse.json({ error: 'No admin user found for this shop.' }, { status: 404 });
    }

    const userDoc = snapshot.docs[0];
    const uid = userDoc.id;

    // ২. ফায়ারবেস অ্যাডমিন দিয়ে ওই ইউজারের জন্য একটি কাস্টম টোকেন তৈরি করা
    const customToken = await admin.auth().createCustomToken(uid);

    return NextResponse.json({ success: true, customToken, shopId });
    
  } catch (error) {
    console.error('Magic Login API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}