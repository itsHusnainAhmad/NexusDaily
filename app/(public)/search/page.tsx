'use client';
import { createClient } from '@/lib/supabase/client';
import NewsCard from '@/components/news/NewsCard';
import PublicPagination from '@/components/shared/PublicPagination';
import { Article } from '@/types';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function SearchResultsPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 12;
  const supabase = createClient();

  useEffect(() => {
    async function fetchResults() {
      if (!query) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('status', 'published')
        .is('deleted_at', null)
        .or(`title.ilike.%${query}%,title.ilike.%${query}%,body.ilike.%${query}%,body.ilike.%${query}%`)
        .order('published_at', { ascending: false });
      
      if (!error && data) {
        setArticles(data as Article[]);
      }
      setLoading(false);
    }
    fetchResults();
  }, [query]);

  return (
    <div className="bg-[#fdfbf7] min-h-screen pb-20" dir="ltr">
      {/* Search Header Section */}
      <div className="bg-[#1a1a1a] text-white py-16 border-b-8 border-[#ebb314]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-[#ebb314]">
              <span className="material-symbols-outlined text-4xl">search</span>
              <h1 className="font-english text-5xl font-black tracking-tight">Search Results</h1>
            </div>
            <p className="font-english text-2xl text-gray-400">
              {query ? (
                <>Search results for: <span className="text-white font-bold">"{query}"</span></>
              ) : (
                'Please enter a keyword to search'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 border-4 border-[#FF6900]/30 border-t-[#FF6900] rounded-full animate-spin mb-4" />
            <p className="font-english text-2xl text-[#FF6900]">Searching...</p>
          </div>
        ) : !query ? (
          <div className="text-center py-20 bg-white border-2 border-dashed border-gray-200 rounded-lg">
            <span className="material-symbols-outlined text-8xl text-gray-200 mb-4">search_off</span>
            <p className="font-english text-3xl text-gray-500">Search for articles by entering a query in the search bar above.</p>
          </div>
        ) : articles.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-10 pb-4 border-b border-gray-200">
              <p className="font-english text-[22px] text-gray-600">
                Found <span className="font-english font-bold text-[#FF6900]">{articles.length}</span> matching articles
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {articles.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((article) => (
                <div key={article.id} className="group transition-all hover:-translate-y-1">
                  <NewsCard article={article} />
                </div>
              ))}
            </div>

            {articles.length > PAGE_SIZE && (
              <div className="mt-12">
                <PublicPagination
                   currentPage={currentPage}
                   totalPages={Math.ceil(articles.length / PAGE_SIZE)}
                   onPageChange={(p) => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-gray-100 shadow-sm rounded-lg">
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="material-symbols-outlined text-6xl text-gray-300">find_in_page</span>
            </div>
            <h2 className="font-english text-4xl font-bold text-gray-800 mb-4">No Results Found</h2>
            <p className="font-english text-[22px] text-gray-500 max-w-md mx-auto leading-relaxed">
              We couldn't find any articles matching <span className="font-bold text-black group">"{query}"</span>. 
              Try checking your spelling or search using a different topic.
            </p>
            <Link href="/" className="inline-block mt-10 bg-[#FF6900] text-white font-english text-2xl px-10 py-3 rounded-sm hover:bg-[#D35400] transition-colors shadow-lg">
              Back to Homepage
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

