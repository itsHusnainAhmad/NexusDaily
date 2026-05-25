import { translate, summarize } from '@/lib/ai/translate';
import { createClient } from '@/lib/supabase/admin';
import { sanitizeHtml } from '@/lib/utils/sanitize';
import { slugify } from '@/lib/utils/slugify';
import { RSS_FEEDS } from './feeds';
import { parseFeed } from './parser';

export async function runNewsFetch(): Promise<{ 
  fetched: number; 
  saved: number; 
  errors: string[] 
}> {
  const supabase = createClient();
  let fetched = 0, saved = 0;
  const errors: string[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const items = await parseFeed(feed.url);
      const limitItems = items.slice(0, 5);
      
      for (const item of limitItems) {
        try {
          fetched++;
          
          if (item.link) {
            const { data: existing } = await supabase
              .from('articles')
              .select('id')
              .eq('source_url', item.link)
              .single();
            if (existing) continue;
          }
          
          if (!item.title || item.content.length < 50) continue;
          
          const { result: titleUr } = await translate(item.title, 'en', 'ur');
          const { result: bodyUr } = await translate(item.content.substring(0, 2000), 'en', 'ur');
          const summaryUr = await summarize(bodyUr, 'ur');
          const summaryEn = await summarize(item.content, 'en');
          
          const slug = slugify(item.title);
          
          const { error } = await supabase.from('articles').insert({
            slug,
            title: titleUr,
            title: sanitizeHtml(item.title),
            body: sanitizeHtml(bodyUr),
            body: sanitizeHtml(item.content),
            summary: summaryUr,
            summary: summaryEn,
            category: feed.category,
            author_name: feed.name,
            source_url: item.link,
            source_name: feed.name,
            status: 'published', // Auto-publish for live feel
            is_ai_draft: true,
            published_at: new Date().toISOString(), // set to now
          });
          
          if (!error) saved++;

          else errors.push(`Save error: ${error.message}`);
          
          await new Promise(r => setTimeout(r, 2000));
          
        } catch (itemError) {
          errors.push(`Item error: ${String(itemError)}`);
        }
      }
    } catch (feedError) {
      errors.push(`Feed error: ${String(feedError)}`);
    }
  }

  return { fetched, saved, errors };
}
