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

async function fixStorage() {
  console.log('🚀 NEXUS DAILY STORAGE FIXER STARTING...');
  const buckets = ['article-images', 'akhbar-pages'];

  for (const bucketName of buckets) {
    console.log(`📦 Configuring bucket: ${bucketName}...`);
    
    // 1. Create bucket if it doesn't exist
    const { data, error: createError } = await supabase.storage.createBucket(bucketName, {
      public: true,
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
      fileSizeLimit: 5242880 // 5MB
    });

    if (createError && createError.message !== 'Already exists') {
      console.error(`❌ Error creating bucket ${bucketName}:`, createError.message);
    } else {
      console.log(`✅ Bucket ${bucketName} is ready (Created or already exists).`);
    }

  }

  console.log('\n✨ MISSION HALF-COMPLETE!');
  console.log('Folders are created, but you MUST set the "Write" permission in the UI.');
  console.log('\nFOLLOW THESE 3 STEPS IN YOUR BROWSER:');
  console.log('1. Go to Supabase -> Storage -> Policies');
  console.log('2. Click "New Policy" for "article-images" bucket.');
  console.log('3. Choose "Get started quickly" -> "Give users access to all operations" -> "Next" -> "Save".');
}

fixStorage();
