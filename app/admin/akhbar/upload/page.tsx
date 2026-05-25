'use client';
import { useState } from 'react';
import ImageUploader from '@/components/admin/ImageUploader';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/shared/ToastProvider';

export default function AkhbarUploadPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    edition_date: new Date().toISOString().split('T')[0],
    city: 'islamabad', // MUST be islamabad to pass DB CHECK constraint
    title: 'Nexus Daily News',
    pages: [] as { image_url: string }[]
  });

  const handleAddPage = (url: string) => {
    setFormData(prev => ({
      ...prev,
      pages: [...prev.pages, { image_url: url }]
    }));
  };

  const handleRemovePage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      pages: prev.pages.filter((_, i) => i !== index)
    }));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.pages.length === 0) {
      showToast("Please upload at least one page.", 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/akhbar', {
        method: 'POST',
        body: JSON.stringify(formData),
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        showToast("E-Paper edition published successfully!", 'success');
        router.push('/admin/akhbar');
      } else {
        const errorData = await res.json();
        if (errorData.error && errorData.error.includes('duplicate key value')) {
          showToast('An edition for this date already exists. Please edit the existing edition instead.', 'error');
        } else {
          showToast('Failed to publish E-Paper edition.', 'error');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('An unexpected system error occurred.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full pb-16 font-sans text-xs" dir="ltr">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">Upload E-Paper Edition</h2>
        <p className="text-xs text-slate-450 mt-1">Publish a new digital broadsheet edition and upload its page views</p>
      </div>

      <form onSubmit={handleUpload}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Metadata Section */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-650 font-bold mb-2">Edition Date</label>
                  <input
                    type="date"
                    value={formData.edition_date}
                    onChange={e => setFormData({ ...formData, edition_date: e.target.value })}
                    required
                    className="w-full bg-white border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-650 font-bold mb-2">Edition Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="w-full bg-white border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs"
                    placeholder="Enter edition title..."
                  />
                </div>

                <div className="pt-4">
                  <div className="bg-orange-50/10 p-4 rounded-xl border border-orange-100/60 leading-relaxed text-slate-600">
                    Please ensure all broadsheet pages are high resolution and organized in correct sequence. Once published, the edition will immediately become live.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Upload Section */}
          <div className="lg:col-span-2 space-y-6">
            <ImageUploader
              bucket="akhbar-pages"
              onUpload={handleAddPage}
              label="Drag and drop broadsheet page images here"
            />

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-sm font-bold text-slate-900">Uploaded Pages ({formData.pages.length})</h4>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {formData.pages.map((page, i) => (
                  <div key={i} className="relative aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden group shadow-sm border border-slate-200">
                    <img src={page.image_url} alt={`Page ${i + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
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

                {formData.pages.length === 0 && (
                  <div className="border-2 border-dashed border-slate-200 aspect-[3/4] rounded-xl flex flex-col items-center justify-center bg-slate-50 col-span-2 sm:col-span-1 py-8">
                    <span className="material-symbols-outlined text-slate-400 text-3xl">add_photo_alternate</span>
                    <p className="text-xs font-bold mt-2 text-slate-500">New Page</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-[#FF6900] hover:bg-[#e05c00] text-white px-8 py-3 rounded-lg text-xs font-bold active:scale-95 transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Publishing...' : 'Publish Edition'}
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
