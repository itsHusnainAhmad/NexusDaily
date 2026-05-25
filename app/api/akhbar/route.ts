import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get('id');

  let query = supabase
    .from('akhbar_editions')
    .select('*, akhbar_pages(*)');

  if (id) {
    query = query.eq('id', id);
  } else {
    query = query.order('edition_date', { ascending: false });
  }

  let { data, error } = await query.is('deleted_at', null);
  
  if (error && (error.code === '42703' || error.code === 'PGRST204')) {
      const fallback = await supabase.from('akhbar_editions').select('*, akhbar_pages(*)').order('edition_date', { ascending: false });
      data = fallback.data;
      error = fallback.error;
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  // Return single edition when queried by ID
  if (id && Array.isArray(data) && data.length > 0) {
    return NextResponse.json(data[0]);
  }
  
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { edition_date, city, title, pages } = body;

    // Use upsert to gracefully overwrite any existing (or soft-deleted) editions for this date and city
    const { data: edition, error: editionError } = await supabase
      .from('akhbar_editions')
      .upsert(
        { edition_date, city, title, is_published: true, deleted_at: null }, 
        { onConflict: 'edition_date,city' }
      )
      .select()
      .single();

    if (editionError) throw editionError;

    if (pages && pages.length > 0) {
      // Since it's an upsert, aggressively purge any old pages tied to this edition ID
      await supabase.from('akhbar_pages').delete().eq('edition_id', edition.id);

      const pageEntries = pages.map((page: any, index: number) => ({
        edition_id: edition.id,
        page_number: index + 1,
        image_url: page.image_url,
      }));

      await supabase.from('akhbar_pages').insert(pageEntries);
    }

    return NextResponse.json(edition, { status: 201 });
  } catch (error: any) {
    console.error("[Akhbar POST Error]:", error);
    return NextResponse.json({ error: error.message || error.code || 'Unknown error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const forcePermanent = searchParams.get('permanent') === 'true';

  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  let actuallyPermanent = false;
  let error;

  if (forcePermanent) {
      const { error: hardError } = await supabase.from('akhbar_editions').delete().eq('id', id);
      error = hardError;
      actuallyPermanent = true;
  } else {
      const { error: softError } = await supabase.from('akhbar_editions').update({ deleted_at: new Date().toISOString() }).eq('id', id);
      error = softError;
      
      if (softError && (softError.code === '42703' || softError.code === 'PGRST204')) {
          const { error: hardError } = await supabase.from('akhbar_editions').delete().eq('id', id);
          error = hardError;
          actuallyPermanent = true;
      }
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  return NextResponse.json({ success: true, permanent: actuallyPermanent });
}

export async function PUT(request: NextRequest) {
  const supabase = createClient();
  const body = await request.json();
  const { id, is_published, edition_date, title, pages } = body;

  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const updateData: any = {};
  if (is_published !== undefined) updateData.is_published = is_published;
  if (edition_date) updateData.edition_date = edition_date;
  if (title) updateData.title = title;

  const { data, error } = await supabase
    .from('akhbar_editions')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message || error.code || 'Unknown DB error' }, { status: 500 });

  if (pages && Array.isArray(pages)) {
      // Re-insert pages
      await supabase.from('akhbar_pages').delete().eq('edition_id', id);
      const pageInserts = pages.map((p, i) => ({
        edition_id: id,
        page_number: i + 1,
        image_url: p.image_url
      }));
      const { error: pagesError } = await supabase.from('akhbar_pages').insert(pageInserts);
      if (pagesError) {
          console.error("PUT Pages Error:", pagesError);
      }
  }

  return NextResponse.json(data);
}

