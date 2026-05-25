'use client';
import { useState, useEffect } from 'react';
import ConfirmModal from '@/components/admin/ConfirmModal';
import MediaUploader from '@/components/admin/ImageUploader';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import { useToast } from '@/components/shared/ToastProvider';

interface MediaFile {
  name: string;
  bucket: string;
  url: string;
  type: string;
  created_at: string;
  id: string;
  metadata?: {
    size: number;
    mimetype: string;
  };
}

const PKT = 'Asia/Karachi';

export default function MediaHubPage() {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterBucket, setFilterBucket] = useState('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Deletion State
  const [deleteRef, setDeleteRef] = useState<MediaFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/media', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setMedia(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedia(); }, []);

  // Filter & Pagination Logic
  const filteredMedia = media.filter(m => {
      const matchBucket = filterBucket === 'all' || m.bucket === filterBucket;
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      return matchBucket && matchSearch;
  });

  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage) || 1;
  const currentItems = filteredMedia.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search, filterBucket]);

  // Bulk Helpers
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(m => m.id));

  // Actions
  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    const prevItems = media.filter(m => selectedIds.includes(m.id));
    
    // Optimistic UI
    setMedia(media.filter(m => !selectedIds.includes(m.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
        const file = prevItems.find(m => m.id === id);
        if (file) {
          await fetch(`/api/media?bucket=${file.bucket}&name=${file.name}`, { method: 'DELETE' });
        }
      }
      showToast(`${toTrash.length} files moved to Trash.`, 'success', {
        action: async () => {
          const trashIds = prevItems.map(f => `${f.bucket}::trash/${f.name}`);
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: trashIds, resource: 'media' })
          });
          fetchMedia();
          showToast('Restored files successfully.', 'info');
        }
      });
    } catch (e) {
      showToast('Error sending files to Trash', 'error');
      fetchMedia();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetFile = deleteRef;

    try {
      const res = await fetch(`/api/media?bucket=${targetFile.bucket}&name=${targetFile.name}`, { method: 'DELETE' });
      if (res.ok) {
        setMedia(media.filter(m => m.id !== targetFile.id));
        const trashId = `${targetFile.bucket}::trash/${targetFile.name}`;
        showToast('File moved to Trash successfully', 'success', {
          action: async () => {
            await fetch('/api/admin/trash', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'restore', ids: [trashId], resource: 'media' })
            });
            fetchMedia();
            showToast('Restored file successfully.', 'info');
          }
        });
      } else {
        showToast('Error deleting file', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('System error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast('URL copied to clipboard!', 'success');
  };

  const bulkActions: BulkAction[] = [
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  const bucketFilterControl = (
    <select 
      value={filterBucket}
      onChange={e => setFilterBucket(e.target.value)}
      className="bg-slate-100 border-0 h-10 px-3 font-sans text-xs text-slate-600 rounded-lg focus:ring-2 focus:ring-[#FF6900]/20 outline-none cursor-pointer hidden sm:block"
    >
       <option value="all">All Folders</option>
       <option value="article-images">Article Images</option>
       <option value="akhbar-pages">E-Paper Pages</option>
       <option value="ads">Advertisements</option>
    </select>
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-16 font-sans text-xs" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-[#FF6900] text-3xl">folder_open</span>
             Media Library
          </h2>
          <p className="text-xs text-slate-450 mt-1">Manage images, documents, and assets</p>
        </div>
        <button 
          onClick={() => setShowUpload(!showUpload)}
          className="bg-[#FF6900] text-white px-5 py-2.5 rounded-md text-xs font-bold hover:bg-[#e05c00] shadow-md transition-transform active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">upload_file</span>
          {showUpload ? 'Close Uploader' : 'Upload Media'}
        </button>
      </header>

      {showUpload && (
         <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm mb-2">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Upload New File</h3>
            <div className="max-w-2xl mx-auto py-2">
               <MediaUploader 
                 bucket="article-images" 
                 onUpload={(url: string) => { showToast('Upload successful', 'success'); fetchMedia(); }} 
               />
               <p className="text-center text-[10px] text-slate-400 mt-2">Target Folder: article-images</p>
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
        searchPlaceholder="Search by filename..."
        extraControls={bucketFilterControl}
      />

      {loading ? (
        <div className="flex items-center justify-center p-12"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin"></span></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                  <th className="p-4 w-12 text-center"></th>
                  <th className="p-4 font-black">Preview</th>
                  <th className="p-4 font-black">Filename</th>
                  <th className="p-4 font-black text-center">Bucket / Directory</th>
                  <th className="p-4 font-black text-center">Size</th>
                  <th className="p-4 font-black text-center">Uploaded At</th>
                  <th className="p-4 font-black text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map((file) => (
                  <tr key={file.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(file.id) ? 'bg-orange-50/10' : ''}`}>
                    <td className="p-4 text-center border-r border-slate-5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(file.id)}
                        onChange={() => toggleSelect(file.id)}
                        className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                      />
                    </td>
                    <td className="p-4">
                      {file.type === 'image' || file.metadata?.mimetype?.startsWith('image') || file.name.match(/\.(png|jpe?g|gif|webp|svg)$/i) ? (
                        <div className="w-14 h-10 bg-slate-100 rounded-sm overflow-hidden border border-slate-200 shadow-sm">
                           <img src={file.url} alt={file.name} loading="lazy" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-14 h-10 bg-slate-100 rounded-sm border border-slate-200 flex flex-col items-center justify-center text-slate-400">
                           <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-slate-800 max-w-xs truncate">
                      <p className="font-sans font-medium text-left truncate">{file.name}</p>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-slate-150 px-2 py-0.5 text-slate-650 rounded text-[9px] font-bold border border-slate-200 uppercase font-mono inline-block">
                         {file.bucket}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                       <span className="font-mono text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-[10px]">
                         {file.metadata?.size ? (file.metadata.size / 1024).toFixed(1) + ' KB' : '—'}
                       </span>
                    </td>
                    <td className="p-4 text-center font-mono">
                       <p className="font-bold text-slate-850">
                          {new Date(file.created_at).toLocaleDateString('en-PK', { timeZone: PKT })}
                       </p>
                       <p className="text-[10px] text-slate-450 mt-0.5">
                          {new Date(file.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: PKT })}
                       </p>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1.5 justify-center">
                        <button
                          onClick={() => copyToClipboard(file.url)}
                          className="w-8 h-8 bg-blue-50 text-blue-600 flex items-center justify-center rounded-lg hover:bg-blue-100 shadow-sm transition-colors"
                          title="Copy URL Link"
                        >
                          <span className="material-symbols-outlined text-[16px]">content_copy</span>
                        </button>
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 bg-emerald-50 text-emerald-600 flex items-center justify-center rounded-lg hover:bg-emerald-100 shadow-sm transition-colors"
                          title="View file in browser"
                        >
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                        </a>
                        <button
                          onClick={() => setDeleteRef(file)}
                          className="w-8 h-8 bg-rose-50 text-rose-600 flex items-center justify-center rounded-lg hover:bg-rose-100 shadow-sm transition-colors"
                          title="Move to Trash"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {currentItems.length === 0 && !loading && (
                  <tr>
                    <td colSpan={7} className="p-20 text-center">
                      <div className="flex flex-col items-center gap-4 opacity-30 text-slate-400">
                        <span className="material-symbols-outlined text-6xl">image_not_supported</span>
                        <p className="text-sm font-bold">No media files found</p>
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
      )}

      <ConfirmModal
        isOpen={!!deleteRef}
        title="Move Media to Trash"
        message="Are you sure you want to move this file to Trash? You can restore it later."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );
}
