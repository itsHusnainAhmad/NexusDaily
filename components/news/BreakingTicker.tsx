'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Article } from '@/types';

export default function BreakingTicker() {
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBreaking() {
      try {
        const res = await fetch('/api/news?limit=5');
        const data = await res.json();
        if (data.articles) {
          setNews(data.articles);
        }
      } catch (err) {
        console.error('Failed to fetch breaking news:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchBreaking();
  }, []);

  if (loading || news.length === 0) return null;

  return (
    <div className="bg-[#FF6900] border-t border-white/10 py-2 overflow-hidden" dir="ltr">
      <div className="max-w-[1400px] mx-auto px-4 flex items-center">
        {/* Label */}
        <div className="flex-shrink-0 bg-white text-[#FF6900] px-4 py-1 rounded-sm font-english text-lg font-black flex items-center gap-2 z-10 shadow-lg mr-3">
          <span className="material-symbols-outlined text-[20px] animate-pulse">campaign</span>
          <span>Breaking News</span>
        </div>

        {/* Marquee Container */}
        <div className="relative flex-1 overflow-hidden h-8">
          <div className="absolute whitespace-nowrap animate-marquee hover:[animation-play-state:paused] flex items-center h-full">
            {news.map((item, idx) => {
              const displayTitle = item.title || item.title;
              return (
                <Link 
                  key={item.id} 
                  href={`/news/${item.slug}`}
                  className="inline-flex items-center gap-4 text-white hover:text-[#ebb314] transition-colors"
                  title={displayTitle}
                >
                  <span className="font-english text-[18px] font-bold mx-8">{displayTitle}</span>
                  {idx < news.length - 1 && (
                    <span className="w-2 h-2 rounded-full bg-[#ebb314] opacity-50" />
                  )}
                </Link>
              );
            })}
            {/* Duplicate for seamless infinite scroll */}
            {news.map((item, idx) => {
              const displayTitle = item.title || item.title;
              return (
                <Link 
                  key={`${item.id}-dup`} 
                  href={`/news/${item.slug}`}
                  className="inline-flex items-center gap-4 text-white hover:text-[#ebb314] transition-colors"
                  title={displayTitle}
                >
                  <span className="font-english text-[18px] font-bold mx-8">{displayTitle}</span>
                  {idx < news.length - 1 && (
                    <span className="w-2 h-2 rounded-full bg-[#ebb314] opacity-50" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
      `}</style>
    </div>
  );
}

