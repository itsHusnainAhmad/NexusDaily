import Link from "next/link";
import { createClient } from '@/lib/supabase/admin';

export default async function BreakingTicker() {
  const supabase = createClient();

  // Try breaking news first
  let { data: articles } = await supabase
    .from('articles')
    .select('slug, title, title')
    .eq('status', 'published')
    .eq('is_breaking', true)
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .limit(8);

  // Fallback to latest published if no breaking articles
  if (!articles || articles.length === 0) {
    const { data: fallback } = await supabase
      .from('articles')
      .select('slug, title, title')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('published_at', { ascending: false })
      .limit(8);
    articles = fallback;
  }

  const items = articles?.length
    ? articles
    : [{ slug: '#', title: 'Welcome to Nexus Daily — Stay with us for the latest updates', title: 'Nexus Daily' }];

  return (
    <div className="w-full bg-white max-w-[1400px] mx-auto pt-5 px-4">
      <div className="w-full flex border border-[#FF6900] overflow-hidden h-[50px]" dir="ltr">

        {/* Label pill */}
        <div className="bg-[#FF6900] text-white px-5 flex items-center justify-center font-english text-[14px] font-bold tracking-wider uppercase whitespace-nowrap z-40 flex-shrink-0 min-w-[130px] relative">
          <span className="absolute right-[-10px] top-1/2 -translate-y-1/2 w-0 h-0
            border-t-[8px] border-t-transparent
            border-b-[8px] border-b-transparent
            border-l-[10px] border-l-[#FF6900] hidden sm:block" />
          Breaking
        </div>

        {/* Scrolling strip */}
        <div className="flex-1 overflow-hidden bg-white flex items-center group/ticker" dir="ltr">
          <div className="ticker-inner group-hover/ticker:pause-animation relative z-20">
            {[...items, ...items].map((article, i) => {
              const displayTitle = article.title || article.title;
              return (
                <span key={i} className="ticker-piece relative z-30 pointer-events-auto">
                  <span className="diamond">◆</span>
                  {article.slug && article.slug !== '#' ? (
                    <Link
                      href={`/news/${article.slug}`}
                      className="font-english text-[15px] font-medium text-gray-800 hover:text-[#FF6900] transition-colors relative z-40"
                    >
                      {displayTitle}
                    </Link>
                  ) : (
                    <span className="font-english text-[15px] font-medium text-gray-800 cursor-default relative z-40">
                      {displayTitle}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .ticker-inner {
          display: inline-flex;
          align-items: center;
          white-space: nowrap;
          padding-left: ${articles?.length ? '60px' : '0'};
          animation: scrollTicker ${articles?.length ? '55s' : '15s'} linear infinite;
          will-change: transform;
          min-width: ${articles?.length ? 'none' : '100%'};
        }
        .pause-animation {
          animation-play-state: paused !important;
        }
        .ticker-piece {
          display: inline-flex;
          align-items: center;
          gap: 0;
          flex-shrink: 0;
          padding: 0 12px;
          position: relative;
        }
        .diamond {
          color: #FF6900;
          font-size: 10px;
          margin-left: 12px;
          margin-right: 12px;
          flex-shrink: 0;
        }

        @keyframes scrollTicker {
          0%   { transform: translateX(${articles?.length ? '0%' : '100vw'}); }
          100% { transform: translateX(${articles?.length ? '-50%' : '-100%'}); }
        }
      `}</style>
    </div>
  );
}

