import React from 'react';

export default function CategorySkeleton() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-8" dir="ltr">
      {/* Category Header Skeleton */}
      <div className="flex items-center gap-4 border-b-[3px] border-gray-200 mb-8 pb-3">
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
        <div className="w-[150px] h-8 bg-gray-200 rounded-sm animate-pulse" />
      </div>

      {/* Category Grid Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-white rounded-sm overflow-hidden flex flex-col border border-gray-100 shadow-sm animate-pulse">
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
        ))}
      </div>
    </div>
  );
}
