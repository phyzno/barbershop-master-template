import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/firebase-admin';
import { unstable_cache } from 'next/cache'; // <-- এটি যুক্ত করুন

// আপনার পুরোনো validateShop-এর বদলে এটি ব্যবহার করুন
const getCachedShopValidation = async (shopId) => {
  return unstable_cache(
    async () => {
      try {
        const exactId = shopId;
        const shopRef = adminDb.collection('shops').doc(exactId);
        const shopSnap = await shopRef.get();
        
        if (shopSnap.exists) {
          const data = shopSnap.data();
          // ফায়ারবেস টাইমস্ট্যাম্প সিরিয়ালাইজেশন (যাতে Next.js ক্যাশ এরর না দেয়)
          return JSON.parse(JSON.stringify(data, (key, value) => {
            if (value && typeof value === 'object' && '_seconds' in value) {
              return new Date(value._seconds * 1000).toISOString();
            }
            return value;
          }));
        }
        return null;
      } catch (error) {
        console.error("Firebase Admin Error:", error.message);
        return null;
      }
    },
    [`layout-validation-${shopId}`], 
    { tags: [`shop-settings-${shopId}`], revalidate: 86400 }
  )();
};

export default async function TenantLayout({ children, params }) {
  const resolvedParams = await params;
  const { shopId } = resolvedParams;
  
  // এখানে নতুন ক্যাশড ফাংশন কল করুন
  const shopData = await getCachedShopValidation(shopId);

  if (!shopData) {
    console.log(`Validation Failed: Shop "${shopId}" not found in Firestore.`);
    notFound(); 
  }

  return <>{children}</>;
}