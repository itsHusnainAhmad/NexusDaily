'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ImageUploader from '@/components/admin/ImageUploader';
import { useToast } from '@/components/shared/ToastProvider';

export default function EditAkhbarPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [edition, setEdition] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [pages, setPages] = useState<{ id?: string; page_number: number; image_url: string }[]>([]);

  useEffect(() => {
    async function fetchEdition() {
      try {
        const res = await fetch(`/api/akhbar?id=${id}`, { cache: 'no-store' });
        const data = await res.json();
        if (data && !data.error) {
          setEdition(data);
          setTitle(data.title || '');
          setIsPublished(data.is_published || false);
          setPages(
            (data.pages || data.akhbar_pages || [])
              .sort((a: any, b: any) => a.page_number - b.page_number)
              .map((p: any) => ({ id: p.id, page_number: p.page_number, image_url: p.image_url }))
          );
        }
      } catch (e) {
        console.error(e);
        showToast('Failed to load E-Paper edition.', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchEdition();
  }, [id]);

  const handleAddPage = (url: string) => {
    setPages(prev => [...prev, { page_number: prev.length + 1, image_url: url }]);
  };

  const handleRemovePage = (index: number) => {
    setPages(prev => prev.filter((_, i) => i !== index).map((p, i) => ({ ...p, page_number: i + 1 })));
  };

  const movePage = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;
    const newPages = [...pages];
    [newPages[fromIndex], newPages[toIndex]] = [newPages[toIndex], newPages[fromIndex]];
    setPages(newPages.map((p, i) => ({ ...p, page_number: i + 1 })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/akhbar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          title: title,
          is_published: isPublished,
          pages: pages.map((p, i) => ({ image_url: p.image_url, page_number: i + 1 }))
        })
      });

      if (res.ok) {
        showToast('Edition updated successfully!', 'success');
        router.push('/admin/akhbar');
      } else {
        const err = await res.json();
        showToast(err.error || 'Error updating E-Paper edition.', 'error');
      }
    } catch (e) {
      showToast('An unexpected system error occurred.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <span className="w-8 h-8 border-4 border-slate-200 border-t-[#FF6900] rounded-full animate-spin" />
    </div>
  );

  if (!edition) return (
    <div className="text-center p-20 text-sm font-bold text-slate-400">
      E-Paper edition not found.
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto w-full pb-16 font-sans text-xs" dir="ltr">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">Edit E-Paper Edition</h2>
          <p className="text-xs text-slate-500 mt-1">
            Edition Date: <span className="font-mono font-bold text-[#FF6900]">{edition.edition_date}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/akhbar')}
            className="px-5 py-2.5 bg-slate-100 border border-slate-200 text-slate-650 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors"
          >
            Back to List
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-[#FF6900] text-white text-xs font-bold rounded-lg hover:bg-[#e05c00] shadow-md transition-colors flex items-center gap-2 disabled:opacity-50 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            {saving ? 'Saving changes...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <label className="block text-slate-600 font-bold mb-2">Edition Title</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Enter edition title..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 h-10 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs font-bold text-slate-900"
            />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-50 rounded-lg border border-slate-200">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={e => setIsPublished(e.target.checked)}
                className="w-4 h-4 rounded accent-[#FF6900] focus:ring-[#FF6900]"
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">Published Status</span>
                <span className="text-[10px] text-slate-450 mt-0.5">Make this edition visible to site visitors</span>
              </div>
            </label>
          </div>

          <div className="bg-orange-50/10 p-5 rounded-xl border border-orange-100/60">
            <p className="text-slate-600 leading-relaxed">
              Use the up/down arrows (↑↓) to adjust page order. Drag new image files or use the uploader to add pages to this edition.
            </p>
          </div>
        </div>

        {/* Pages */}
        <div className="lg:col-span-2 space-y-6">
          <ImageUploader
            bucket="akhbar-pages"
            onUpload={handleAddPage}
            label="Upload New Page"
            subLabel="Select high-resolution edition pages to append"
          />

          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h4 className="text-sm font-bold text-slate-900 mb-4">
              Pages ({pages.length})
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {pages.map((page, i) => (
                <div key={i} className="relative aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden group shadow-sm border border-slate-200">
                  <img src={page.image_url} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => movePage(i, 'up')}
                      disabled={i === 0}
                      className="p-1.5 bg-white rounded-full text-slate-800 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => movePage(i, 'down')}
                      disabled={i === pages.length - 1}
                      className="p-1.5 bg-white rounded-full text-slate-800 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePage(i)}
                      className="p-1.5 bg-white rounded-full text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-[#FF6900] text-white w-7 h-7 flex items-center justify-center rounded-full font-mono font-bold text-xs shadow-md">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                </div>
              ))}
              {pages.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 aspect-[3/4] rounded-xl flex flex-col items-center justify-center bg-slate-50 col-span-full py-8">
                  <span className="material-symbols-outlined text-slate-400 text-4xl">newspaper</span>
                  <p className="text-xs font-bold mt-2 text-slate-500">No pages uploaded yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
