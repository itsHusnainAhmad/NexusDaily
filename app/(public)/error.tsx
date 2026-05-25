'use client';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="py-32 text-center border-2 border-dashed border-[#FF6900]/20 rounded-sm m-6 md:m-12 bg-gray-50 font-english">
      <h2 className="text-2xl md:text-3xl text-gray-800 mb-8 font-bold">
        Could not load articles. Please try again.
      </h2>
      <button
        onClick={() => reset()}
        className="px-8 py-3 bg-[#FF6900] text-white text-base rounded-sm hover:bg-[#D35400] transition-colors shadow-sm font-bold"
      >
        Try Again
      </button>
    </div>
  );
}

