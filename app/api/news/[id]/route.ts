import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { sanitizeHtml } from '@/lib/utils/sanitize';

// GET: Single article for editing
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createClient();
  const { data, error } = await supabase.from('articles').select('*').eq('id', id).single();
  
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

// PUT: Update article
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createClient();
  
  // Auth check is handled by middleware
  try {
    const body = await request.json();
    const updateData: any = { updated_at: new Date().toISOString() };
    
    if (body.title !== undefined) updateData.title = sanitizeHtml(body.title);
    if (body.title !== undefined) updateData.title = sanitizeHtml(body.title);
    if (body.body !== undefined) updateData.body = sanitizeHtml(body.body);
    if (body.body !== undefined) updateData.body = sanitizeHtml(body.body);
    if (body.category !== undefined) {
      // Convert comma string to array for TEXT[] column
      updateData.category = typeof body.category === 'string' && body.category.includes(',')
        ? body.category.split(',').filter(Boolean) 
        : body.category;
    }
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === 'published') updateData.published_at = new Date().toISOString();
    }
    if (body.image_url !== undefined) updateData.image_url = body.image_url;
    if (body.deleted_at !== undefined) updateData.deleted_at = body.deleted_at; // For restoring trashed items
    if (body.is_featured !== undefined) updateData.is_featured = body.is_featured;
    if (body.is_breaking !== undefined) updateData.is_breaking = body.is_breaking;
    if (body.is_latest !== undefined) updateData.is_latest = body.is_latest;

    const { data, error } = await supabase.from('articles').update(updateData).eq('id', id).select().single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Remove article (Soft or Hard)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = new URL(request.url);
  const isPermanent = url.searchParams.get('permanent') === 'true';
  const supabase = createClient();
  
  let error;
  if (isPermanent) {
    const { error: delError } = await supabase.from('articles').delete().eq('id', id);
    error = delError;
  } else {
    // Soft Delete: Move to Trash
    const { error: softError } = await supabase.from('articles').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    error = softError;
  }
  
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, permanent: isPermanent });
}
