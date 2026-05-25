import { createClient } from '@/lib/supabase/admin';
import { Metadata } from 'next';
import Link from 'next/link';
import AdsTemplate from '@/components/shared/AdsTemplate';
import MastheadTemplate from '@/components/shared/MastheadTemplate';
import AkhbarSidebar from '@/components/news/AkhbarSidebar';
import PublicPagination from '@/components/shared/PublicPagination';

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

const FALLBACK_COLORS = ['#FF6900','#1a5fa0','#b91c1c','#16a34a','#0891b2','#4f46e5','#d97706'];
const PAGE_SIZE = 12;

function getCatColor(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createClient();
  const { data: catData } = await supabase
    .from('categories').select('name, name').eq('slug', slug).maybeSingle();
  const label = catData?.name || catData?.name || slug;
  return {
    title: `${label} | Nexus Daily`,
    description: `Read the latest news in the ${label} category on Nexus Daily.`,
  };
}

export default async function CategoryPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ slug: string }>,
  searchParams: Promise<{ date?: string; page?: string }>
}) {
  const { slug } = await params;
  const { date, page: pageStr } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageStr || '1'));
  const from = (currentPage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = createClient();

  // Fetch category label from DB
  const { data: catData } = await supabase
    .from('categories')
    .select('id, name, name, label, label, slug')
    .eq('slug', slug)
    .maybeSingle();

  const catLabel = catData?.name || catData?.label || catData?.name || slug;
  const catColor = getCatColor(slug);

  let targetSlugs = [slug];
  if (catData?.id) {
    const { data: subs } = await supabase
      .from('categories')
      .select('slug')
      .eq('parent_id', catData.id);
      
    if (subs && subs.length > 0) {
      targetSlugs.push(...subs.map((s: any) => s.slug));
    }
  }

  // Build base query
  let baseQuery = supabase
    .from('articles')
    .select('id, slug, title, title, summary, summary, image_url, category, author_name, published_at, created_at', { count: 'exact' })
    .in('category', targetSlugs)
    .eq('status', 'published')
    .is('deleted_at', null)
    .order('published_at', { ascending: false });

  // Apply optional date filter
  if (date) {
    baseQuery = baseQuery
      .gte('published_at', `${date}T00:00:00Z`)
      .lte('published_at', `${date}T23:59:59Z`);
  }

  const { data: articles, count } = await baseQuery.range(from, to);

  // Fetch latest edition for sidebar
  const { data: latestEdition } = await supabase
    .from('akhbar_editions')
    .select('*, akhbar_pages(*)')
    .eq('is_published', true)
    .order('edition_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const list = (articles || []) as Article[];
  const totalPages = Math.ceil((count || 0) / PAGE_SIZE);
  const activeDate = date || new Date().toISOString().split('T')[0];

  // Build URL for pagination (preserve date filter if active)
  const paginationBase = date
    ? `/category/${slug}?date=${date}&page=`
    : `/category/${slug}?page=`;

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8" dir="ltr">
      {/* Top Ad */}
      <div className="mb-8">
        <AdsTemplate size="leaderboard" />
      </div>

      {/* Masthead */}
      <MastheadTemplate 
        selectedDate={activeDate} 
        baseUrl={`/category/${slug}`}
        subtitle={`${catLabel} Edition`}
        subtitleColor={catColor}
      />

      {/* Active date filter banner */}
      {date && (
        <div className="mb-8 flex items-center justify-between bg-gray-50 border border-gray-200 p-4 rounded-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FF6900] animate-pulse" />
            <span className="font-english text-lg text-gray-700">
              News by Date: <span className="font-bold">{date}</span>
            </span>
          </div>
          <Link href={`/category/${slug}`} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-1 rounded-sm text-sm font-english transition-colors">
            Clear Filter ✕
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
        {/* Main Content */}
        <div className="flex flex-col gap-8">
          {list.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {list.map((art) => {
                  const displayTitle = art.title || art.title;
                  const displaySummary = art.summary || art.summary;
                  return (
                    <div key={art.id} className="group flex flex-col bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow rounded-sm overflow-hidden">
                      <Link href={`/news/${art.slug}`} className={`block aspect-[16/10] overflow-hidden ${art.image_url ? 'bg-gray-100' : 'bg-[#fef9f1]'}`}>
                        <img 
                          src={art.image_url || '/logo.png'} 
                          alt={displayTitle}
                          className={`w-full h-full ${art.image_url ? 'object-cover group-hover:scale-105 transition-transform duration-500' : 'object-contain p-8 opacity-60'}`}
                        />
                      </Link>
                      <div className="p-5 flex flex-col flex-1">
                        <h2 className="font-english text-[20px] font-bold leading-tight text-gray-900 group-hover:text-[#FF6900] transition-colors mb-3 line-clamp-2">
                          <Link href={`/news/${art.slug}`}>{displayTitle}</Link>
                        </h2>
                        <p className="font-english text-base text-gray-600 line-clamp-3 leading-[1.6] mb-4">
                          {displaySummary}
                        </p>
                        <div className="mt-auto pt-4 border-t border-gray-50 flex flex-col gap-2">
                          <span className="font-english font-bold text-[#FF6900]">{art.author_name}</span>
                          <div className="flex items-center justify-between text-[10px] text-gray-400 font-english uppercase tracking-widest">
                            <span>{new Date(art.published_at || art.created_at).toLocaleTimeString('en-PK', { day:'numeric', month:'short', year:'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                            <span className="bg-gray-100 px-2 py-0.5 rounded">{catLabel}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-12 py-4 border-t border-gray-100" dir="ltr">
                  {/* Prev */}
                  {currentPage > 1 ? (
                    <Link href={`${paginationBase}${currentPage - 1}`} className="w-10 h-10 flex items-center justify-center text-[#FF6900] hover:bg-[#FF6900]/5 rounded-full transition-all">
                      <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </Link>
                  ) : (
                    <span className="w-10 h-10 flex items-center justify-center opacity-20">
                      <span className="material-symbols-outlined font-bold">arrow_back</span>
                    </span>
                  )}

                  {/* Page numbers */}
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      let page: number;
                      if (totalPages <= 7) {
                        page = i + 1;
                      } else if (currentPage <= 4) {
                        page = i + 1;
                      } else if (currentPage >= totalPages - 3) {
                        page = totalPages - 6 + i;
                      } else {
                        page = currentPage - 3 + i;
                      }
                      return (
                        <Link
                          key={page}
                          href={`${paginationBase}${page}`}
                          className={`w-10 h-10 rounded-full font-english font-black text-sm flex items-center justify-center transition-all hover:bg-gray-50 active:scale-95 ${
                            currentPage === page ? 'bg-[#FF6900] text-white shadow-md' : 'text-[#5a403c]'
                          }`}
                        >
                          {page}
                        </Link>
                      );
                    })}
                  </div>

                  {/* Next */}
                  {currentPage < totalPages ? (
                    <Link href={`${paginationBase}${currentPage + 1}`} className="w-10 h-10 flex items-center justify-center text-[#FF6900] hover:bg-[#FF6900]/5 rounded-full transition-all">
                      <span className="material-symbols-outlined font-bold">arrow_forward</span>
                    </Link>
                  ) : (
                    <span className="w-10 h-10 flex items-center justify-center opacity-20">
                      <span className="material-symbols-outlined font-bold">arrow_forward</span>
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-40 text-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              <div className="text-6xl mb-6 opacity-20">📂</div>
              <h2 className="font-english text-3xl text-gray-400 font-bold mb-2">No articles available in this category</h2>
              <p className="font-english text-gray-400">Please check back later for updates.</p>
              <Link href="/" className="inline-block mt-8 bg-[#FF6900] text-white px-8 py-3 font-english text-xl hover:bg-[#D35400] transition-colors">
                Back to Homepage
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          <div className="sticky top-24 flex flex-col gap-6">
            <AkhbarSidebar edition={latestEdition} />
            {list.length > 2 && (
              <>
                <AdsTemplate size="square" />
                <AdsTemplate size="tower" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer Banner Ad */}
      <div className="mt-12 border-t border-gray-100 pt-8">
        <AdsTemplate size="leaderboard" />
      </div>
    </div>
  );
}

