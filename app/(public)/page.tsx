import { createClient } from '@/lib/supabase/admin';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
import HeroSlider from '@/components/news/HeroSlider';
import VideoGallery from '@/components/news/VideoGallery';
import LatestList from '@/components/news/LatestList';
import AkhbarSidebar from '@/components/news/AkhbarSidebar';
import AdsTemplate from '@/components/shared/AdsTemplate';

interface Article {
  id: string;
  slug: string;
  title: string;
  title?: string;
  summary?: string;
  summary?: string;
  image_url?: string;
  category: string;
  author_name: string;
  published_at?: string;
  created_at: string;
}

// ─── Category Block ───────────────────────────────────────────────────────────
interface CategoryBlockProps { title: string; articles: Article[]; color?: string; }

function CategoryBlock({ title, articles, color = '#FF6900' }: CategoryBlockProps) {
  if (!articles.length) return null;
  const [main, ...rest] = articles;
  const mainTitle = main.title || main.title;
  const mainSummary = main.summary || main.summary;

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between border-b-[3px] mb-5 pb-2" style={{ borderColor: color }}>
        <h2 className="font-english text-[28px] font-bold text-gray-900">{title}</h2>
        <Link href={`/category/${articles[0]?.category}`}
          className="font-english text-base text-gray-500 hover:text-[#FF6900] transition-colors">
          View More &rarr;
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-2 md:col-span-2 group flex flex-col">
          <Link href={`/news/${main.slug}`} className="block">
            <div className={`relative aspect-[16/9] overflow-hidden ${main.image_url ? 'bg-gray-200' : 'bg-[#fef9f1]'} shadow-sm border border-gray-100`}>
              <img src={main.image_url || '/logo.png'} alt={mainTitle}
                className={`w-full h-full ${main.image_url ? 'object-cover group-hover:scale-105 transition-transform duration-500' : 'object-contain p-12 opacity-60'}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute bottom-0 right-0 left-0 p-4">
                <h3 className="font-english text-[22px] font-bold text-white leading-tight mb-2">{mainTitle}</h3>
                <div className="flex items-center gap-3 text-white/90 text-sm font-english">
                  <span className="font-english bg-[#ebb314] text-black px-2 py-0.5 text-xs font-bold rounded-sm uppercase tracking-wider">{title}</span>
                  <span className="font-english font-black text-white">{main.author_name}</span>
                  <span className="opacity-40">|</span>
                  <span className="font-english text-[11px] font-black tracking-wider uppercase opacity-90">{new Date(main.published_at || main.created_at).toLocaleTimeString('en-PK', {day:'numeric', month:'short', hour: '2-digit', minute: '2-digit', hour12: true}).replace(',', ' |')}</span>
                </div>
              </div>
            </div>
          </Link>
          <p className="font-english text-base text-gray-600 mt-2 line-clamp-2 leading-[1.8]">{mainSummary}</p>
        </div>
        {rest.slice(0, 2).map((art) => {
          const restTitle = art.title || art.title;
          return (
            <Link key={art.id} href={`/news/${art.slug}`} className="group flex flex-col">
              <div className={`relative aspect-[4/3] overflow-hidden ${art.image_url ? 'bg-gray-200' : 'bg-[#fef9f1]'} mb-3 shadow-sm border border-gray-100`}>
                <img src={art.image_url || '/logo.png'} alt={restTitle}
                  className={`w-full h-full ${art.image_url ? 'object-cover group-hover:scale-105 transition-transform duration-300' : 'object-contain p-6 opacity-60'}`} />
                <div className="absolute top-2 right-2 bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest font-english">
                  {title}
                </div>
              </div>
              <h4 className="font-english text-[19px] font-bold leading-[1.5] text-gray-900 group-hover:text-[#FF6900] transition-colors mb-2">
                {restTitle}
              </h4>
              <div className="mt-auto flex items-center justify-between text-gray-500 text-[10px] border-t border-gray-100 pt-2 font-bold">
                 <span className="font-english font-black text-[#FF6900]">{art.author_name}</span>
                 <span className="font-english uppercase opacity-70">{new Date(art.published_at || art.created_at).toLocaleTimeString('en-PK', {day:'numeric', month:'short', hour: '2-digit', minute: '2-digit', hour12: true}).replace(',', ' |')}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ─── Homepage ─────────────────────────────────────────────────────────────────
export default async function HomePage() {
  const supabase = createClient();

  const { data: dbCategories } = await supabase
    .from('categories')
    .select('*')
    .is('deleted_at', null)
    .order('sort_order', { ascending: true });

  const { data: allArticles } = await supabase
    .from('articles')
    .select('id, slug, title, title, summary, summary, image_url, category, author_name, published_at, created_at')
    .eq('status', 'published')
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(100);

  const articles = (allArticles || []) as Article[];

  const byCategory: Record<string, Article[]> = {};
  for (const art of articles) {
    if (!byCategory[art.category]) byCategory[art.category] = [];
    if (byCategory[art.category].length < 4) byCategory[art.category].push(art);
  }

  const featured = articles.filter((a) => a.image_url).slice(0, 5);
  const latest   = articles.slice(0, 15);
  const topStory = articles.slice(0, 8);

  // Pick top 3 categories that actually have articles
  const activeCategories = (dbCategories || [])
    .filter((cat: any) => byCategory[cat.slug] && byCategory[cat.slug].length > 0)
    .slice(0, 3);

  // Fetch latest edition with pages for the sidebar
  const { data: latestEdition } = await supabase
    .from('akhbar_editions')
    .select('*, akhbar_pages(*)')
    .eq('is_published', true)
    .order('edition_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 w-full" dir="ltr">

      {/* ── Top Leaderboard Ad ─────────────────────── */}
      <div className="mb-6">
        <AdsTemplate size="leaderboard" />
      </div>

      {/* ── Hero Slider + Sidebars ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px_250px] gap-5 mb-10">
        <div className="relative w-full aspect-[16/9] overflow-hidden shadow-lg border border-gray-100">
          <HeroSlider articles={featured} />
        </div>

        <div className="hidden lg:block relative h-full">
          <div className="absolute inset-0 overflow-hidden">
            <LatestList articles={latest} />
          </div>
        </div>

        <div className="hidden lg:block relative h-full">
          <div className="absolute inset-0 overflow-hidden">
            <AkhbarSidebar edition={latestEdition} />
          </div>
        </div>
      </div>

      {/* ── Top Stories Grid ────────── */}
      {articles.length === 0 ? (
        <div className="mb-10">
          <div className="flex items-center justify-between border-b-[3px] border-[#FF6900] mb-5 pb-2">
            <h2 className="font-english text-[28px] font-bold text-gray-900">Top Stories</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
             {[...Array(4)].map((_, i) => (
               <div key={i} className="flex flex-col">
                 <div className="aspect-[4/3] w-full bg-gray-200 animate-pulse rounded-sm mb-2" />
                 <div className="w-full h-4 bg-gray-200 animate-pulse rounded-sm mb-2" />
                 <div className="w-4/5 h-4 bg-gray-200 animate-pulse rounded-sm mb-2" />
                 <div className="mt-auto flex justify-between border-t border-gray-100 pt-2">
                    <div className="w-1/3 h-3 bg-gray-100 animate-pulse rounded-sm" />
                    <div className="w-1/4 h-3 bg-gray-100 animate-pulse rounded-sm" />
                 </div>
               </div>
             ))}
          </div>
        </div>
      ) : topStory.length > 0 ? (
        <div className="mb-10">
          <div className="flex items-center justify-between border-b-[3px] border-[#FF6900] mb-5 pb-2">
            <h2 className="font-english text-[28px] font-bold text-gray-900">Top Stories</h2>
            <Link href="/" className="font-english text-base text-gray-500 hover:text-[#FF6900]">View More &rarr;</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {topStory.slice(0, 8).map((art) => {
              const catObj = (dbCategories || []).find((c: any) => c.slug === art.category);
              const displayTitle = art.title || art.title;
              const displayCat = catObj?.label || catObj?.name || catObj?.label || art.category;
              return (
              <Link key={art.id} href={`/news/${art.slug}`} className="group flex flex-col">
                <div className={`relative aspect-[4/3] overflow-hidden ${art.image_url ? 'bg-gray-200' : 'bg-[#fef9f1]'} mb-2 shadow-sm border border-gray-100`}>
                  <img
                    src={art.image_url || '/logo.png'}
                    alt={displayTitle}
                    className={`w-full h-full ${art.image_url ? 'object-cover group-hover:scale-105' : 'object-contain p-6 opacity-60'} transition-transform duration-300`}
                  />
                  <div className="absolute top-2 right-2 bg-[#FF6900] text-white text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest font-english">
                    {displayCat}
                  </div>
                </div>
                <h5 className="font-english text-[17px] font-bold leading-[1.4] text-gray-900 group-hover:text-[#FF6900] transition-colors line-clamp-2 mb-2">
                  {displayTitle}
                </h5>
                <div className="mt-auto flex items-center justify-between text-gray-500 text-[9px] border-t border-gray-100 pt-2 font-black">
                   <span className="font-english text-[#FF6900] text-[11px]">{art.author_name}</span>
                   <span className="font-english uppercase opacity-70">{new Date(art.published_at || art.created_at).toLocaleTimeString('en-PK', {day:'numeric', month:'short', hour: '2-digit', minute: '2-digit', hour12: true}).replace(',', ' |')}</span>
                </div>
              </Link>
            ); })}
          </div>
        </div>
      ) : null}

      {/* -- Mid Page Ad ---------- */}
      <div className="mb-10">
        <AdsTemplate position="category_mid" size="leaderboard" />
      </div>

      {/* -- Category Sections + Sidebar Ad ----------- */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_250px] gap-8">
        {/* Main categories */}
        <div>
          {articles.length === 0 ? (
            <>
              {[1, 2].map(skeletonBlock => (
                <div className="mb-10" key={skeletonBlock}>
                  <div className="flex items-center justify-between border-b-[3px] border-gray-300 mb-5 pb-2">
                    <div className="w-32 h-8 bg-gray-200 animate-pulse rounded-sm"></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                     {[...Array(4)].map((_, i) => (
                       <div key={i} className={`flex flex-col ${i === 0 ? 'lg:col-span-2 md:col-span-2' : ''}`}>
                         <div className={`w-full ${i === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'} bg-gray-200 animate-pulse rounded-sm mb-3`} />
                         <div className="w-3/4 h-5 bg-gray-200 animate-pulse rounded-sm mb-2" />
                         <div className="w-full h-4 bg-gray-100 animate-pulse rounded-sm" />
                         {i === 0 && <div className="w-5/6 h-4 bg-gray-100 animate-pulse rounded-sm mt-2" />}
                       </div>
                     ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {activeCategories.map((cat: any, index: number) => {
                const displayCatTitle = cat.label || cat.name || cat.label || cat.name || cat.slug;
                return (
                  <div key={cat.id}>
                    <CategoryBlock 
                      title={displayCatTitle} 
                      articles={byCategory[cat.slug] || []} 
                      color={cat.color || '#FF6900'} 
                    />
                    {index === 0 && (
                      <div className="my-10">
                        <AdsTemplate position="category_mid" size="leaderboard" />
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Left Sidebar (Empty space resolution) */}
        <div className="flex flex-col gap-6 sticky top-24 h-fit">
          <AdsTemplate size="square" />
          {/* TOWER AD: Filling that empty left space perfectly */}
          <AdsTemplate size="tower" />
        </div>
      </div>

      {/* -- YouTube Video Gallery -------------------- */}
      <div className="mt-10">
        <VideoGallery />
      </div>

      {/* -- Bottom Leaderboard Ad -------------------- */}
      <div className="my-8">
        <AdsTemplate position="footer_banner" size="leaderboard" />
      </div>

      {/* -- Subscribe CTA ---------------------------- */}
      <div className="w-full bg-[#FF6900] py-10 px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-english text-3xl text-white font-bold">Nexus Daily Newsletter</h3>
          <p className="font-english text-xl text-white/80 mt-1">Get Sahiwal's latest updates delivered directly to your WhatsApp</p>
        </div>
        <Link href="/subscribe"
          className="bg-white text-[#FF6900] font-english text-xl px-8 py-3 font-bold hover:bg-[#fef9f1] transition-colors shadow-md">
          Subscribe Now
        </Link>
      </div>

    </div>
  );
}

