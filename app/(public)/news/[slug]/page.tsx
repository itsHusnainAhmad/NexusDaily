import { createClient } from '@/lib/supabase/admin';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import ContentBody from './ContentBody';
import NewsCard from '@/components/news/NewsCard';

import ShareButtons from '@/components/shared/ShareButtons';
import AdsTemplate from '@/components/shared/AdsTemplate';
import AkhbarSidebar from '@/components/news/AkhbarSidebar';
import { CATEGORY_LABELS_EN } from '@/types';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createClient();
  
  const { data: article } = await supabase
    .from('articles')
    .select('title, summary, title, summary')
    .eq('slug', slug)
    .single();

  if (!article) return { title: 'News Not Found | Nexus Daily' };

  const title = article.title || article.title || 'Breaking News';
  const description = article.summary || article.summary || `Read the latest updates on Nexus Daily.`;

  return {
    title: `${title} | Nexus Daily`,
    description: description,
    openGraph: {
      title: title,
      description: description,
      type: 'article',
    }
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createClient();
  
  let { data: article } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!article) {
    notFound();
  }

  // Fetch category label from DB
  const { data: catRow } = await supabase
    .from('categories')
    .select('label')
    .eq('slug', article.category)
    .maybeSingle();
  const categoryLabel = CATEGORY_LABELS_EN[article.category] || catRow?.label || article.category;

  // Fetch related news (same category, excluding current)
  const { data: relatedArticles } = await supabase
    .from('articles')
    .select('*')
    .eq('category', article.category)
    .eq('status', 'published')
    .neq('id', article.id)
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(4);

  // Fetch latest edition for sidebar
  const { data: latestEdition } = await supabase
    .from('akhbar_editions')
    .select('*, akhbar_pages(*)')
    .eq('is_published', true)
    .order('edition_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const currentTitle = article.title || article.title;

  return (
    <>
      <div className="max-w-[1400px] mx-auto px-4 py-8" dir="ltr">
        <AdsTemplate size="leaderboard" className="mb-6" />
        
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          {/* Main Article Content */}
          <article className="w-full bg-white shadow-sm border border-gray-100 rounded-sm overflow-hidden">
            <div className="px-6 md:px-12 py-10">
              {/* Category Pill */}
              <div className="mb-6">
                <span className="inline-flex items-center px-4 py-1.5 bg-[#38BDF8] text-[#0B0F19] text-xs uppercase font-sans font-bold rounded-sm shadow-sm">
                   {categoryLabel}
                </span>
              </div>
              {/* Headline */}
              <h1 className="text-4xl md:text-5xl font-black text-[#0F172A] leading-tight mb-8 font-sans">
                {currentTitle}
              </h1>

              {/* Meta & Share */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-y border-slate-100 py-6 mb-8 bg-slate-50 -mx-6 md:-mx-12 px-6 md:px-12">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="text-base font-bold font-sans text-[#0F172A]">{article.author_name || 'Staff Reporter'}</span>
                    <span className="text-xs font-semibold font-sans text-slate-500 tracking-wider" suppressHydrationWarning>
                       {new Date(article.published_at || article.created_at).toLocaleDateString('en-US', { day:'numeric', month:'long', year:'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                    </span>
                  </div>
                </div>
                
                <ShareButtons title={currentTitle} />
              </div>

              {/* Hero Image */}
              <div className="w-full aspect-[21/9] bg-slate-100 mb-10 shadow-sm relative">
                {article.image_url ? (
                  <Image 
                    src={article.image_url} 
                    alt={currentTitle} 
                    fill 
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#38BDF8]/10 to-[#38BDF8]/5 flex items-center justify-center">
                    <span className="text-3xl font-sans font-black text-[#0F172A]/20 tracking-wider">NEXUS DAILY</span>
                  </div>
                )}
              </div>

              {/* Article Body */}
              <div className="max-w-3xl mx-auto prose prose-lg prose-p:font-sans prose-headings:font-sans prose-img:rounded-md prose-img:shadow-sm prose-a:text-[#38BDF8] max-w-none">
                <ContentBody article={article} />
              </div>
            </div>
          </article>

          {/* Right Sidebar */}
          <aside className="w-full flex flex-col gap-6">
            <AdsTemplate size="square" />
            
            <div className="sticky top-24 flex flex-col gap-6">
              <AkhbarSidebar edition={latestEdition} />
              <AdsTemplate size="skyscraper" />
            </div>
          </aside>
        </div>
      </div>


      {/* Related News Section */}
      {relatedArticles && relatedArticles.length > 0 && (
        <section className="bg-slate-50 py-20 px-6" dir="ltr">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <h3 className="text-3xl font-bold font-sans text-slate-900">Related News</h3>
            </div>
            <div className="flex overflow-x-auto gap-8 pb-8 no-scrollbar snap-x">
              {relatedArticles.map((rel: any) => (
                <div key={rel.id} className="min-w-[320px] md:min-w-[400px] snap-start">
                  <NewsCard article={rel} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
