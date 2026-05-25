'use client';
import { useState, useEffect } from 'react';
import { useToast } from "@/components/shared/ToastProvider";
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';

interface TrashItem {
  id: string;
  title: string;
  type: string;
  resource: string;
  deleted_at: string;
  preview_url?: string;
}

const PKT = 'Asia/Karachi';

export default function TrashBin() {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{isOpen: boolean, type: 'empty' | 'delete' | null, title: string, msg: string}>({ isOpen: false, type: null, title: '', msg: '' });

  const { showToast } = useToast();

  const fetchTrash = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trash', { cache: 'no-store' });
      const data = await res.json();
      setItems(data.items || []);
      setSelectedIds([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrash(); }, []);

  // Filter & Pagination Logic
  const filteredItems = items.filter(i => 
    !search || 
    i.title.toLowerCase().includes(search.toLowerCase()) || 
    i.type.toLowerCase().includes(search.toLowerCase()) ||
    i.resource.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const currentItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search]);

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(i => i.id));

  const handleAction = async (action: 'restore' | 'delete_permanently', targetIds: string[]) => {
    setIsProcessing(true);
    try {
      // Group by resource
      const resourceMap: Record<string, string[]> = {};
      targetIds.forEach(id => {
         if (targetIds[0] === 'ALL') return;
         const item = items.find(i => i.id === id);
         if (item) {
             if (!resourceMap[item.resource]) resourceMap[item.resource] = [];
             resourceMap[item.resource].push(item.id);
         }
      });

      if (targetIds[0] === 'ALL') {
          // Empty all
          const groups = ['articles', 'categories', 'subscribers', 'ads', 'media', 'akhbar'];
          for (const res of groups) {
             const ids = items.filter(i => i.resource === res).map(i => i.id);
             if (ids.length) {
                await fetch('/api/admin/trash', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action: 'empty', ids, resource: res }) });
             }
          }
      } else {
          // Batch process by resource
          for (const res of Object.keys(resourceMap)) {
             await fetch('/api/admin/trash', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ action, ids: resourceMap[res], resource: res }) });
          }
      }
      
      const successMsg = action === 'restore' ? 'Items restored successfully' : 'Permanently deleted';
      
      if (action === 'delete_permanently') {
         showToast(successMsg, 'success');
      } else {
         showToast(successMsg, 'success');
      }
      fetchTrash();
    } catch (e) {
      showToast('Operation failed', 'error');
    } finally {
      setIsProcessing(false);
      setConfirmConfig({...confirmConfig, isOpen: false});
      setSelectedIds([]);
    }
  };

  const getApproxSize = (item: TrashItem) => {
     const kb = ((item.title.length + item.type.length) * 2 / 1024) + 0.5;
     return kb.toFixed(1) + ' KB';
  };

  const getResourceLabel = (res: string) => {
    switch(res) {
      case 'articles': return 'Article';
      case 'categories': return 'Category';
      case 'subscribers': return 'Subscriber';
      case 'ads': return 'Advertisement';
      case 'media': return 'Media File';
      case 'akhbar': return 'E-Paper Page';
      default: return res;
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'restore', label: 'Restore', icon: 'restore_from_trash', onClick: () => handleAction('restore', selectedIds), variant: 'success' },
    { id: 'delete', label: 'Delete Forever', icon: 'delete_forever', onClick: () => setConfirmConfig({ isOpen: true, type: 'delete', title: 'Delete Permanently', msg: 'Are you sure you want to permanently delete these items? This action cannot be undone!' }), variant: 'danger' }
  ];

  const emptyTrashControls = (
    <button 
      onClick={() => setConfirmConfig({ isOpen: true, type: 'empty', title: 'Empty Trash Bin', msg: 'Are you sure you want to empty the trash bin? All items will be permanently erased!' })}
      disabled={items.length === 0}
      className="bg-slate-50 text-slate-600 px-4 py-2 h-10 rounded-xl font-sans text-xs font-bold border border-slate-200 hover:bg-slate-100 disabled:opacity-50 active:scale-95 transition-all flex items-center gap-2"
    >
      <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
      <span className="hidden sm:inline">Empty Trash</span>
    </button>
  );

  if (loading) return <div className="flex items-center justify-center p-12"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin"></span></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen font-sans" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl text-[#FF6900]">delete</span>
            Trash Bin
          </h2>
          <p className="text-xs text-slate-450 mt-1">Manage deleted items (automatically purged after 30 days)</p>
        </div>
      </header>

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={currentItems.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search deleted items..."
        extraControls={emptyTrashControls}
      />

      {filteredItems.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl p-16 flex flex-col items-center justify-center text-center">
            <span className="material-symbols-outlined text-6xl text-slate-200">recycling</span>
            <h3 className="font-sans text-sm font-bold text-slate-400 mt-4">Trash bin is empty</h3>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                  <th className="p-4 w-12 text-center"></th>
                  <th className="p-4 font-black">Preview</th>
                  <th className="p-4 font-black">Title / Name</th>
                  <th className="p-4 font-black text-center">Source Type</th>
                  <th className="p-4 font-black text-center">Deleted Date</th>
                  <th className="p-4 font-black text-center">Approx. Size</th>
                  <th className="p-4 font-black text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map(item => (
                  <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(item.id) ? 'bg-orange-50/10' : ''}`}>
                    <td className="p-4 text-center border-r border-slate-50">
                      <input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelect(item.id)} className="w-4 h-4 accent-[#FF6900] cursor-pointer" />
                    </td>
                    <td className="p-4">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-205 flex items-center justify-center">
                        {item.preview_url && !item.preview_url.startsWith('undefined') && !item.preview_url.endsWith('/') ? (
                          <img src={item.preview_url.startsWith('http') ? item.preview_url : `${process.env.NEXT_PUBLIC_SUPABASE_URL || ''}/storage/v1/object/public/${item.preview_url}`} alt="preview" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
                        ) : null}
                        <span className={`material-symbols-outlined text-[20px] text-slate-400 ${item.preview_url && !item.preview_url.startsWith('undefined') && !item.preview_url.endsWith('/') ? 'hidden' : ''}`}>
                          {item.resource === 'articles' ? 'article' : item.resource === 'categories' ? 'category' : item.resource === 'ads' ? 'ad' : item.resource === 'media' ? 'image' : item.resource === 'akhbar' ? 'newspaper' : 'person'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800">
                       <p className="truncate max-w-sm">{item.title}</p>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold border border-slate-200">
                         {getResourceLabel(item.resource)}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                       <p className="font-mono text-slate-800 font-bold">{new Date(item.deleted_at).toLocaleDateString('en-PK', { timeZone: PKT })}</p>
                       <p className="text-[10px] text-slate-450 mt-0.5">{new Date(item.deleted_at).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: PKT })}</p>
                    </td>
                    <td className="p-4 text-center font-mono text-slate-500">
                       <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{getApproxSize(item)}</span>
                    </td>
                    <td className="p-4">
                       <div className="flex gap-2 justify-center">
                          <button onClick={() => handleAction('restore', [item.id])} disabled={isProcessing} className="w-8 h-8 bg-green-50 text-green-600 flex items-center justify-center rounded-lg hover:bg-green-100 transition-colors shadow-sm" title="Restore">
                             <span className="material-symbols-outlined text-[16px]">restore_from_trash</span>
                          </button>
                          <button onClick={() => { setSelectedIds([item.id]); setConfirmConfig({ isOpen: true, type: 'delete', title: 'Delete Permanently', msg: 'Are you sure you want to permanently delete this item? This action is irreversible!' }) }} disabled={isProcessing} className="w-8 h-8 bg-rose-50 text-rose-600 flex flex-col items-center justify-center rounded-lg hover:bg-rose-100 transition-colors shadow-sm" title="Delete Forever">
                             <span className="material-symbols-outlined text-[16px]">delete_forever</span>
                          </button>
                       </div>
                    </td>
                  </tr>
                ))}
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
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.title}
        message={confirmConfig.msg}
        isPermanentOnly={true}
        onConfirm={() => {
             if(confirmConfig.type === 'empty') handleAction('delete_permanently', ['ALL']);
             if(confirmConfig.type === 'delete') handleAction('delete_permanently', selectedIds);
        }}
        onCancel={() => setConfirmConfig({...confirmConfig, isOpen: false})}
        loading={isProcessing}
      />
    </div>
  );
}
