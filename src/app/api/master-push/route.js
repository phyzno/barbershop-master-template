import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(request) {
    try {
        const body = await request.json();

        // target: 'all' অথবা নির্দিষ্ট কোনো 'shopId'
        // payload: { services: [...], gallery: [...], team: [...], pricing: [...], reviews: [...] }
        const { target, payload } = body;

        if (!target || !payload) {
            return NextResponse.json({ error: 'Target and Payload are required' }, { status: 400 });
        }

        let shopIds = [];

        // ১. টার্গেট সেট করা (সবগুলো শপ নাকি নির্দিষ্ট কোনো শপ)
        if (target === 'all') {
            const shopsSnap = await adminDb.collection('shops').get();
            shopsSnap.forEach(doc => {
                shopIds.push(doc.id);
            });
        } else {
            // যদি নির্দিষ্ট কোনো শপ হয়, তবে সেটি ডেটাবেসে আছে কি না চেক করা
            const shopRef = await adminDb.collection('shops').doc(target).get();
            if (!shopRef.exists) {
                return NextResponse.json({ error: 'Targeted shop not found' }, { status: 404 });
            }
            shopIds.push(target);
        }

        // ২. ব্যাচ রাইট (Batch Write) ইনিশিয়ালাইজ করা
        const batch = adminDb.batch();

        // হেল্পার ফাংশন: Number ফিল্ডগুলোকে কনভার্ট করার জন্য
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

        // ৩. প্রতিটি শপের জন্য কনফিগ/পে-লোড অনুযায়ী ডেটা পুশ করা
        for (const shopId of shopIds) {
            const shopRef = adminDb.collection('shops').doc(shopId);

            // --- Services Push ---
            if (payload.services && Array.isArray(payload.services)) {
                for (const item of payload.services) {
                    const newRef = shopRef.collection('services').doc(); // Auto ID
                    batch.set(newRef, {
                        ...sanitizeItem(item),
                        createdAt: new Date().toISOString()
                    });
                }
            }

            // --- Gallery Push ---
            if (payload.gallery && Array.isArray(payload.gallery)) {
                for (const item of payload.gallery) {
                    const newRef = shopRef.collection('gallery').doc(); // Auto ID
                    batch.set(newRef, {
                        ...sanitizeItem(item),
                        createdAt: new Date().toISOString()
                    });
                }
            }

            // --- Team Push ---
            if (payload.team && Array.isArray(payload.team)) {
                for (const item of payload.team) {
                    const newRef = shopRef.collection('team').doc(); // Auto ID
                    batch.set(newRef, {
                        ...sanitizeItem(item),
                        createdAt: new Date().toISOString()
                    });
                }
            }

            // --- Pricing Push (NEW) ---
            if (payload.pricing && Array.isArray(payload.pricing)) {
                for (const item of payload.pricing) {
                    const newRef = shopRef.collection('pricing').doc(); // Auto ID
                    batch.set(newRef, {
                        ...sanitizeItem(item),
                        createdAt: new Date().toISOString()
                    });
                }
            }

            // --- Reviews Push (NEW) ---
            if (payload.reviews && Array.isArray(payload.reviews)) {
                for (const item of payload.reviews) {
                    const newRef = shopRef.collection('reviews').doc(); // Auto ID
                    batch.set(newRef, {
                        ...sanitizeItem(item),
                        createdAt: new Date().toISOString()
                    });
                }
            }

            // --- Contact/Settings/ShopInfo Push (Merge with main document) ---
            // এটি রাখা হলো যদি কখনো Advanced JSON দিয়ে Settings আপডেট করতে চান
            if (payload.contact || payload.shopInfo) {
                const updateData = {};
                if (payload.contact) updateData.contact = payload.contact;
                if (payload.shopInfo) updateData.shopInfo = payload.shopInfo;

                batch.set(shopRef, updateData, { merge: true });
            }
        }

        // ৪. ব্যাচ এক্সিকিউট করা
        await batch.commit();

        return NextResponse.json({
            success: true,
            message: `Data successfully pushed to ${shopIds.length} shop(s).`
        });

    } catch (error) {
        console.error("Master Push Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}