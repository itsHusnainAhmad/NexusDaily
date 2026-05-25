'use client';
import { useState, useEffect } from 'react';
import { Ad } from '@/types';
import ImageUploader from '@/components/admin/ImageUploader';
import MediaPicker from '@/components/admin/MediaPicker';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import { useToast } from '@/components/shared/ToastProvider';

const PKT = 'Asia/Karachi';

const SLOT_LABELS: Record<string, { label: string, dim: string }> = {
  header_top: { label: 'Header Top (Headline Banner)', dim: '970x90' },
  main_top: { label: 'Homepage Top (Main Banner)', dim: '728x90' },
  category_mid: { label: 'Category Mid (Between Sections)', dim: '728x90' },
  footer_banner: { label: 'Footer Bottom (Footer Banner)', dim: '728x90' },
  sidebar_tower: { label: 'Sidebar Tall (Skyscraper)', dim: '300x600' },
  sidebar_square: { label: 'Sidebar Medium (Square Box)', dim: '300x250' },
};

export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Form State
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ slot: 'header_top', image_url: '', link_url: '' });
  const [showPicker, setShowPicker] = useState(false);

  // Deletion State
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { showToast } = useToast();

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/ads', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setAds(data);
    } catch (error) {
      console.error('ADS_FETCH_ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAds(); }, []);

  // Filter & Pagination Logic
  const filteredAds = ads.filter(ad =>
    !search ||
    (SLOT_LABELS[ad.slot]?.label ?? '').toLowerCase().includes(search.toLowerCase()) ||
    ad.slot.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredAds.length / itemsPerPage) || 1;
  const currentItems = filteredAds.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search]);

  // Bulk Helpers
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(a => a.id));

  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    
    // Optimistic UI
    setAds(ads.filter(a => !selectedIds.includes(a.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
         await fetch(`/api/ads?id=${id}`, { method: 'DELETE' }); // Soft deletes to trash 
      }
      showToast(`${toTrash.length} advertisements moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'ads' })
          });
          fetchAds();
          showToast('Restore successful! Advertisements recovered.', 'info');
        }
      });
    } catch (e) {
      showToast('Error moving advertisements to trash.', 'error');
      fetchAds();
    }
  };

  const handleBulkUpdate = async (isActive: boolean) => {
      const ids = [...selectedIds];
      try {
        await Promise.all(ids.map(id => fetch('/api/ads', {
           method: 'PUT',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ id, is_active: isActive })
        })));
        showToast(isActive ? 'Advertisements activated successfully.' : 'Advertisements deactivated successfully.', 'success');
        fetchAds();
        setSelectedIds([]);
      } catch(e) {
        showToast('Failed to update advertisements.', 'error');
      }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetAd = ads.find(a => a.id === deleteRef);
    
    try {
      const res = await fetch(`/api/ads?id=${deleteRef}`, { method: 'DELETE' });
      if (res.ok) {
        setAds(ads.filter(a => a.id !== deleteRef));
        showToast('Advertisement moved to Trash.', 'success', targetAd ? {
            action: async () => {
                await fetch('/api/admin/trash', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ action: 'restore', ids: [targetAd.id], resource: 'ads' })
                });
                fetchAds();
                showToast('Advertisement successfully restored.', 'info');
            }
        } : undefined);
      } else {
        showToast('Failed to delete advertisement.', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('System Error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const handleSave = async () => {
    if (!form.image_url) return showToast('Please select or upload an image.', 'error');
    setSaving(true);
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setForm({ slot: 'header_top', image_url: '', link_url: '' });
        setShowForm(false);
        fetchAds();
        showToast('Advertisement saved successfully.', 'success');
      } else {
        showToast('Failed to save advertisement.', 'error');
      }
    } catch(e) {
      showToast('System Error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'deactivate', label: 'Deactivate Selected', icon: 'pause_circle', onClick: () => handleBulkUpdate(false) },
    { id: 'activate', label: 'Activate Selected', icon: 'play_circle', onClick: () => handleBulkUpdate(true), variant: 'success' },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  if (loading) return <div className="flex items-center justify-center p-12"><span className="w-10 h-10 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></span></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="font-sans text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-4xl text-[#38BDF8]">campaign</span>
             Advertisement Management
          </h2>
          <p className="font-sans text-sm text-slate-500">Configure homepage banners, sidebar placements, and promotional graphics.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white px-6 py-3 rounded-md font-sans text-sm font-bold shadow-md transition-transform active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">{showForm ? 'close' : 'add_photo_alternate'}</span>
          {showForm ? 'Cancel' : 'New Banner Advertisement'}
        </button>
      </header>

      {showForm && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 shadow-sm flex flex-col gap-4 mb-2">
          {/* Slot Warning */}
          {(() => {
            const existingAd = ads.find(a => a.slot === form.slot && a.is_active !== false);
            return existingAd ? (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-4 flex items-center gap-3">
                <span className="material-symbols-outlined text-amber-600 text-3xl">warning</span>
                <div className="font-sans">
                  <p className="text-amber-800 font-bold text-base">Active Advertisement Already Exists in This Slot</p>
                  <p className="text-amber-600 text-xs">Publishing will automatically replace the existing banner for this slot.</p>
                </div>
              </div>
            ) : null;
          })()}
          <div className="flex flex-col md:flex-row gap-6">
          {/* Form Side */}
          <div className="flex-1 flex flex-col gap-4">
            <h3 className="font-sans text-lg font-bold text-slate-900">Advertisement Parameters</h3>
            <div>
              <label className="font-sans font-bold text-xs text-slate-600 block mb-2">Ad Placement (Slot)</label>
              <select 
                value={form.slot} 
                onChange={e => setForm({ ...form, slot: e.target.value })}
                className="w-full bg-white border border-slate-200 h-12 rounded-lg px-4 font-sans text-sm text-left focus:border-[#38BDF8] outline-none"
              >
                {Object.entries(SLOT_LABELS).map(([key, info]) => (
                  <option key={key} value={key}>{info.label} ({info.dim})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-sans font-bold text-xs text-slate-600 block mb-2">Destination URL (Optional)</label>
              <input 
                type="url" 
                value={form.link_url} 
                onChange={e => setForm({ ...form, link_url: e.target.value })}
                placeholder="https://nexusdaily.com/..." 
                className="w-full bg-white border border-slate-200 h-12 rounded-lg px-4 text-left font-sans focus:border-[#38BDF8] outline-none text-sm"
                dir="ltr"
              />
            </div>

            <div className="flex gap-4 mt-2">
              <button onClick={() => setShowPicker(true)} className="flex-1 bg-white border border-slate-300 text-slate-700 py-3 rounded-lg font-sans text-sm font-bold hover:bg-slate-50 transition-all">
                 Select from Media Library
              </button>
              <button 
                onClick={handleSave} 
                disabled={saving || !form.image_url}
                className="flex-1 bg-[#38BDF8] hover:bg-[#38BDF8]/95 text-[#0B0F19] py-3 rounded-lg font-sans text-sm font-bold disabled:opacity-50 transition-all shadow-md"
              >
                 {saving ? 'Saving banner...' : 'Publish Banner'}
              </button>
            </div>
          </div>
          
          {/* Upload Side */}
          <div className="flex-1 border-l border-slate-200 pl-6">
             {form.image_url ? (
                <div className="flex flex-col gap-2 h-full justify-center items-center">
                   <div className="w-full h-40 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative group flex items-center justify-center p-2">
                      <img src={form.image_url} alt="Selected Ad" className="max-w-full max-h-full object-contain" />
                   </div>
                   <button onClick={() => setForm({ ...form, image_url: '' })} className="font-sans text-red-500 text-xs hover:underline">
                      Remove Image
                   </button>
                </div>
             ) : (
                <ImageUploader 
                  bucket="ads" 
                  label={`Required Resolution: (${SLOT_LABELS[form.slot].dim})`}
                  subLabel="Drag and drop image files here"
                  onUpload={(url) => {
                     const img = new window.Image();
                     img.onload = () => {
                       const [reqW, reqH] = SLOT_LABELS[form.slot].dim.split('x').map(Number);
                       if (img.width !== reqW || img.height !== reqH) {
                         showToast(`Incorrect resolution! Uploaded image is ${img.width}x${img.height} but requires ${reqW}x${reqH}.`, 'error');
                       } else {
                         setForm({ ...form, image_url: url });
                         showToast(`Resolution Verified ✓ (${reqW}x${reqH})`, 'success');
                       }
                     };
                     img.onerror = () => setForm({ ...form, image_url: url });
                     img.src = url;
                   }} 
                />
             )}
          </div>
          </div>
        </div>
      )}

      {showPicker && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPicker(false)}></div>
             <div className="relative z-10 w-full max-w-4xl max-h-[85vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-slate-200">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                     <h3 className="font-sans text-lg font-bold text-slate-900">Select Banner from Media Library</h3>
                     <button onClick={() => setShowPicker(false)} className="material-symbols-outlined text-gray-500 hover:text-red-500 transition-colors">close</button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 bg-slate-50 hide-scrollbar">
                     <MediaPicker 
                         onClose={() => setShowPicker(false)}
                         onSelect={(url: string) => {
                             setForm({ ...form, image_url: url });
                             setShowPicker(false);
                             showToast('Asset selected successfully.', 'success');
                         }}
                     />
                  </div>
             </div>
         </div>
      )}

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={currentItems.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search placements by slot tag..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-sm border-collapse" dir="ltr">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-bold">Preview</th>
                <th className="p-4 font-bold">Placement Slot</th>
                <th className="p-4 font-bold text-center">Destination URL</th>
                <th className="p-4 font-bold text-center">Published Timestamp</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.map((ad) => (
                <tr key={ad.id} className={`hover:bg-slate-50/50 transition-colors ${selectedIds.includes(ad.id) ? 'bg-blue-50/30' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-50">
                    <input
                       type="checkbox"
                       checked={selectedIds.includes(ad.id)}
                       onChange={() => toggleSelect(ad.id)}
                       className="w-4 h-4 accent-slate-900 cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                     <div className="w-24 h-12 bg-slate-100 rounded-sm overflow-hidden border border-slate-200 shadow-sm flex items-center justify-center p-0.5">
                        <img src={ad.image_url} alt="Ad Preview" className="max-w-full max-h-full object-contain" />
                     </div>
                  </td>
                  <td className="p-4 font-sans text-slate-900 font-bold">
                    <p className="text-sm font-semibold">{SLOT_LABELS[ad.slot]?.label || ad.slot}</p>
                    <p className="text-xs font-mono text-slate-400 mt-1">{ad.slot}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className="bg-slate-100 px-3 py-1 text-slate-600 rounded text-xs font-mono max-w-[200px] truncate inline-block border border-slate-200">
                       {ad.link_url || '—'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                     <p className="font-sans text-sm text-slate-800 font-semibold">
                        {new Date(ad.created_at || new Date()).toLocaleDateString('en-PK', { timeZone: PKT })}
                     </p>
                     <p className="font-sans text-xs text-slate-400 mt-0.5">
                        {new Date(ad.created_at || new Date()).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: PKT })}
                     </p>
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full font-sans text-xs font-bold shadow-sm ${ad.is_active !== false
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                    >
                      {ad.is_active !== false ? 'Live' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <a
                        href={ad.link_url ? ad.link_url : ad.image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-9 h-9 bg-slate-50 text-slate-600 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors shadow-sm tooltip"
                        title={ad.link_url ? "Visit URL" : "View Image Asset"}
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </a>
                      <button
                        onClick={() => {
                           setForm({ slot: ad.slot, image_url: ad.image_url, link_url: ad.link_url || '' });
                           setShowForm(true);
                           window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="w-9 h-9 bg-slate-50 text-slate-600 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors shadow-sm"
                        title="Edit Placement"
                      >
                         <span className="material-symbols-outlined text-[18px]">edit</span>
                      </button>
                      <button
                        onClick={() => setDeleteRef(ad.id)}
                        className="w-9 h-9 bg-red-50 text-red-600 flex items-center justify-center rounded-lg hover:bg-red-100 transition-colors shadow-sm"
                        title="Move to Trash"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {currentItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-30">
                      <span className="material-symbols-outlined text-8xl text-slate-300">campaign</span>
                      <p className="font-sans text-xl font-bold text-slate-400">No advertisements found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="my-6 flex justify-center"
        />
      </div>

      <ConfirmModal
        isOpen={!!deleteRef}
        title="Move Advertisement to Trash"
        message="Are you sure you want to move this advertisement banner to Trash?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );
}
