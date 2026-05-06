import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

export async function POST(request) {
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

    const body = await request.json();
    // receiving shopId
    const { email, password, name, roleType, roleName, allowedTabs, image, shopId } = body;

    // shopId validation added
    if (!email || !password || !roleType || !shopId) {
      return NextResponse.json({ error: 'Missing required fields including shopId' }, { status: 400 });
    }

    // ১. Firebase Auth - new user creation
    const userRecord = await admin.auth().createUser({
      email: email,
      password: password,
      displayName: name || '',
    });

    // ২. Firestore - save data globally in user collection
    const userRoleRef = db.collection('users').doc(userRecord.uid);

    await userRoleRef.set({
      email: userRecord.email,
      name: name || '',
      roleType: roleType,
      roleName: roleName || '',
      allowedTabs: allowedTabs || [],
      image: image || '', 
      shopId: shopId, // for multi-tanent isolation
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, uid: userRecord.uid }, { status: 201 });
    
  } catch (error) {
    console.error('API Error:', error); 
    
    if (error.code === 'auth/email-already-exists') {
        return NextResponse.json({ error: 'This email is already in use by another user.' }, { status: 409 });
    }
    
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}