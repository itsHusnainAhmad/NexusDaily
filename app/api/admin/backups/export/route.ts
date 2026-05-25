import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  const supabase = createClient();

  // Fetch all data from all tables simultaneously
  const [
    { data: articles },
    { data: categories },
    { data: akhbar },
    { data: akhbarPages },
    { data: ads },
    { data: subscribers },
    { data: media },
  ] = await Promise.all([
    supabase.from('articles').select('*').order('created_at', { ascending: false }),
    supabase.from('categories').select('*'),
    supabase.from('akhbar_editions').select('*'),
    supabase.from('akhbar_pages').select('*'),
    supabase.from('ads').select('*'),
    supabase.from('subscribers').select('*'),
    supabase.from('media').select('*'),
  ]);

  const backup = {
    exported_at: new Date().toISOString(),
    version: '1.0',
    project: 'Nexus Daily',
    tables: {
      articles: articles ?? [],
      categories: categories ?? [],
      akhbar_editions: akhbar ?? [],
      akhbar_pages: akhbarPages ?? [],
      ads: ads ?? [],
      subscribers: subscribers ?? [],
      media: media ?? [],
    },
    stats: {
      articles: articles?.length ?? 0,
      categories: categories?.length ?? 0,
      akhbar_editions: akhbar?.length ?? 0,
      ads: ads?.length ?? 0,
      subscribers: subscribers?.length ?? 0,
      media: media?.length ?? 0,
    }
  };

  // Return as downloadable JSON file
  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="nexus-backup-${new Date().toISOString().split('T')[0]}.json"`,
    },
  });
}
