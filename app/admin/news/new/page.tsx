'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import TiptapEditor from '@/components/admin/ArticleEditor/Tiptap';
import ImageUploader from '@/components/admin/ImageUploader';
import { useToast } from '@/components/shared/ToastProvider';
import { slugify } from '@/lib/utils/slugify';

export default function CreateArticlePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    body: '<p dir="ltr"></p>',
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

  // Auto-save draft to LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('nexus_article_draft');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.title || parsed.body) {
          setFormData(parsed);
          showToast('Your unsaved draft has been restored!', 'info');
        }
      } catch(e) {}
    }
  }, []);

  useEffect(() => {
    if (formData.title || formData.body) {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('nexus_article_draft', JSON.stringify(formData));
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [formData]);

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

      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          status: targetStatus,
          slug: finalSlug,
          title: 'Translating...',
          summary: '',
          body: '',
        })
      });

      if (res.ok) {
        localStorage.removeItem('nexus_article_draft');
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

  return (
    <div className="max-w-6xl mx-auto w-full pb-16 font-sans" dir="ltr">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-1 flex items-center gap-2">
             <span className="material-symbols-outlined text-[#FF6900] text-3xl">add_box</span>
             New Article
          </h2>
          <p className="text-xs text-slate-450">Compose a rich article and publish it to the website</p>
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
             <span className="material-symbols-outlined text-[16px]">publish</span>
             Publish Article
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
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

          {/* Editor */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-3 text-slate-700">Body Content</label>
            <TiptapEditor 
              content={formData.body} 
              onChange={(html) => setFormData({...formData, body: html})} 
            />
          </div>

          {/* Summary */}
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

        {/* Sidebar Settings Area */}
        <div className="space-y-6">
          {/* Cover Image */}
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

          {/* Category */}
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold mb-1 text-slate-700">Categories</label>
            <p className="text-[10px] text-slate-400 mb-3">Select one or more categories for this article</p>
            <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar">
              {categories.map((c) => {
                const selectedCats = formData.category ? formData.category.split(',').filter(Boolean) : [];
                const isChecked = selectedCats.includes(c.slug);
                return (
                  <label key={c.id} className={`flex items-center gap-3 cursor-pointer p-2 rounded border transition-colors ${isChecked ? 'bg-orange-50/20 border-[#FF6900]/30' : 'bg-slate-50 border-slate-200 hover:border-[#FF6900]/20'}`}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        let cats = selectedCats.filter(Boolean);
                        if (isChecked) {
                          cats = cats.filter(s => s !== c.slug);
                        } else {
                          cats.push(c.slug);
                        }
                        setFormData({...formData, category: cats.join(',') || 'general'});
                      }}
                      className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900] cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-750">{c.label}</span>
                    <span className="text-[10px] text-slate-400 font-mono ml-auto">{c.slug}</span>
                  </label>
                );
              })}
              {categories.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">Loading categories...</p>
              )}
            </div>
            {/* Selected tags */}
            {formData.category && formData.category !== 'general' && (
              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-100">
                {formData.category.split(',').filter(Boolean).map(slug => {
                  const cat = categories.find(c => c.slug === slug);
                  return (
                    <span key={slug} className="bg-[#FF6900] text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                      {cat?.label || slug}
                      <button 
                        type="button"
                        onClick={() => {
                          const cats = formData.category.split(',').filter(s => s !== slug);
                          setFormData({...formData, category: cats.join(',') || 'general'});
                        }}
                        className="material-symbols-outlined text-[12px] hover:text-orange-200"
                      >close</button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Features */}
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

          {/* Slug */}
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
