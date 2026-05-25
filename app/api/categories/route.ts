import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

// GET: list all categories
export async function GET() {
  const supabase = createClient();
  
  // Try with deleted_at filter first (if migration has been run), fallback without it
  let data, error;
  const result = await supabase
    .from('categories')
    .select('*, parent:parent_id(*)')
    .is('deleted_at', null)
    .order('sort_order', { ascending: true });
  
  if (result.error && (result.error.code === '42703' || result.error.code === 'PGRST204')) {
    // deleted_at column doesn't exist yet — query without it
    const fallback = await supabase
      .from('categories')
      .select('*, parent:parent_id(*)')
      .order('sort_order', { ascending: true });
    data = fallback.data;
    error = fallback.error;
  } else {
    data = result.data;
    error = result.error;
  }

  if (error) {
    console.error('[Categories GET Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve categories.' }, { status: 500 });
  }

  return NextResponse.json(data || []);
}

// POST: create a new category
export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { slug, label, color, sort_order, parent_id } = body;

    if (!slug?.trim() || !label?.trim()) {
      return NextResponse.json({ error: 'Slug and label are required.' }, { status: 400 });
    }

    const { data, error } = await supabase.from('categories').insert({
      slug: slug.trim().toLowerCase().replace(/\s+/g, '-'),
      label: label.trim(),
      color: color || '#8b0000',
      sort_order: sort_order || 0,
      parent_id: parent_id || null,
      is_active: true,
    }).select().single();

    if (error) {
      console.error('[Categories POST Error]:', error);
      return NextResponse.json({ error: 'Failed to create category.' }, { status: 500 });
    }
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('[Categories Server POST Error]:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}

// PUT: update a category
export async function PUT(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { id, slug, label, color, is_active, sort_order, parent_id, deleted_at } = body;

    if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

    const updateData: any = { slug, label, color, is_active, sort_order, parent_id: parent_id || null };
    if (deleted_at !== undefined) updateData.deleted_at = deleted_at;

    const { data, error } = await supabase.from('categories').update(updateData).eq('id', id).select().single();

    if (error) {
      console.error('[Categories PUT Error]:', error);
      return NextResponse.json({ error: 'Failed to update category.' }, { status: 500 });
    }
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[Categories Server PUT Error]:', error);
    return NextResponse.json({ error: 'Failed to update data.' }, { status: 500 });
  }
}

// DELETE: remove a category (Soft or Hard)
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const isPermanent = searchParams.get('permanent') === 'true';

  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

  let error;
  let actuallyPermanent = isPermanent;
  
  if (isPermanent) {
    const { error: delError } = await supabase.from('categories').delete().eq('id', id);
    error = delError;
  } else {
    // Soft Delete: Move to Trash
    const { error: softError } = await supabase.from('categories').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    if (softError && (softError.code === '42703' || softError.code === 'PGRST204')) {
      // deleted_at column doesn't exist yet, fallback to hard delete
      const { error: hardError } = await supabase.from('categories').delete().eq('id', id);
      error = hardError;
      actuallyPermanent = true;
    } else {
      error = softError;
    }
  }
  
  if (error) {
    console.error('[Categories DELETE Error]:', error);
    return NextResponse.json({ error: 'Failed to delete category.' }, { status: 500 });
  }
  return NextResponse.json({ success: true, permanent: actuallyPermanent });
}
