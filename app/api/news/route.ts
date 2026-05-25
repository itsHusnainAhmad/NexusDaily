import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { logAction } from '@/lib/utils/log-action';

// Convert category to a clean PostgreSQL Array literal string like '{general,sports}'
function fixCategory(body: any) {
  let categories: string[] = ['general'];

  if (typeof body.category === 'string') {
    categories = body.category.split(',').map((s: string) => s.trim()).filter(Boolean);
  } else if (Array.isArray(body.category)) {
    categories = body.category.filter(Boolean).map(String);
  }

  if (categories.length === 0) categories = ['general'];

  // Format explicitly as a Postgres array literal to prevent ANY malformed array errors
  body.category = `{${categories.join(',')}}`;
  return body;
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '20');
  const isAdmin = searchParams.get('admin') === 'true';
  const offset = (page - 1) * limit;

  let query = supabase
    .from('articles')
    .select('*', { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (!isAdmin) {
    query = query.eq('status', 'published').order('published_at', { ascending: false }).range(offset, offset + limit - 1);
  }

  if (category && category !== 'all') {
    query = query.contains('category', [category]);
  }

  let { data, error, count } = await query;
  
  if (error && (error.code === '42703' || error.code === 'PGRST204')) {
    const fallbackQuery = supabase
      .from('articles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });
      
    if (!isAdmin) {
      fallbackQuery.eq('status', 'published').order('published_at', { ascending: false }).range(offset, offset + limit - 1);
    }
    if (category && category !== 'all') {
      fallbackQuery.contains('category', [category]);
    }
    
    const fallback = await fallbackQuery;
    data = fallback.data;
    error = fallback.error;
    count = fallback.count;
  }

  if (error) {
    console.error('[News GET Error]:', error);
    return NextResponse.json({ error: 'Failed to retrieve news.' }, { status: 500 });
  }

  if (isAdmin) {
    return NextResponse.json(data);
  }

  return NextResponse.json({ articles: data, total: count, page, limit });
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const serverClient = await createServerClient();
  const { data: { user } } = await serverClient.auth.getUser();
  const loggedInEmail = user?.email || 'admin';

  try {
    let body = await request.json();
    body = fixCategory(body);
    const { data, error } = await supabase.from('articles').insert({
      ...body,
      published_at: body.status === 'published' ? new Date().toISOString() : null,
    }).select().single();

    if (error) {
      console.error('[News POST Error]:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    await logAction({ userEmail: loggedInEmail, action: 'CREATE', resource: 'articles', resourceId: data.id, details: `Created news: ${data.title?.substring(0, 60)}`, page: '/admin/news/new' });
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('[News Server POST Error]:', error);
    return NextResponse.json({ error: 'Internal server error occurred.' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const supabase = createClient();
  const serverClient = await createServerClient();
  const { data: { user } } = await serverClient.auth.getUser();
  const loggedInEmail = user?.email || 'admin';

  try {
    let body = await request.json();
    body = fixCategory(body);
    const { id, ...updates } = body;
    if (updates.status === 'published' && !updates.published_at) updates.published_at = new Date().toISOString();
    
    const { data, error } = await supabase.from('articles').update(updates).eq('id', id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const action = updates.status === 'published' ? 'PUBLISH' : updates.status === 'draft' ? 'DRAFT' : 'UPDATE';
    await logAction({ userEmail: loggedInEmail, action, resource: 'articles', resourceId: id, details: `${action}: ${data?.title?.substring(0, 60) ?? id}`, page: '/admin/news' });
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: 'System error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const serverClient = await createServerClient();
  const { data: { user } } = await serverClient.auth.getUser();
  const loggedInEmail = user?.email || 'admin';

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const permanent = searchParams.get('permanent') === 'true';

    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    if (permanent) {
      const { error } = await supabase.from('articles').delete().eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await logAction({ userEmail: loggedInEmail, action: 'DELETE', resource: 'articles', resourceId: id, details: `Permanently deleted: ${id}`, page: '/admin/news' });
      return NextResponse.json({ success: true, permanent: true });
    } else {
      const { error: softError } = await supabase.from('articles').update({ deleted_at: new Date().toISOString() }).eq('id', id);
      
      // If deleted_at column doesn't exist, fallback to an immediate hard delete natively
      if (softError && (softError.code === '42703' || softError.code === 'PGRST204')) {
        const { error: hardError } = await supabase.from('articles').delete().eq('id', id);
        if (hardError) return NextResponse.json({ error: hardError.message }, { status: 500 });
        await logAction({ userEmail: loggedInEmail, action: 'DELETE', resource: 'articles', resourceId: id, details: `Hard delete (deleted_at missing): ${id}`, page: '/admin/news' });
        return NextResponse.json({ success: true, permanent: true });
      } else if (softError) {
        return NextResponse.json({ error: softError.message }, { status: 500 });
      }

      await logAction({ userEmail: loggedInEmail, action: 'DELETE', resource: 'articles', resourceId: id, details: `Moved to trash: ${id}`, page: '/admin/news' });
      return NextResponse.json({ success: true, permanent: false });
    }
  } catch (e) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
