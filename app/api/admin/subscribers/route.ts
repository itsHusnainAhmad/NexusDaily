import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

// GET: list all subscribers (admin only)
export async function GET() {
  const supabase = createClient();
  // Use is_active for soft deletes for subscribers since they don't have deleted_at natively
  const { data, error } = await supabase
    .from('subscribers')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// PUT: toggle active status or update subscriber
export async function PUT(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { id, is_active } = body;

    if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

    const { data, error } = await supabase
      .from('subscribers')
      .update({ is_active })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: remove a subscriber
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const isPermanent = searchParams.get('permanent') === 'true';

  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

  let error;
  if (isPermanent) {
    const { error: delError } = await supabase.from('subscribers').delete().eq('id', id);
    error = delError;
  } else {
    const { error: softError } = await supabase.from('subscribers').update({ is_active: false }).eq('id', id);
    error = softError;
  }
  
  if (error) {
     return NextResponse.json({ error: error.message, code: error.code }, { status: 500 });
  }
  return NextResponse.json({ success: true, permanent: isPermanent });
}
