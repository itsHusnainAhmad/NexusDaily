import { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/admin';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nexusdaily.com';

  // 1. Static Routes
  const staticRoutes = [
    '',
    '/akhbar',
    '/privacy',
    '/terms',
    '/search',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // 2. Fetch Articles for dynamic routes
  const { data: articles } = await supabase
    .from('articles')
    .select('slug, updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(1000);

  const articleRoutes = (articles || []).map((art: any) => ({
    url: `${baseUrl}/news/${art.slug}`,
    lastModified: art.updated_at || art.created_at ? new Date(art.updated_at || art.created_at) : new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  // 3. Category Routes
  const categories = ['pakistan', 'world', 'politics', 'sports', 'health', 'technology'];
  const categoryRoutes = categories.map((cat) => ({
    url: `${baseUrl}/category/${cat}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
