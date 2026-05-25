import React from 'react';

export default function ArticleSkeleton() {
  return (
    <div className="max-w-[1000px] mx-auto px-4 py-8" dir="ltr">
      {/* Breadcrumb Skeleton */}
      <div className="w-[150px] h-4 bg-gray-200 rounded-sm mb-6 animate-pulse" />

      {/* Title Skeleton */}
      <div className="w-[85%] h-10 bg-gray-200 rounded-sm mb-4 animate-pulse" />
      <div className="w-[60%] h-10 bg-gray-200 rounded-sm mb-6 animate-pulse" />

      {/* Meta Date/Share Skeleton */}
      <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-8">
        <div className="w-[120px] h-4 bg-gray-100 rounded-sm animate-pulse" />
        <div className="w-[180px] h-8 bg-gray-100 rounded-sm animate-pulse" />
      </div>

      {/* Main Image Skeleton */}
      <div className="w-full aspect-[16/9] bg-gray-200 rounded-sm animate-pulse mb-8 relative overflow-hidden">
         {/* Fake logo water mark */}
         <div className="absolute inset-0 flex items-center justify-center opacity-20">
           <span className="font-english text-[40px] font-bold text-gray-400">NEXUS DAILY</span>
         </div>
      </div>

      {/* Article Body Content Skeletons */}
      <div className="flex flex-col gap-4">
        <div className="w-full h-5 bg-gray-100 rounded-sm animate-pulse" />
        <div className="w-full h-5 bg-gray-100 rounded-sm animate-pulse" />
        <div className="w-[90%] h-5 bg-gray-100 rounded-sm animate-pulse" />
        <div className="w-[95%] h-5 bg-gray-100 rounded-sm animate-pulse mt-4" />
        <div className="w-[85%] h-5 bg-gray-100 rounded-sm animate-pulse" />
        <div className="w-full h-5 bg-gray-100 rounded-sm animate-pulse" />
      </div>
    </div>
  );
}
