'use client';
import Link from 'next/link';

interface Article {
  id: string;
  slug: string;
  title: string;
  title?: string;
  image_url?: string;
  category: string;
  author_name: string;
  published_at?: string;
  created_at: string;
}

export default function LatestList({ articles }: { articles: Article[] }) {
  return (
    <div className="bg-white border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden" suppressHydrationWarning>
      <div className="bg-[#FF6900] px-4 py-2 flex-shrink-0" suppressHydrationWarning>
        <h3 className="font-english text-[18px] text-white font-bold leading-none">Latest News</h3>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col divide-y divide-gray-100 p-1">
        {articles.length === 0 ? (
           [...Array(6)].map((_, i) => (
              <div key={i} className="flex gap-3 p-3">
                <div className="w-[88px] h-[66px] flex-shrink-0 bg-gray-200 animate-pulse rounded-sm"></div>
                <div className="flex-1 flex flex-col gap-2 justify-center">
                  <div className="w-full h-3 bg-gray-200 animate-pulse rounded-sm"></div>
                  <div className="w-2/3 h-3 bg-gray-200 animate-pulse rounded-sm"></div>
                </div>
              </div>
            ))
        ) : (
          articles.slice(0, 15).map((art) => {
            const displayTitle = art.title || art.title;
            return (
              <div key={art.id} className="flex gap-3 p-3 group hover:bg-[#fef9f1] transition-colors" suppressHydrationWarning>
                <div className="w-[88px] h-[66px] flex-shrink-0 overflow-hidden bg-[#fef9f1]">
                  <Link href={`/news/${art.slug}`}>
                    <img
                       src={art.image_url || '/logo.png'}
                       alt={displayTitle}
                       className={`w-full h-full ${art.image_url ? 'object-cover group-hover:scale-105' : 'object-contain p-2 opacity-60 group-hover:opacity-100'} transition-all duration-300`}
                    />
                  </Link>
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/news/${art.slug}`}>
                    <h5 className="font-english text-[17px] leading-[1.4] text-gray-800 group-hover:text-[#FF6900] font-bold transition-colors line-clamp-2">
                      {displayTitle}
                    </h5>
                  </Link>
                  <div className="flex items-center gap-2 mt-1 whitespace-nowrap">
                    <span className="font-english text-[#FF6900] text-[10px] font-black">{art.author_name}</span>
                    <span className="text-[10px] text-gray-400 font-english font-black opacity-80 uppercase">
                      {new Date(art.published_at || art.created_at).toLocaleTimeString('en-PK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }).replace(',', ' |')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

