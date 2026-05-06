// Dynamic Metadata Generation based on shopId
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const shopId = resolvedParams.shopId;

  return {
    title: `Admin Portal | ${shopId.toUpperCase()}`,
    // স্ট্যাটিক ফাইলের বদলে আমাদের নতুন ডাইনামিক API কল করা হচ্ছে
    manifest: `/api/manifest?shopId=${shopId}`, 
  };
}

export default function AdminLayout({ children }) {
  return <section>{children}</section>;
}