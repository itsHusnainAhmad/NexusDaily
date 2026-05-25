'use client';
import { useState, useEffect } from 'react';

interface LocalSearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
}

export default function LocalSearchBar({ placeholder = "Search...", onSearch, debounceMs = 300 }: LocalSearchBarProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      onSearch(query);
    }, debounceMs);
    return () => clearTimeout(handler);
  }, [query, debounceMs, onSearch]);

  return (
    <div className="relative w-full md:w-80" dir="ltr">
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full bg-slate-50 border border-slate-200 rounded-md pl-10 pr-4 py-2 text-slate-800 font-sans text-xs outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] transition-colors"
      />
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 flex items-center">
        {query ? (
          <button onClick={() => setQuery('')} className="hover:text-[#FF6900] flex items-center">
             <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        ) : (
          <span className="material-symbols-outlined text-[16px]">search</span>
        )}
      </div>
    </div>
  );
}
