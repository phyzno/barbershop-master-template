import { NextResponse } from 'next/server';

export async function GET(request) {
  // ইউআরএল থেকে shopId সংগ্রহ করা
  const { searchParams } = new URL(request.url);
  const shopId = searchParams.get('shopId');

  // ডাইনামিক ম্যানিফেস্ট অবজেক্ট
  const manifest = {
    name: shopId ? `Admin - ${shopId.toUpperCase()}` : "Barbershop Admin",
    short_name: "Admin Portal",
    description: "Admin Portal for Barbershop System",
    start_url: shopId ? `/${shopId}/admin/dashboard` : "/", // ডাইনামিক স্টার্ট ইউআরএল
    display: "standalone",
    background_color: "#1A1917",
    theme_color: "#9C8465",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable"
      },
      {
        src: "/icons/icon-192x192.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable"
      }
    ]
  };

  return NextResponse.json(manifest);
}