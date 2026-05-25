import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) return NextResponse.json({ results: [] });

  const supabase = createClient();

  // Parallel search across tables
  const [newsRes, catRes] = await Promise.all([
    supabase.from('articles')
      .select('id, title, slug, status, category')
      .is('deleted_at', null)
      .or(`title.ilike.%${query}%,title.ilike.%${query}%`)
      .limit(5),
    
    supabase.from('categories')
      .select('id, label, slug, is_active')
      .is('deleted_at', null)
      .or(`label.ilike.%${query}%,slug.ilike.%${query}%`)
      .limit(5),
  ]);

  const results = [];

  if (newsRes.data) {
    results.push(...newsRes.data.map((item: any) => ({
      id: item.id,
      type: 'news',
      title: item.title,
      badge: item.status === 'published' ? 'Published' : 'Draft',
      url: `/admin/news/${item.id}`,
      publicUrl: `/news/${item.slug}`
    })));
  }

  if (catRes.data) {
    results.push(...catRes.data.map((item: any) => ({
      id: item.id,
      type: 'category',
      title: item.label,
      badge: item.is_active ? 'Active' : 'Inactive',
      url: `/admin/categories`,
      publicUrl: `/category/${item.slug}`
    })));
  }

  return NextResponse.json({ results });
}
