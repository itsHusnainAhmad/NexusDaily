const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually read .env.local
const envPath = path.resolve(__dirname, '../.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    env[key.trim()] = value.join('=').trim();
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ ERROR: Missing Supabase URL or Service Role Key in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixAuth() {
  console.log('🚀 NEXUS DAILY AUTH FIXER STARTING...');
  const targetEmail = 'ha2506267@gmail.com';
  const targetPassword = 'ha25062672026!';

  try {
    // 1. Get all users
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;

    let existingUser = users.find(u => u.email === targetEmail);

    if (existingUser) {
      console.log('👤 User ha2506267@gmail.com found. Updating password...');
      const { error: updateError } = await supabase.auth.admin.updateUserById(existingUser.id, {
        password: targetPassword,
        email_confirm: true
      });
      if (updateError) throw updateError;
    } else {
      console.log('👤 User ha2506267@gmail.com not found. Creating fresh...');
      const { data: { user }, error: createError } = await supabase.auth.admin.createUser({
        email: targetEmail,
        password: targetPassword,
        email_confirm: true
      });
      if (createError) throw createError;
      existingUser = user;
    }

    // 2. Ensure role in public.admin_users
    const { error: roleError } = await supabase
      .from('admin_users')
      .upsert({ id: existingUser.id, email: targetEmail, role: 'super_admin' }, { onConflict: 'id' });

    if (roleError) throw roleError;
    console.log('✅ MISSION SUCCESS! YOU CAN NOW LOGIN.');
    console.log('📧 Email: ha2506267@gmail.com');
    console.log('🔑 Password: ha25062672026!');

  } catch (err) {
    console.error('❌ FATAL ERROR:', err.message);
  }
}

fixAuth();
