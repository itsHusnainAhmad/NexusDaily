import React from 'react';

/**
 * [SkeletonCard] — A placeholder for the NewsCard component.
 */
function SkeletonCard() {
  return (
    <div className="bg-white rounded-sm overflow-hidden flex flex-col border border-gray-100 shadow-sm animate-pulse">
      <div className="aspect-[16/10] bg-gray-200" />
      <div className="p-5 flex flex-col gap-4">
        <div className="h-6 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-100 rounded w-full" />
        <div className="h-4 bg-gray-100 rounded w-5/6" />
        <div className="mt-4 flex items-center justify-between pt-4 border-t border-gray-50">
          <div className="h-4 bg-gray-200 rounded w-1/3" />
          <div className="h-3 bg-gray-100 rounded w-1/4" />
        </div>
      </div>
    </div>
  );
}

/**
 * [MainLoadingSkeleton] — Global Loading State (Sekeyation DOM)
 * This shows during data fetching on the homepage and news detail.
 */
export default function MainLoadingSkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8" dir="ltr">
      {/* Top Banner Skeleton */}
      <div className="w-full h-24 bg-gray-200 rounded-sm mb-10 animate-pulse" />

      {/* Hero Section Skeleton (Detailed) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px_250px] gap-5 mb-10">
        {/* Main Hero Slider Area */}
        <div className="aspect-[16/9] bg-gray-200 rounded-sm animate-pulse relative overflow-hidden">
             <div className="absolute inset-0 flex items-center justify-center opacity-20">
               <span className="font-english text-[40px] font-bold text-gray-400">NEXUS DAILY</span>
             </div>
        </div>

        {/* Taza Tareen (Latest News) Area Skeleton */}
        <div className="hidden lg:flex flex-col gap-4 border border-gray-100 p-2 shadow-sm">
           <div className="w-full h-10 bg-[#FF6900]/10 rounded-sm animate-pulse mb-2"></div>
           {[...Array(5)].map((_, i) => (
             <div key={i} className="flex gap-2 items-center border-b border-gray-100 pb-2">
                <div className="flex-1 flex flex-col gap-2">
                   <div className="w-full h-3 bg-gray-200 animate-pulse rounded-sm"></div>
                   <div className="w-3/4 h-3 bg-gray-200 animate-pulse rounded-sm"></div>
                </div>
                <div className="w-16 h-12 bg-gray-200 animate-pulse rounded-sm flex-shrink-0"></div>
             </div>
           ))}
        </div>

        {/* Akhbar Sidebar Area Skeleton */}
        <div className="hidden lg:block border border-gray-100 p-2 shadow-sm">
           <div className="w-full h-12 bg-[#FF6900]/20 rounded-sm animate-pulse mb-3"></div>
           <div className="w-full aspect-[1/1.4] bg-gray-200 animate-pulse rounded-sm"></div>
        </div>
      </div>

      {/* Categories Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>

      {/* Custom Shimmer Animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      ` }} />
    </div>
  );
}
