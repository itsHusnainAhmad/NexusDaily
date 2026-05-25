'use client';
import { useState, useEffect } from 'react';
import { Article } from '@/types';
import { useToast } from '@/components/shared/ToastProvider';
import { useRouter } from 'next/navigation';

interface QuickEditModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function QuickEditModal({ article, isOpen, onClose, onSuccess }: QuickEditModalProps) {
  const [formData, setFormData] = useState({
    category: '',
    is_breaking: false,
    is_latest: false,
    is_featured: false,
    status: 'draft'
  });
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function getCats() {
      try {
        const r = await fetch('/api/categories');
        if (!r.ok) return;
        const d = await r.json();
        if (Array.isArray(d)) setCategories(d);
      } catch (e) {
        console.error(e);
      }
    }
    getCats();
  }, []);

  useEffect(() => {
    if (article) {
      // Safely convert category - DB may return array, string, or null
      const rawCat = article.category;
      const catStr = Array.isArray(rawCat) ? rawCat.join(',') : (typeof rawCat === 'string' ? rawCat : 'general');
      setFormData({
        category: catStr || 'general',
        is_breaking: article.is_breaking || false,
        is_latest: article.is_latest || false,
        is_featured: article.is_featured || false,
        status: article.status || 'draft'
      });
    }
  }, [article]);

  if (!isOpen || !article) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/news/${article.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        showToast('Changes saved successfully', 'success');
        onSuccess();
        router.refresh();
      } else {
        const d = await res.json();
        showToast(d.error || 'Error saving changes', 'error');
      }
    } catch {
      showToast('System error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden border border-slate-100" dir="ltr">
        <div className="bg-slate-900 px-5 py-4 flex items-center justify-between">
          <h3 className="text-white font-sans text-lg font-black mt-1">Quick Edit</h3>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <h4 className="font-sans font-bold text-base text-slate-800 mb-2 truncate" title={article.title || article.title}>{article.title || article.title}</h4>
          </div>

          <div className="bg-white space-y-2 pb-2">
            <label className="block text-slate-700 font-sans text-sm font-bold">Categories</label>
            <p className="font-sans text-xs text-slate-400">Select one or more categories</p>
            <div className="space-y-1.5 max-h-[140px] overflow-y-auto custom-scrollbar">
              {categories.map((c) => {
                const selectedCats = formData.category ? String(formData.category).split(',').filter(Boolean) : [];
                const isChecked = selectedCats.includes(c.slug);
                return (
                  <label key={c.id} className={`flex items-center gap-2 cursor-pointer p-2 rounded border text-xs transition-colors ${isChecked ? 'bg-orange-50 border-orange-200 text-[#FF6900]' : 'bg-slate-50 border-slate-150'}`}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        let cats = selectedCats.filter(Boolean);
                        if (isChecked) cats = cats.filter(s => s !== c.slug);
                        else cats.push(c.slug);
                        setFormData({...formData, category: cats.join(',') || 'general'});
                      }}
                      className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
                    />
                    <span className="font-sans font-medium">{c.label || c.label}</span>
                  </label>
                );
              })}
            </div>
            {formData.category && formData.category !== 'general' && (
              <div className="flex flex-wrap gap-1 mt-2">
                {String(formData.category).split(',').filter(Boolean).map(slug => {
                  const cat = categories.find((c: any) => c.slug === slug);
                  return (
                    <span key={slug} className="bg-slate-900 text-white px-2 py-0.5 rounded-full font-sans text-[11px] font-bold capitalize">
                      {cat?.label || cat?.label || slug}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3 bg-slate-50 p-4 rounded-md border border-slate-150">
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                 type="checkbox"
                 checked={formData.is_breaking}
                 onChange={e => setFormData({...formData, is_breaking: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
              <span className="font-sans text-sm font-bold text-slate-800">Breaking News (Ticker)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                 type="checkbox"
                 checked={formData.is_latest}
                 onChange={e => setFormData({...formData, is_latest: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
              <span className="font-sans text-sm font-bold text-slate-800">Latest News (List)</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input 
                 type="checkbox"
                 checked={formData.is_featured}
                 onChange={e => setFormData({...formData, is_featured: e.target.checked})}
                 className="w-4 h-4 rounded text-[#FF6900] focus:ring-[#FF6900]"
              />
              <span className="font-sans text-sm font-bold text-slate-800">Featured News (Top Slider)</span>
            </label>
          </div>

          <div className="bg-white space-y-2 mt-4 border-t border-slate-100 pt-4">
            <label className="block text-slate-700 font-sans text-sm font-bold">Status</label>
            <div className="flex gap-2">
               <button 
                 onClick={() => setFormData({...formData, status: 'published'})}
                 className={`flex-1 py-2 font-sans text-xs rounded border transition-colors ${formData.status === 'published' ? 'bg-green-50 border-green-500 text-green-700 font-bold' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
               >
                 Publish
               </button>
               <button 
                 onClick={() => setFormData({...formData, status: 'draft'})}
                 className={`flex-1 py-2 font-sans text-xs rounded border transition-colors ${formData.status === 'draft' ? 'bg-amber-50 border-amber-500 text-amber-700 font-bold' : 'bg-slate-50 border-slate-200 text-slate-600'}`}
               >
                 Draft
               </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-5 py-4 border-t border-slate-100 flex justify-end gap-3">
          <button 
            type="button" 
            onClick={onClose}
            className="px-4 py-2 text-slate-600 font-sans text-xs font-bold hover:bg-slate-200 rounded transition-colors"
          >
            Cancel
          </button>
          <button 
            type="button" 
            onClick={handleSave}
            disabled={loading}
            className="px-5 py-2 bg-[#FF6900] text-white font-sans text-xs font-bold rounded hover:bg-[#e05c00] transition-colors disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
