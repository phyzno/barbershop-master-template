const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

// ১. ফায়ারবেস অ্যাডমিন ইনিশিয়ালাইজেশন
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

// ২. ডাটাবেসে ডেটা পুশ করার মূল ফাংশন
async function seedData() {
  try {
    const filePath = path.resolve(__dirname, 'demo-data.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const shopsData = JSON.parse(rawData);

    console.log("🚀 Seeding process started...\n");

    for (const [shopId, data] of Object.entries(shopsData)) {
      console.log(`⏳ Pushing data for shop: ${shopId}`);
      
      // Main Shop Document
      const { frontendTheme, ...shopMainData } = data;
      const shopRef = db.collection('shops').doc(shopId);
      await shopRef.set(shopMainData, { merge: true });

      // Theme Subcollection (For Frontend Hybrid Engine)
      if (frontendTheme) {
        const themeRef = shopRef.collection('theme').doc('frontend');
        await themeRef.set(frontendTheme, { merge: true });
      }
      
      console.log(`✅ Successfully updated: ${shopId}\n`);
    }

    console.log("🎉 All demo data has been seeded successfully!");
    process.exit(0);
    
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
}

seedData();