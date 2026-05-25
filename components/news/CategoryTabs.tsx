'use client';
import { CATEGORY_LABELS_EN, Category } from '@/types';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function CategoryTabs() {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('cat') || 'all';

  const categories = ['all', ...Object.keys(CATEGORY_LABELS_EN)] as (Category | 'all')[];

  return (
    <nav className="w-full bg-[#fef9f1] py-6 sticky top-[96px] z-40">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const labelEn = cat === 'all' ? 'All News' : CATEGORY_LABELS_EN[cat as Category];

            return (
              <Link
                key={cat}
                href={`/?cat=${cat}`}
                className={`text-center font-english text-lg px-8 py-3 rounded-lg min-w-[120px] transition-colors font-bold ${
                  isActive 
                    ? 'bg-[#FF6900] text-white shadow-sm' 
                    : 'bg-[#ece8e0] text-[#1d1c17] hover:bg-[#e7e2da]'
                }`}
              >
                {labelEn}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
