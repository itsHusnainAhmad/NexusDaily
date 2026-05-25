import React from 'react';

/**
 * [AkhbarLoadingSkeleton] — Specific Sekeyation DOM for the E-paper.
 */
export default function AkhbarLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#FDF8F0] font-english pb-20 animate-pulse" dir="ltr">
      {/* Top Banner Skeleton */}
      <div className="max-w-[1400px] mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center gap-8 border-b-2 border-gray-200 pb-8">
          <div className="w-[240px] h-32 bg-gray-200 rounded-sm" />
          <div className="flex-1 text-center">
             <div className="h-16 md:h-24 bg-gray-200 rounded-sm w-3/4 mx-auto mb-4" />
             <div className="h-8 bg-gray-100 rounded-full w-1/3 mx-auto" />
          </div>
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="max-w-[1400px] mx-auto px-4">
        <div className="h-14 bg-gray-200 rounded-sm mb-10 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 pt-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-4">
              <div className="w-full aspect-[3/4.5] bg-gray-200 rounded-sm shadow-sm" />
              <div className="w-full h-10 bg-gray-100 rounded-sm" />
            </div>
          ))}
        </div>
      </div>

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
