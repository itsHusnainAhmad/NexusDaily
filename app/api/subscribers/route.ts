import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { rateLimit } from '@/lib/utils/rate-limit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  const { success } = await rateLimit(`sub_${ip}`, 3, 3600);
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many subscription attempts. Please try again after an hour.' },
      { status: 429 }
    );
  }

  const supabase = await createClient();
  
  try {
    const body = await request.json();
    const { name, phone, email, city, topics, cnic } = body;
    
    if (!name?.trim() || !phone?.trim()) {
      return NextResponse.json({ error: 'Name and phone number are required.' }, { status: 400 });
    }
    
    const phoneClean = phone.replace(/\s+/g, '');
    let insertData: any = {
      name: name.trim().substring(0, 100),
      phone: phoneClean,
      email: email?.trim().substring(0, 255) || null,
      city: city?.trim(),
      topics: topics ?? [],
      cnic: cnic?.trim()
    };
    
    let { error } = await supabase.from('subscribers').insert(insertData);
    
    // Fallback if cnic/email columns are not created in DB yet
    if (error && (error.code === '42703' || error.code === 'PGRST204')) {
      delete insertData.cnic;
      delete insertData.email;
      const fallbackResult = await supabase.from('subscribers').insert(insertData);
      error = fallbackResult.error;
    }
    
    if (error) {
      console.error('[Subscriber Insert Error]:', error);
      return NextResponse.json({ error: 'An error occurred during subscription.' }, { status: 500 });
    }
    return NextResponse.json({ success: true }, { status: 201 });
    
  } catch (error) {
    console.error('[Subscriber Server Error]:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}
