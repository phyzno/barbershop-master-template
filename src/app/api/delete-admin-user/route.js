import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

export async function DELETE(request) {
  try {
    // firebase admin initialization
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

    const { uid, shopId } = await request.json();
    
    // validation of shopId and uid
    if (!uid || !shopId) {
      return NextResponse.json({ error: 'User ID and Shop ID are required' }, { status: 400 });
    }

    // ১. Firebase Auth - user delete
    await admin.auth().deleteUser(uid);

    // ২. Firestore databse global users collection - delete user data
    await db.collection('users').doc(uid).delete();

    return NextResponse.json({ success: true, message: 'User permanently deleted.' });
  } catch (error) {
    console.error('API Delete Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}