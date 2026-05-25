import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

const SUPER_USER_EMAIL = 'ha2506267@gmail.com';
const ADMIN_EMAIL = 'admin@nexusdaily.com';

export async function POST(request: NextRequest) {
  const supabase = createClient();

  // Create Super User (ha2506267@gmail.com / NexusSuper2026!)
  const { data: superUser, error: superErr } = await supabase.auth.admin.createUser({
    email: SUPER_USER_EMAIL,
    password: 'NexusSuper2026!',
    email_confirm: true,
  });

  if (superErr && !superErr.message.includes('already registered')) {
    return NextResponse.json({ error: 'Super user creation failed: ' + superErr.message }, { status: 500 });
  }

  const superUserId = superUser?.user?.id;
  if (superUserId) {
    await supabase.from('admin_users').upsert({
      id: superUserId,
      email: SUPER_USER_EMAIL,
      role: 'super_admin',
      display_name: 'Nexus Super Admin',
      is_banned: false,
      permissions: { full_access: true, is_super: true, hidden: true },
    }, { onConflict: 'email' });
  }

  // Create Admin User (admin@nexusdaily.com / NexusAdmin2026!)
  const { data: adminUser, error: adminErr } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: 'NexusAdmin2026!',
    email_confirm: true,
  });

  if (adminErr && !adminErr.message.includes('already registered')) {
    return NextResponse.json({ error: 'Admin user creation failed: ' + adminErr.message }, { status: 500 });
  }

  const adminUserId = adminUser?.user?.id;
  if (adminUserId) {
    await supabase.from('admin_users').upsert({
      id: adminUserId,
      email: ADMIN_EMAIL,
      role: 'editor',
      display_name: 'Nexus Admin',
      is_banned: false,
      permissions: { full_access: true },
    }, { onConflict: 'email' });
  }

  return NextResponse.json({ 
    message: 'Setup complete!',
    superUser: superUserId ? 'Created/Updated' : 'Already exists',
    adminUser: adminUserId ? 'Created/Updated' : 'Already exists',
  });
}
