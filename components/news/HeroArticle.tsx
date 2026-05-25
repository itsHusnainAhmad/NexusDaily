import { Article } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export default function HeroArticle({ article }: { article: Article }) {
  const displayTitle = article.title || article.title;
  const displaySummary = article.summary || article.summary || '';
  
  return (
    <section className="max-w-7xl mx-auto px-6 py-8">
      <Link href={`/news/${article.slug}`} className="group relative overflow-hidden bg-[#ffffff] rounded-xl shadow-lg flex flex-col md:flex-row items-stretch border border-[#e2e8f0]">
        <div className="md:w-2/3 h-[400px] md:h-auto overflow-hidden relative">
          {article.image_url ? (
            <Image 
              src={article.image_url} 
              alt={displayTitle} 
              fill 
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              priority
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0F172A] to-[#020617] object-cover group-hover:scale-105 transition-transform duration-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0F172A]/10"></div>
        </div>
        <div className="md:w-1/3 p-10 flex flex-col justify-center gap-6">
          <span className="font-sans bg-[#0F172A] text-white px-4 py-1 self-start rounded-sm text-sm font-bold tracking-wider">
            TOP STORY
          </span>
          <h2 className="font-sans text-3xl md:text-4xl font-black text-[#0F172A] leading-tight">
            {displayTitle}
          </h2>
          <p className="font-sans text-[#475569] text-base leading-relaxed line-clamp-3">
            {displaySummary}
          </p>
          <button className="font-sans bg-[#0F172A] text-white py-3 px-8 rounded-sm self-start min-h-[48px] text-[16px] font-bold flex items-center gap-3 hover:bg-[#020617] transition-all">
            Read More
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </Link>
    </section>
  );
}
