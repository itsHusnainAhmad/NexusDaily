import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { rateLimit } from '@/lib/utils/rate-limit';

// GET: list contacts (Admin only via proxy or server call)
export async function GET() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Contacts GET Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve messages.' }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST: create a new contact message (Public)
export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  // Rate limit: Max 5 messages per 24 hours per IP
  const { success } = await rateLimit(`contact_${ip}`, 5, 86400);
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many messages sent. Please try again after 24 hours.' },
      { status: 429 }
    );
  }

  const supabase = createClient();
  
  try {
    const body = await request.json();
    const { name, email, phone, message } = body;
    
    if (!name?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'Name and message are required.' }, { status: 400 });
    }
    
    const insertData = {
      name: name.trim().substring(0, 100),
      email: email?.trim().substring(0, 255) || null,
      phone: phone?.trim().substring(0, 50) || null,
      message: message.trim().substring(0, 2000),
      status: 'unread'
    };
    
    let { error } = await supabase.from('contacts').insert(insertData);
    
    // Fallback if status column doesn't exist yet in DB
    if (error && (error.code === '42703' || error.code === 'PGRST204')) {
      delete (insertData as any).status;
      const fallback = await supabase.from('contacts').insert(insertData);
      error = fallback.error;
    }
    
    if (error) {
      console.error('[Contact Insert Error]:', error);
      return NextResponse.json({ error: 'An error occurred while sending your message.' }, { status: 500 });
    }
    
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('[Contact Server Error]:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}

// DELETE: remove a contact message
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

  // Soft Delete: Move to Trash
  const { error: softError } = await supabase.from('contacts').update({ deleted_at: new Date().toISOString() }).eq('id', id);
  let actuallyPermanent = false;
  let error = softError;

  if (softError && (softError.code === '42703' || softError.code === 'PGRST204')) {
    // deleted_at column doesn't exist yet, fallback to hard delete
    const { error: hardError } = await supabase.from('contacts').delete().eq('id', id);
    error = hardError;
    actuallyPermanent = true;
  }
  
  if (error) {
    console.error('[Contact DELETE Error]:', error);
    return NextResponse.json({ error: 'An error occurred while deleting the message.' }, { status: 500 });
  }
  return NextResponse.json({ success: true, permanent: actuallyPermanent });
}

// PUT: update contact status (Public/Admin)
export async function PUT(request: NextRequest) {
  const supabase = createClient();
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) return NextResponse.json({ error: 'ID and Status are required.' }, { status: 400 });

    const { data, error } = await supabase.from('contacts').update({ status }).eq('id', id).select().single();

    if (error) {
      console.error('[Contact PUT Error]:', error);
      return NextResponse.json({ error: 'An error occurred while updating the status.' }, { status: 500 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error('[Contact Server PUT Error]:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}
