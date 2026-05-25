'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

interface SearchResult {
  id: string;
  type: 'news' | 'category' | 'ad';
  title: string;
  badge: string;
  url: string;
  publicUrl?: string; // e.g. /news/[slug]
}

export default function UniversalSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    
    const handler = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [query]);

  return (
    <div className="relative w-full max-w-2xl" dir="ltr" ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search articles, categories, and more..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-slate-900 font-sans text-sm outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] transition-colors shadow-sm"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          {loading ? (
             <span className="w-5 h-5 border-2 border-gray-300 border-t-[#FF6900] rounded-full animate-spin inline-block" />
          ) : query ? (
            <button onClick={() => { setQuery(''); setResults([]); }} className="hover:text-[#FF6900]">
               <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          ) : (
            <span className="material-symbols-outlined text-[22px]">search</span>
          )}
        </div>
      </div>

      {isOpen && query.trim() !== '' && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-xl shadow-2xl overflow-hidden z-50">
          {results.length > 0 ? (
            <div className="max-h-96 overflow-y-auto">
              {results.map((res) => (
                <div key={`${res.type}-${res.id}`} className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors gap-3 cursor-default">
                  <div className="flex items-center gap-3 w-full md:w-auto overflow-hidden">
                    <span className="material-symbols-outlined text-slate-400 flex-shrink-0 text-[18px]">
                      {res.type === 'news' ? 'article' : 'category'}
                    </span>
                    <span className="font-sans text-sm font-bold text-slate-800 truncate">{res.title}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-bold whitespace-nowrap flex-shrink-0 capitalize ${
                      res.badge === 'Published' || res.badge === 'Active' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {res.badge}
                    </span>
                  </div>
                  
                  <div className="flex gap-2 w-full md:w-auto justify-end">
                    <Link href={res.url} onClick={() => setIsOpen(false)} className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md font-sans text-xs font-bold hover:bg-blue-100 transition-colors flex items-center justify-center gap-1 flex-1 md:flex-initial">
                      <span className="material-symbols-outlined text-[14px]">edit</span>
                      Edit
                    </Link>
                    {res.publicUrl && (
                      <Link href={res.publicUrl} target="_blank" className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-md font-sans text-xs font-bold hover:bg-slate-200 transition-colors flex items-center justify-center gap-1 flex-1 md:flex-initial">
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                        View
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : !loading ? (
             <div className="p-8 text-center text-slate-400 font-sans text-sm font-bold">
               No results found
             </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
