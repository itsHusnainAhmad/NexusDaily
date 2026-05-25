'use client';
import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('SERVER_ERROR:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex items-center justify-center p-6 text-center" dir="ltr">
      <div className="max-w-3xl w-full bg-white shadow-2xl border-t-[12px] border-[#ebb314] p-12 relative overflow-hidden">
        
        <div className="relative z-10">
          <div className="inline-block px-4 py-1 bg-[#ebb314] text-black font-english text-sm font-bold uppercase tracking-wider mb-6 shadow-sm">Technical Error</div>
          <h2 className="text-4xl md:text-5xl font-black text-[#1d1c17] mb-8 font-english leading-tight">
            Oops! Something went wrong.
          </h2>
          <p className="text-lg text-gray-500 mb-12 font-english max-w-xl mx-auto leading-relaxed">
            An unexpected error occurred. Our team has been notified. You can try reloading the page or return to the homepage.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <button
              onClick={() => reset()}
              className="w-full md:w-auto bg-[#ebb314] border-2 border-[#ebb314] text-black px-8 py-3 rounded-sm text-base font-english font-bold hover:bg-black hover:text-[#ebb314] hover:border-black transition-all duration-300 shadow-lg"
            >
              Try Again
            </button>
            <Link 
              href="/" 
              className="w-full md:w-auto bg-white border-2 border-gray-200 text-gray-700 px-8 py-3 rounded-sm text-base font-english font-bold hover:border-black hover:text-black transition-all duration-300"
            >
               Go to Home
            </Link>
          </div>

          {error.digest && (
            <p className="mt-8 text-[10px] font-english text-gray-300 uppercase tracking-widest">
              Error ID: {error.digest}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
