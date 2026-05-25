import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

// GET - Fetch activity logs with pagination + filters
export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '20');
  const search = searchParams.get('search') ?? '';
  const resource = searchParams.get('resource') ?? '';
  const action = searchParams.get('action') ?? '';
  const offset = (page - 1) * limit;

  let query = supabase
    .from('activity_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(`user_email.ilike.%${search}%,details.ilike.%${search}%`);
  }
  if (resource) query = query.eq('resource', resource);
  if (action) query = query.eq('action', action);

  const { data, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ logs: data, total: count, page, limit });
}

// DELETE - Clear logs (bulk or all)
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const ids = searchParams.get('ids'); // comma-separated
  const clearAll = searchParams.get('all') === 'true';

  if (clearAll) {
    const { error } = await supabase.from('activity_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, cleared: 'all' });
  }

  if (ids) {
    const idArray = ids.split(',');
    const { error } = await supabase.from('activity_logs').delete().in('id', idArray);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, cleared: idArray.length });
  }

  return NextResponse.json({ error: 'No target specified' }, { status: 400 });
}
