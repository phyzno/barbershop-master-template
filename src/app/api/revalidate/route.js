import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get('tag');
  const secret = searchParams.get('secret');

  // ১. সিকিউরিটি চেক (আপনার পছন্দমতো একটি সিক্রেট টোকেন দিন)
  const MY_SECRET_TOKEN = 'your_super_secret_token_here'; 

  if (secret !== MY_SECRET_TOKEN) {
    return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
  }

  if (!tag) {
    return NextResponse.json({ message: 'Tag is required' }, { status: 400 });
  }

  try {
    // ২. নির্দিষ্ট ট্যাগ অনুযায়ী ক্যাশ ক্লিয়ার করা
    revalidateTag(tag);
    
    return NextResponse.json({ 
      revalidated: true, 
      now: Date.now(),
      message: `Cache cleared for tag: ${tag}` 
    });
  } catch (err) {
    return NextResponse.json({ message: 'Error revalidating' }, { status: 500 });
  }
}