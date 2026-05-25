'use client';
import Link from 'next/link';

export default function Custom404() {
  return (
    <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-6 text-center" dir="ltr">
      <div className="max-w-3xl w-full bg-white shadow-2xl border-t-[12px] border-[#8b0000] p-12 relative overflow-hidden">
        {/* Torn paper effect overlay */}
        <div className="absolute top-0 left-0 w-full h-4 bg-white shadow-[0_4px_10px_rgba(0,0,0,0.05)] border-b border-gray-100" />
        
        <div className="relative z-10">
          <h1 className="text-[120px] md:text-[200px] font-black font-english text-gray-100 leading-none select-none absolute -top-10 left-1/2 -translate-x-1/2 opacity-50">
            404
          </h1>
          
          <div className="mt-20">
            <span className="inline-block px-4 py-1 bg-[#8b0000] text-white font-english text-sm font-bold uppercase tracking-wider mb-6 shadow-sm">Breaking News: Page Not Found</span>
            <h2 className="text-4xl md:text-5xl font-black text-[#1d1c17] mb-8 font-english leading-tight">
              Sorry, this page is not available.
            </h2>
            <p className="text-lg text-gray-500 mb-12 font-english max-w-xl mx-auto leading-relaxed">
              This article might have been moved or is no longer available. Please explore the homepage for latest news.
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
              <Link 
                href="/" 
                className="w-full md:w-auto bg-[#8b0000] border-2 border-[#8b0000] text-white px-8 py-3 rounded-sm text-base font-english font-bold hover:bg-white hover:text-[#8b0000] transition-all duration-300 shadow-lg active:scale-95"
              >
                Go to Home
              </Link>
              <Link 
                href="/akhbar" 
                className="w-full md:w-auto bg-white border-2 border-gray-200 text-gray-700 px-8 py-3 rounded-sm text-base font-english font-bold hover:border-[#8b0000] hover:text-[#8b0000] transition-all duration-300 active:scale-95"
              >
                View ePaper
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-gray-50 rounded-full opacity-50" />
        <div className="absolute top-20 -left-10 w-20 h-20 border-4 border-[#8b0000]/10 rounded-full" />
      </div>
    </div>
  );
}
