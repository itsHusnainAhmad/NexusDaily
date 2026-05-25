'use client';
import { Article, CATEGORY_LABELS_EN } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export default function NewsCard({ article }: { article: Article }) {
  const displayTitle = article.title || article.title;
  
  return (
    <Link href={`/news/${article.slug}`} className="bg-[#ffffff] rounded-lg overflow-hidden flex flex-col hover:-translate-y-1 transition-transform duration-200 group shadow-sm hover:shadow-md border border-[#e2e8f0]">
      <div className="relative h-48 overflow-hidden bg-slate-50">
        {article.image_url ? (
          <Image 
            src={article.image_url} 
            alt={displayTitle}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/10 to-[#0F172A]/5 flex items-center justify-center">
             <span className="text-3xl font-sans font-black tracking-widest text-[#0F172A]/20">NEXUS</span>
          </div>
        )}
        <span className="absolute top-4 left-4 font-sans bg-[#0F172A] text-white px-3 py-1 rounded-sm text-xs font-bold shadow-sm tracking-wider">
          {CATEGORY_LABELS_EN[article.category] || article.category}
        </span>
      </div>
      
      <div className="p-6 flex flex-col gap-4 flex-1">
        <h4 className="font-sans text-xl font-bold group-hover:text-[#FF6900] transition-colors leading-snug text-slate-800">
          {displayTitle}
        </h4>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-slate-600 font-sans font-bold text-sm">
            <span className="material-symbols-outlined text-sm">edit</span>
            <span>{article.author_name || 'Nexus Daily'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-[10px] font-english uppercase tracking-widest bg-slate-100 px-2 py-1 rounded-sm">
            <span suppressHydrationWarning>{new Date(article.published_at || article.created_at).toLocaleTimeString('en-PK', { day:'numeric', month:'short', year:'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
          </div>
        </div>
        <button className="mt-4 font-sans border-2 border-slate-200 text-slate-700 py-2.5 px-6 rounded-md text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#0F172A] hover:text-white hover:border-[#0F172A] transition-all">
          Read Article
        </button>
      </div>
    </Link>
  );
}
