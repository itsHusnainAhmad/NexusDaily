

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load .env.local (where Next.js stores secrets)
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceKey) {
  console.error('❌ Missing env vars! Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const USERS = [
  {
    email: 'ha2506267@gmail.com',
    password: 'NexusSuper2026!',
    role: 'super_admin',
    display_name: 'Nexus Super Admin',
    permissions: { full_access: true },
  },
  {
    email: 'ha2506267@gmail.com',
    password: 'NexusEditor2026!',
    role: 'editor',
    display_name: 'Nexus Editor',
    permissions: { full_access: false, news_read: true, news_write: true, news_delete: false },
  },
];

async function seedUsers() {
  console.log('🔧 Seeding users...\n');

  for (const user of USERS) {
    // Check if user already exists in auth
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const exists = existingUsers?.users?.find(u => u.email === user.email);

    let userId: string;

    if (exists) {
      console.log(`⚠️  Auth user already exists: ${user.email} (id: ${exists.id})`);
      userId = exists.id;
      
      // Update password
      await supabase.auth.admin.updateUserById(userId, { password: user.password });
      console.log(`   ✅ Password updated`);
    } else {
      // Create auth user
      const { data: authUser, error: authErr } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
      });

      if (authErr) {
        console.error(`❌ Failed to create auth user ${user.email}:`, authErr.message);
        continue;
      }

      userId = authUser.user.id;
      console.log(`✅ Auth user created: ${user.email} (id: ${userId})`);
    }

    // Upsert into admin_users table
    const { error: dbErr } = await supabase.from('admin_users').upsert({
      id: userId,
      email: user.email,
      role: user.role,
      display_name: user.display_name,
      is_banned: false,
      permissions: user.permissions,
    }, { onConflict: 'id' });

    if (dbErr) {
      // Try minimal insert if columns don't exist
      if (dbErr.code === '42703') {
        const { error: minErr } = await supabase.from('admin_users').upsert({
          id: userId,
          email: user.email,
          role: user.role,
        }, { onConflict: 'id' });
        
        if (minErr) console.error(`❌ DB insert failed for ${user.email}:`, minErr.message);
        else console.log(`   ✅ admin_users record created (minimal schema)`);
      } else {
        console.error(`❌ DB insert failed for ${user.email}:`, dbErr.message);
      }
    } else {
      console.log(`   ✅ admin_users record created/updated`);
    }

    console.log('');
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 Done! Login credentials:');
  console.log('');
  console.log('Super Admin:');
  console.log('  Email:    ha2506267@gmail.com');
  console.log('  Password: NexusSuper2026!');
  console.log('');
  console.log('Editor:');
  console.log('  Email:    ha2506267@gmail.com');
  console.log('  Password: ha25062672026!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

seedUsers().catch(console.error);
