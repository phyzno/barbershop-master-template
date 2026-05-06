import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import * as admin from 'firebase-admin';

export async function POST(request) {
  try {
    const body = await request.json();
    const { shopId } = body;

    // ১. পেলোড ভ্যালিডেশন
    if (!shopId) {
      return NextResponse.json({ error: 'Shop ID is required' }, { status: 400 });
    }

    const db = adminDb;
    const shopRef = db.collection('shops').doc(shopId);
    const shopDoc = await shopRef.get();

    if (!shopDoc.exists) {
      return NextResponse.json({ error: 'Shop not found in database' }, { status: 404 });
    }

    // ২. এই শপের আন্ডারে থাকা সমস্ত ইউজার খুঁজে বের করা এবং Auth থেকে ডিলিট করা
    const usersSnapshot = await db.collection('users').where('shopId', '==', shopId).get();
    
    const deleteUserPromises = [];
    usersSnapshot.forEach((userDoc) => {
      const uid = userDoc.id;
      // Firebase Auth থেকে ইউজার ডিলিট করা
      deleteUserPromises.push(admin.auth().deleteUser(uid).catch(err => console.log('Auth user not found:', err)));
      // গ্লোবাল Users কালেকশন থেকে ডিলিট করা
      deleteUserPromises.push(db.collection('users').doc(uid).delete());
    });

    await Promise.all(deleteUserPromises);

    // ৩. শপের সমস্ত ডেটা এবং সাব-কালেকশন সম্পূর্ণ মুছে ফেলা
    await db.recursiveDelete(shopRef);

    return NextResponse.json({ 
      success: true, 
      message: `Shop '${shopId}' and its admin users have been permanently deleted.` 
    }, { status: 200 });

  } catch (error) {
    console.error('API Error (Delete Shop):', error);
    return NextResponse.json({ error: 'Internal Server Error while deleting the shop.' }, { status: 500 });
  }
}