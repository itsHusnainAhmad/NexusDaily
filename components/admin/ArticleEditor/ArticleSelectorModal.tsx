'use client';
import { useState, useEffect } from 'react';

interface Article {
  id: string;
  title: string;
  title?: string;
  slug: string;
}

export default function ArticleSelectorModal({ isOpen, onClose, onSelect }: { isOpen: boolean, onClose: () => void, onSelect: (url: string, title: string) => void }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    async function fetchArts() {
      setLoading(true);
      try {
        const res = await fetch('/api/news?admin=true');
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.articles || []);
        setArticles(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchArts();
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = articles.filter(a => {
    const titleText = (a.title || a.title || '').toLowerCase();
    return titleText.includes(search.toLowerCase());
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" dir="ltr">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="bg-[#FF6900] p-4 flex items-center justify-between">
          <h3 className="font-sans text-white text-lg font-black">Insert Article Link</h3>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <div className="p-4 border-b border-gray-100">
          <input 
            type="text" 
            placeholder="Search article title..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-2 font-sans text-xs outline-none focus:ring-2 focus:ring-[#FF6900]/50"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {loading ? (
            <div className="text-center p-8 text-slate-405 font-sans text-xs font-bold">Loading articles...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center p-8 text-slate-405 font-sans text-xs font-bold">No articles found</div>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map(art => {
                const titleText = art.title || art.title || 'Untitled Article';
                return (
                  <button
                    key={art.id}
                    onClick={() => {
                      onSelect(`/news/${art.slug}`, titleText);
                      onClose();
                    }}
                    className="text-left p-3 hover:bg-slate-50 border border-gray-100 rounded transition-colors group flex flex-col"
                  >
                    <span className="font-sans text-sm font-bold text-slate-800 group-hover:text-[#FF6900]">{titleText}</span>
                    <span className="font-mono text-[10px] text-gray-400">/news/{art.slug}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
