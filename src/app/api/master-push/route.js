import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { revalidateTag } from 'next/cache'; // <-- এটি যুক্ত করা হয়েছে

export async function POST(request) {
    try {
        const body = await request.json();

        // target: 'all' অথবা নির্দিষ্ট কোনো 'shopId'
        const { target, payload } = body;

        if (!target || !payload) {
            return NextResponse.json({ error: 'Target and Payload are required' }, { status: 400 });
        }

        let shopIds = [];

        // ১. টার্গেট সেট করা
        if (target === 'all') {
            const shopsSnap = await adminDb.collection('shops').get();
            shopsSnap.forEach(doc => {
                shopIds.push(doc.id);
            });
        } else {
            const shopRef = await adminDb.collection('shops').doc(target).get();
            if (!shopRef.exists) {
                return NextResponse.json({ error: 'Targeted shop not found' }, { status: 404 });
            }
            shopIds.push(target);
        }

        // ২. ব্যাচ রাইট (Batch Write)
        const batch = adminDb.batch();

        const sanitizeItem = (item) => {
            let sanitized = { ...item };
            if (sanitized.serialIndex !== undefined && sanitized.serialIndex !== '') {
                sanitized.serialIndex = Number(sanitized.serialIndex);
            }
            if (sanitized.rating !== undefined && sanitized.rating !== '') {
                sanitized.rating = Number(sanitized.rating);
            }
            return sanitized;
        };

        // ৩. কনফিগ অনুযায়ী ডেটা পুশ
        for (const shopId of shopIds) {
            const shopRef = adminDb.collection('shops').doc(shopId);

            if (payload.services && Array.isArray(payload.services)) {
                for (const item of payload.services) {
                    const newRef = shopRef.collection('services').doc();
                    batch.set(newRef, { ...sanitizeItem(item), createdAt: new Date().toISOString() });
                }
            }

            if (payload.gallery && Array.isArray(payload.gallery)) {
                for (const item of payload.gallery) {
                    const newRef = shopRef.collection('gallery').doc();
                    batch.set(newRef, { ...sanitizeItem(item), createdAt: new Date().toISOString() });
                }
            }

            if (payload.team && Array.isArray(payload.team)) {
                for (const item of payload.team) {
                    const newRef = shopRef.collection('team').doc();
                    batch.set(newRef, { ...sanitizeItem(item), createdAt: new Date().toISOString() });
                }
            }

            if (payload.pricing && Array.isArray(payload.pricing)) {
                for (const item of payload.pricing) {
                    const newRef = shopRef.collection('pricing').doc();
                    batch.set(newRef, { ...sanitizeItem(item), createdAt: new Date().toISOString() });
                }
            }

            if (payload.reviews && Array.isArray(payload.reviews)) {
                for (const item of payload.reviews) {
                    const newRef = shopRef.collection('reviews').doc();
                    batch.set(newRef, { ...sanitizeItem(item), createdAt: new Date().toISOString() });
                }
            }

            if (payload.contact || payload.shopInfo) {
                const updateData = {};
                if (payload.contact) updateData.contact = payload.contact;
                if (payload.shopInfo) updateData.shopInfo = payload.shopInfo;
                batch.set(shopRef, updateData, { merge: true });
            }
        }

        // ৪. ব্যাচ এক্সিকিউট করা
        await batch.commit();

        // ==========================================================
        // ৫. CACHE REVALIDATION FOR ALL AFFECTED SHOPS
        // ==========================================================
        for (const shopId of shopIds) {
            revalidateTag(`shop-content-${shopId}`); // সার্ভিস, টিম ইত্যাদির জন্য ক্যাশ ক্লিয়ার
            
            if (payload.contact || payload.shopInfo) {
                revalidateTag(`shop-settings-${shopId}`); // সেটিংসের জন্য ক্যাশ ক্লিয়ার
            }
        }

        return NextResponse.json({
            success: true,
            message: `Data successfully pushed and cache cleared for ${shopIds.length} shop(s).`
        });

    } catch (error) {
        console.error("Master Push Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}