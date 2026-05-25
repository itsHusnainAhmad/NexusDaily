'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import TiptapEditor from '@/components/admin/ArticleEditor/Tiptap';
import ImageUploader from '@/components/admin/ImageUploader';
import { useToast } from '@/components/shared/ToastProvider';
import { slugify } from '@/lib/utils/slugify';

export default function EditArticlePage() {
  const router = useRouter();
  const { id } = useParams();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    body: '',
    category: 'general',
    status: 'draft',
    is_featured: false,
    is_breaking: false,
    is_latest: false,
    image_url: '',
    slug: '',
  });

  const [categories, setCategories] = useState<{ id: string, label: string, slug: string }[]>([]);

  useEffect(() => {
    async function getCats() {
      try {
        const r = await fetch('/api/categories');
        if (!r.ok) return;
        const d = await r.json();
        if (Array.isArray(d)) setCategories(d);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    }
    getCats();
  }, []);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await fetch(`/api/news?admin=true`);
        const data = await res.json();
        const article = data.find((a: any) => a.id === id);
        
        if (article) {
          setFormData({
            title: article.title || '',
            summary: article.summary || '',
            body: article.body || '<p dir="ltr"></p>',
            category: article.category || 'general',
            status: article.status || 'draft',
            is_featured: article.is_featured || false,
            is_breaking: article.is_breaking || false,
            is_latest: article.is_latest || false,
            image_url: article.image_url || '',
            slug: article.slug || '',
          });
        }

        const savedDraft = localStorage.getItem(`nexus_article_draft_${id}`);
        if (savedDraft) {
          try {
            const parsed = JSON.parse(savedDraft);
            if (window.confirm('A newer offline draft exists for this article. Would you like to restore it?')) {
              setFormData(parsed);
              showToast('Offline draft restored successfully', 'info');
            } else {
              localStorage.removeItem(`nexus_article_draft_${id}`);
            }
          } catch(e) {}
        }

      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    };
    if (id) fetchArticle();
  }, [id]);

  // Save changes to local storage as you type
  useEffect(() => {
    if (fetching || !id) return;
    const timeoutId = setTimeout(() => {
      localStorage.setItem(`nexus_article_draft_${id}`, JSON.stringify(formData));
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [formData, fetching, id]);

  const handleSave = async (e: React.FormEvent, statusOverride?: string) => {
    e.preventDefault();
    if (!formData.title || !formData.body) {
      showToast('Title and content are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const targetStatus = statusOverride || formData.status;
      const finalSlug = formData.slug || slugify(formData.title || 'article');

      const res = await fetch(`/api/news/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          status: targetStatus,
          slug: finalSlug,
        })
      });

      if (res.ok) {
        localStorage.removeItem(`nexus_article_draft_${id}`);
        showToast(targetStatus === 'published' ? 'Article published successfully' : 'Article saved as draft', 'success');
        router.push('/admin/news');
      } else {
        const err = await res.json();
        showToast(err.error || 'Error saving article', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('System error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="flex items-center justify-center h-64"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto w-full pb-16 font-sans" dir="ltr">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-1 flex items-center gap-2">
             <span className="material-symbols-outlined text-[#FF6900] text-3xl">edit_note</span>
             Edit Article
          </h2>
          <p className="text-xs text-slate-450">Make modifications and update the existing article settings</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
             onClick={(e) => handleSave(e, 'draft')}
             disabled={loading}
             className="px-5 py-2 bg-slate-100 text-slate-600 text-xs rounded-md hover:bg-slate-200 transition-colors font-bold disabled:opacity-50"
          >
             Save as Draft
          </button>
          <button 
             onClick={(e) => handleSave(e, 'published')}
             disabled={loading}
             className="px-6 py-2.5 bg-[#FF6900] text-white text-xs rounded-md hover:bg-[#e05c00] shadow-md transition-colors font-bold flex items-center gap-2 disabled:opacity-50"
          >
             <span className="material-symbols-outlined text-[16px]">{formData.status === 'published' ? 'update' : 'publish'}</span>
             {formData.status === 'published' ? 'Update Article' : 'Publish Article'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">Article Title</label>
            <input 
              type="text" 
              placeholder="Enter complete article title..."
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-sm focus:ring-2 focus:ring-[#FF6900]/20 focus:border-[#FF6900] outline-none transition-colors"
            />
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">Body Content</label>
            <TiptapEditor 
              content={formData.body} 
              onChange={(html) => setFormData({...formData, body: html})} 
            />
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">Summary / Excerpt (Optional)</label>
            <textarea 
              rows={4}
              placeholder="Provide a brief 1-2 sentence summary of the article..."
              value={formData.summary}
              onChange={e => setFormData({...formData, summary: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs focus:ring-2 focus:ring-[#FF6900]/20 focus:border-[#FF6900] outline-none resize-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
             <label className="block text-xs font-bold mb-3 text-slate-700">Featured Cover Image</label>
             {formData.image_url ? (
               <div className="relative group rounded-md overflow-hidden border border-slate-200">
                 <img src={formData.image_url} alt="Cover" className="w-full aspect-video object-cover" />
                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <button 
                     onClick={() => setFormData({...formData, image_url: ''})}
                     className="bg-white text-rose-600 p-2 rounded-full hover:scale-110 transition-transform shadow-md"
                   >
                     <span className="material-symbols-outlined">delete</span>
                   </button>
                 </div>
               </div>
             ) : (
               <ImageUploader 
                 bucket="article-images" 
                 onUpload={(url) => setFormData({...formData, image_url: url})}
                 label="Select cover image"
                 subLabel="Upload snapshot or article cover photo"
               />
             )}
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">Category</label>
            <select
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs focus:ring-2 focus:ring-[#FF6900]/20 focus:border-[#FF6900] outline-none transition-colors"
            >
              <option value="general">General</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.label} ({c.slug})</option>
              ))}
            </select>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-4">
            <label className="block text-xs font-bold mb-3 text-slate-700">Article Placement & Settings</label>
            
            <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 rounded border border-slate-200">
              <input 
                 type="checkbox"
                 checked={formData.is_breaking}
                 onChange={e => setFormData({...formData, is_breaking: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800">Breaking News</span>
                <span className="text-[10px] text-slate-450 mt-0.5">Show in the primary breaking news banner ticker</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 rounded border border-slate-200">
              <input 
                 type="checkbox"
                 checked={formData.is_latest}
                 onChange={e => setFormData({...formData, is_latest: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
               <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800">Latest Updates</span>
                <span className="text-[10px] text-slate-450 mt-0.5">Include in the recent and latest news feeds</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 rounded border border-slate-200">
              <input 
                 type="checkbox"
                 checked={formData.is_featured}
                 onChange={e => setFormData({...formData, is_featured: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
               <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800">Featured Article</span>
                <span className="text-[10px] text-slate-450 mt-0.5">Feature inside the premium homepage carousel</span>
              </div>
            </label>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">URL Slug (Auto-Generated)</label>
            <input 
              type="text" 
              placeholder="article-url-slug..."
              value={formData.slug}
              onChange={e => setFormData({...formData, slug: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-xs font-mono focus:ring-2 focus:ring-[#FF6900]/20 focus:border-[#FF6900] outline-none text-left"
            />
          </div>

        </div>
      </div>
    </div>
  );
}
