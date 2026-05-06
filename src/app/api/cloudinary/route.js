import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// POST: Upload Image to Cloudinary
export async function POST(request) {
  try {
    const body = await request.json();
    const { file, folder } = body; 
    // file = Base64 image string
    // folder = e.g., 'shops/shop123/gallery'

    if (!file) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }

    // আপলোড করার কমান্ড
    const uploadResponse = await cloudinary.uploader.upload(file, {
      folder: folder || 'barbershop/general',
      resource_type: 'image',
    });

    return NextResponse.json({
      success: true,
      url: uploadResponse.secure_url,       
      public_id: uploadResponse.public_id,  
    }, { status: 200 });

  } catch (error) {
    console.error('Cloudinary Upload Error:', error);
    return NextResponse.json({ error: 'Image upload failed' }, { status: 500 });
  }
}

// DELETE: Remove Image OR Entire Folder from Cloudinary
export async function DELETE(request) {
  try {
    const body = await request.json();
    const { public_id, folder_path } = body;

    // ১. যদি folder_path পাঠানো হয় (পুরো শপ ডিলিট করার জন্য)
    if (folder_path) {
      try {
        // প্রথমে ফোল্ডারের ভেতরের সব ফাইল ডিলিট করতে হবে
        await cloudinary.api.delete_resources_by_prefix(folder_path);
        // এরপর খালি ফোল্ডারটি ডিলিট করতে হবে
        await cloudinary.api.delete_folder(folder_path);
        
        return NextResponse.json({
          success: true,
          message: `Folder '${folder_path}' and its content deleted successfully.`,
        }, { status: 200 });
      } catch (folderError) {
        console.error('Cloudinary Folder Delete Error:', folderError);
        // ফোল্ডার না থাকলে যেন ক্র্যাশ না করে
        return NextResponse.json({ success: true, message: 'Folder already empty or not found' }, { status: 200 });
      }
    }

    // ২. যদি public_id পাঠানো হয় (সিঙ্গেল ইমেজ ডিলিট করার জন্য)
    if (public_id) {
      const deleteResponse = await cloudinary.uploader.destroy(public_id);
      return NextResponse.json({
        success: true,
        result: deleteResponse.result, 
      }, { status: 200 });
    }

    // ৩. যদি কোনোটাই না পাঠানো হয়
    return NextResponse.json({ error: 'public_id or folder_path is required for deletion' }, { status: 400 });

  } catch (error) {
    console.error('Cloudinary Delete Error:', error);
    return NextResponse.json({ error: 'Deletion failed' }, { status: 500 });
  }
}