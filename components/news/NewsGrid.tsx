'use client';
import { Article } from '@/types';
import NewsCard from './NewsCard';

export default function NewsGrid({ articles }: { articles: Article[] }) {
  return (
    <section className="max-w-7xl mx-auto px-6 py-12" dir="ltr">
      <div className="flex items-center gap-4 mb-10">
        <div className="h-10 w-2 bg-[#FF6900]"></div>
        <h3 className="font-english text-3xl font-black tracking-tight uppercase">Today's Top Stories</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}
