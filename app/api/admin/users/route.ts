import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

const SUPER_USER_EMAIL = 'ha2506267@gmail.com';

// GET - List all users (excluding super user)
export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') ?? '1');
  const limit = parseInt(searchParams.get('limit') ?? '10');
  const search = searchParams.get('search') ?? '';
  const offset = (page - 1) * limit;

  let query = supabase
    .from('admin_users')
    .select('id, email, role, display_name, is_banned, permissions, created_at', { count: 'exact' })
    .neq('email', SUPER_USER_EMAIL) // Never expose super user
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(`email.ilike.%${search}%,display_name.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ users: data, total: count, page, limit });
}

// POST - Create new user
export async function POST(request: NextRequest) {
  const supabase = createClient();
  const body = await request.json();
  const { email, password, display_name, permissions, role } = body;

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  // Block creating super user email
  if (email === SUPER_USER_EMAIL) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { data: authUser, error: authErr } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authErr) return NextResponse.json({ error: authErr.message }, { status: 400 });

  // Try full insert first (with extended columns)
  let insertResult = await supabase.from('admin_users').insert({
    id: authUser.user!.id,
    email,
    role: role ?? 'editor',
    display_name: display_name ?? email.split('@')[0],
    is_banned: false,
    permissions: permissions ?? { full_access: false, news_read: true, news_write: true },
  }).select().single();

  // If columns don't exist (42703), retry with minimal schema
  if (insertResult.error && (insertResult.error.code === '42703' || insertResult.error.message?.includes('column'))) {
    console.warn('[Admin Users] Extended columns missing, falling back to minimal insert');
    insertResult = await supabase.from('admin_users').insert({
      id: authUser.user!.id,
      email,
      role: role ?? 'editor',
    }).select().single();
  }

  if (insertResult.error) return NextResponse.json({ error: insertResult.error.message }, { status: 500 });

  return NextResponse.json({ user: insertResult.data }, { status: 201 });
}

// PUT - Update user (password, ban, permissions, display_name)
export async function PUT(request: NextRequest) {
  const supabase = createClient();
  const body = await request.json();
  const { id, password, is_banned, permissions, display_name, role } = body;

  if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

  // Block modifying super user
  const { data: existing } = await supabase.from('admin_users').select('email').eq('id', id).single();
  if (existing?.email === SUPER_USER_EMAIL) {
    return NextResponse.json({ error: 'Unauthorized to modify super user' }, { status: 403 });
  }

  // Update password if provided
  if (password) {
    const { error: pwErr } = await supabase.auth.admin.updateUserById(id, { password });
    if (pwErr) return NextResponse.json({ error: pwErr.message }, { status: 500 });
  }

  // Update admin_users record
  const updates: Record<string, unknown> = {};
  if (is_banned !== undefined) updates.is_banned = is_banned;
  if (permissions !== undefined) updates.permissions = permissions;
  if (display_name !== undefined) updates.display_name = display_name;
  if (role !== undefined) updates.role = role;

  if (Object.keys(updates).length > 0) {
    const { error } = await supabase.from('admin_users').update(updates).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

// DELETE - Remove user
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

  // Block deleting super user
  const { data: existing } = await supabase.from('admin_users').select('email').eq('id', id).single();
  if (existing?.email === SUPER_USER_EMAIL) {
    return NextResponse.json({ error: 'Unauthorized to delete super user' }, { status: 403 });
  }

  await supabase.from('admin_users').delete().eq('id', id);
  const { error } = await supabase.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
