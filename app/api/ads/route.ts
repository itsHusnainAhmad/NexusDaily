import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

// GET: list all ads or filter by slot
export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const slot = searchParams.get('slot') || searchParams.get('position');

  let query = supabase
    .from('ads')
    .select('*')
    .order('created_at', { ascending: false });

  if (slot) {
    query = query.eq('slot', slot).eq('is_active', true);
  }

  const { data, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  // Dashboard needs ALL ads, but Website (?website=true) only needs the newest per slot
  const isWebsite = searchParams.get('website') === 'true';
  
  if (isWebsite) {
    const uniqueAds = (data || []).reduce((acc: any[], current: any) => {
      const exists = acc.find(item => item.slot === current.slot);
      if (!exists) acc.push(current);
      return acc;
    }, []);
    return NextResponse.json(uniqueAds);
  }

  // Dashboard: show only active ads (soft-deleted go to Trash)
  // Website: handled above with slot filter
  const activeOnly = (data || []).filter((ad: any) => ad.is_active !== false);
  return NextResponse.json(activeOnly);
}

// POST: create or replace a new ad
export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { slot, image_url, link_url } = body;

    if (!slot || !image_url) {
      return NextResponse.json({ error: 'Slot and image are required.' }, { status: 400 });
    }

    // 1. Manually check if this slot already has an ad
    const { data: existing } = await supabase
      .from('ads')
      .select('id')
      .eq('slot', slot)
      .maybeSingle();

    let result;
    if (existing?.id) {
      // 2. If it exists, UPDATE it (This works even without a unique constraint!)
      console.log(`[AdsAPI] Updating existing ad for slot: ${slot}`);
      result = await supabase.from('ads').update({
        image_url,
        link_url: link_url || null,
        is_active: true,
        updated_at: new Date().toISOString()
      }).eq('id', existing.id).select().single();
    } else {
      // 3. If it's new, INSERT it
      console.log(`[AdsAPI] Inserting new ad for slot: ${slot}`);
      result = await supabase.from('ads').insert({
        slot,
        image_url,
        link_url: link_url || null,
        is_active: true,
      }).select().single();
    }

    if (result.error) throw result.error;
    return NextResponse.json(result.data, { status: 201 });
  } catch (error: any) {
    console.error('[AdsAPI_FATAL_ERROR]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT: update an ad
export async function PUT(request: NextRequest) {
  const supabase = createClient();

  try {
    const body = await request.json();
    const { id, slot, image_url, link_url, is_active } = body;

    if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

    const { data, error } = await supabase.from('ads').update({
      slot, image_url, link_url, is_active,
    }).eq('id', id).select().single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: remove an ad
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const isPermanent = searchParams.get('permanent') === 'true';

  if (!id) return NextResponse.json({ error: 'ID is required.' }, { status: 400 });

  let error;
  if (isPermanent) {
    const { error: delError } = await supabase.from('ads').delete().eq('id', id);
    error = delError;
  } else {
    // Soft delete using is_active=false
    const { error: softError } = await supabase.from('ads').update({ is_active: false }).eq('id', id);
    error = softError;
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, permanent: isPermanent });
}
