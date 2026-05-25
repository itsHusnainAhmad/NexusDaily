'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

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

export default function HeroSlider({ articles }: { articles: Article[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (articles.length < 2) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % articles.length), 5000);
    return () => clearInterval(t);
  }, [articles.length]);

  if (!articles.length) {
    return (
      <div className="aspect-[16/9] bg-gray-200 animate-pulse relative overflow-hidden flex items-center justify-center">
         <div className="absolute inset-0 flex flex-col justify-end p-5 md:p-8 bg-gradient-to-t from-black/20 to-transparent">
             <div className="w-[85%] h-8 bg-black/10 rounded-sm mb-4"></div>
             <div className="w-[60%] h-8 bg-black/10 rounded-sm mb-6"></div>
             <div className="flex gap-4">
                 <div className="w-16 h-5 bg-black/10 rounded-sm"></div>
                 <div className="w-24 h-5 bg-black/10 rounded-sm"></div>
             </div>
         </div>
         <div className="absolute inset-0 flex items-center justify-center opacity-20">
           <span className="font-english text-[40px] font-bold text-gray-400">Nexus Daily</span>
         </div>
      </div>
    );
  }

  const art = articles[current];
  const displayTitle = art.title || art.title;
  const displaySummary = art.summary || art.summary;

  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-gray-900 group shadow-lg" dir="ltr" suppressHydrationWarning>
      {/* Slide images */}
      {articles.map((a, i) => {
        const titleText = a.title || a.title;
        return (
          <Link 
            key={a.id} 
            href={`/news/${a.slug}`}
            className={`absolute inset-0 block transition-opacity duration-700 ${i === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
          >
            <img
              src={a.image_url || '/logo.png'}
              alt={titleText}
              className={`w-full h-full ${a.image_url ? 'object-cover' : 'object-contain p-20 bg-[#fef9f1] opacity-70'}`}
            />
          </Link>
        );
      })}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none z-20" suppressHydrationWarning />

      {/* Dynamic Category badge */}
      <div className="absolute top-4 left-4 bg-[#ebb314] text-black font-english text-base font-black px-4 py-1.5 shadow-xl rounded-sm z-30 pointer-events-none" suppressHydrationWarning>
        Breaking News
      </div>

      {/* Text */}
      <div className="absolute bottom-0 right-0 left-0 p-5 md:p-8 z-30" suppressHydrationWarning>
        <Link href={`/news/${art.slug}`}>
          <h2 className="font-english text-[24px] md:text-[36px] font-black text-white leading-tight hover:text-[#ebb314] transition-colors line-clamp-2 mb-3">
            {displayTitle}
          </h2>
        </Link>
        
        {/* Quick Meta Row */}
        <div className="flex items-center gap-4 text-white/90 font-english mb-4">
           <span 
             className="text-white px-3 py-0.5 text-sm font-bold rounded-sm uppercase tracking-widest shadow-sm"
             style={{ 
               backgroundColor: 
                 art.category === 'politics' ? '#FF6900' : 
                 art.category === 'sports' ? '#1a5fa0' : 
                 art.category === 'business' ? '#166534' : '#333' 
             }}
           >
             {art.category === 'politics' ? 'Politics' : 
              art.category === 'sports' ? 'Sports' : 
              art.category === 'business' ? 'Business' : art.category}
           </span>
           <span className="font-black text-white text-lg">{art.author_name}</span>
           <span className="opacity-40">|</span>
           <span className="font-english text-[12px] font-black tracking-widest uppercase opacity-80">
             {new Date(art.published_at || art.created_at).toLocaleTimeString('en-PK', {day:'numeric', month:'short', hour: '2-digit', minute: '2-digit', hour12: true}).replace(',', ' |')}
           </span>
        </div>
        {displaySummary && (
          <p className="font-english text-base text-white/75 mt-2 line-clamp-2 leading-[1.8] hidden md:block">
            {displaySummary}
          </p>
        )}

        {/* Dots */}
        <div className="flex flex-row gap-2 mt-4" suppressHydrationWarning>
          {articles.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === current ? 'bg-[#FF6900] scale-125' : 'bg-white/50 hover:bg-white'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Prev / Next arrows */}
      <button
        onClick={() => setCurrent((c) => (c - 1 + articles.length) % articles.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-[#FF6900] text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 z-40 font-bold"
        aria-label="Previous"
      >
        ‹
      </button>
      <button
        onClick={() => setCurrent((c) => (c + 1) % articles.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-[#FF6900] text-white flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 z-40 font-bold"
        aria-label="Next"
      >
        ›
      </button>

      {/* Thumbnail strip at bottom */}
      <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-[#111] flex overflow-x-auto group-hover:translate-y-0 transition-transform duration-300 ease-in-out z-40" suppressHydrationWarning>
        {articles.map((a, i) => (
          <button
            key={a.id}
            onClick={() => setCurrent(i)}
            className={`flex-shrink-0 w-[80px] h-[50px] border-b-2 transition-colors ${i === current ? 'border-[#FF6900]' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={a.image_url || '/logo.png'} alt="" className={`w-full h-full ${a.image_url ? 'object-cover' : 'object-contain bg-[#fef9f1] p-1'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

