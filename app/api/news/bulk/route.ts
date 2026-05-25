import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';
import { slugify } from '@/lib/utils/slugify';

export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const { articles } = await request.json();

    if (!Array.isArray(articles) || articles.length === 0) {
      return NextResponse.json({ error: 'No news articles found.' }, { status: 400 });
    }

    // Process articles to add slugs and default fields
    const processedArticles = articles.map((art: any) => ({
      title: art.title || art.title || '',
      body: art.body || art.body || '',
      category: art.category?.toLowerCase() || 'general',
      slug: slugify(art.title || art.title || `news-${Math.random().toString(36).substring(7)}`),
      status: 'published',
      published_at: new Date().toISOString(),
      author_name: 'Husnain',
      is_ai_draft: false,
    }));

    const { data, error } = await supabase
      .from('articles')
      .insert(processedArticles)
      .select();

    if (error) {
      console.error('[Bulk Upload Error]:', error);
      return NextResponse.json({ error: 'An error occurred while saving to the database.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: data.length });
  } catch (error: any) {
    console.error('[Bulk Upload Server Error]:', error);
    return NextResponse.json({ error: 'An unexpected server error occurred.' }, { status: 500 });
  }
}
