import { NextResponse } from 'next/server';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  console.log('[Test] Testing connection to:', supabaseUrl);
  
  try {
    const start = Date.now();
    // Directly fetch using the standard web fetch API (undici in Node 18+)
    const response = await fetch(`${supabaseUrl}/rest/v1/articles?select=id&limit=1`, {
      headers: {
        'apikey': supabaseKey!,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    const end = Date.now();
    
    if (!response.ok) {
       const text = await response.text();
       return NextResponse.json({ 
         success: false, 
         status: response.status,
         message: 'Fetch reached Supabase but returned an error',
         details: text,
         time: `${end - start}ms`
       }, { status: 500 });
    }

    const json = await response.json();
    return NextResponse.json({ 
      success: true, 
      message: 'Connection Successful! Hostinger can talk to Supabase.',
      count: json.length,
      time: `${end - start}ms`
    });
  } catch (err: any) {
    console.error('[Test] Connection Timeout or Network Error:', err);
    return NextResponse.json({ 
      success: false, 
      message: 'Connection Failed (Network/Firewall Block)',
      error: err.message,
      code: err.code || 'NO_CODE',
      time: 'Timeout'
    }, { status: 500 });
  }
}
