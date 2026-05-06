import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

// ক্যাশ (Cache) ডিজেবল করে রিয়েল-টাইম ডেটা আনার জন্য
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const shopsRef = adminDb.collection('shops');
    const snapshot = await shopsRef.get();
    
    const shops = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      shops.push({
        id: doc.id,
        name: data.shopInfo?.name || doc.id,
        email: data.contact?.email || 'N/A',
        status: data.shopInfo?.isActive ? 'Active' : 'Inactive'
      });
    });

    return NextResponse.json({ success: true, shops });
  } catch (error) {
    console.error('Error fetching shops:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}