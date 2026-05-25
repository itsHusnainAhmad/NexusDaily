'use client';
import { useState, useEffect } from 'react';
import { Article } from '@/types';

export function useNews(category: string = 'all', page: number = 1) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    async function fetchNews() {
      setLoading(true);
      try {
        const res = await fetch(`/api/news?category=${category}&page=${page}`);
        const data = await res.json();
        if (res.ok) {
          setArticles(data.articles);
          setTotal(data.total);
        } else {
          setError(data.error);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    fetchNews();
  }, [category, page]);

  return { articles, loading, error, total };
}
