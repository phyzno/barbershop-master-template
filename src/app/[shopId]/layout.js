import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/firebase-admin'; // Using Admin SDK for server-side

async function validateShop(shopId) {
  if (!shopId) return null;
  
  try {
    // BUG FIX: Removed .toLowerCase() to ensure Case-Sensitive exact match with Firebase
    const exactId = shopId;
    
    // Server-to-server connection using Admin SDK
    const shopRef = adminDb.collection('shops').doc(exactId);
    const shopSnap = await shopRef.get();
    
    if (shopSnap.exists) {
      return shopSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Firebase Admin Error:", error.message);
    return null;
  }
}

export default async function TenantLayout({ children, params }) {
  const resolvedParams = await params;
  const { shopId } = resolvedParams;
  
  const shopData = await validateShop(shopId);

  if (!shopData) {
    console.log(`Validation Failed: Shop "${shopId}" not found in Firestore.`);
    notFound(); 
  }

  return <>{children}</>;
}