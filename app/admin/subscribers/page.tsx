'use client';
import { useState, useEffect } from 'react';
import { Subscriber } from '@/types';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import { useToast } from '@/components/shared/ToastProvider';

export default function SubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Deletion State
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast } = useToast();

  const fetchSubscribers = async () => {
    try {
      const res = await fetch('/api/admin/subscribers', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setSubscribers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSubscribers(); }, []);

  // Filter & Pagination Logic
  const filtered = subscribers.filter(s =>
    !search ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search) ||
    (s.city || '').toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search]);

  // Bulk Helpers
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(s => s.id));

  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    
    // Optimistic UI
    setSubscribers(subscribers.filter(s => !selectedIds.includes(s.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
         await fetch(`/api/admin/subscribers?id=${id}`, { method: 'DELETE' }); 
      }
      showToast(`${toTrash.length} subscribers moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'subscribers' })
          });
          fetchSubscribers();
          showToast('Restored successfully!', 'info');
        }
      });
    } catch (e) {
      showToast('Error sending subscribers to Trash', 'error');
      fetchSubscribers();
    }
  };

  const handleBulkUpdate = async (isActive: boolean) => {
     const ids = [...selectedIds];
     try {
       await fetch('/api/admin/subscribers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids, is_active: isActive })
       });
       showToast(isActive ? 'Selected subscribers activated' : 'Selected subscribers deactivated', 'success');
       fetchSubscribers();
       setSelectedIds([]);
     } catch(e) {
       showToast('Update error', 'error');
     }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetSub = subscribers.find(s => s.id === deleteRef);

    try {
      const res = await fetch(`/api/admin/subscribers?id=${deleteRef}`, { method: 'DELETE' });
      if (res.ok) {
        setSubscribers(subscribers.filter(s => s.id !== deleteRef));
        showToast('Subscriber moved to Trash successfully', 'success', targetSub ? {
           action: async () => {
              await fetch('/api/admin/trash', {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({ action: 'restore', ids: [targetSub.id], resource: 'subscribers' })
              });
              fetchSubscribers();
              showToast('Subscriber restored successfully.', 'info');
           }
        } : undefined);
      } else {
        showToast('Error deleting subscriber', 'error');
      }
    } catch (e) {
      showToast('System error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'deactivate', label: 'Deactivate', icon: 'person_off', onClick: () => handleBulkUpdate(false) },
    { id: 'activate', label: 'Activate', icon: 'person', onClick: () => handleBulkUpdate(true), variant: 'success' },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  if (loading) return <div className="flex items-center justify-center p-12"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin"></span></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen font-sans" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-3xl text-[#FF6900]">group</span>
             WhatsApp & Alerts Subscribers
          </h2>
          <p className="text-xs text-slate-450 mt-1">Manage users receiving WhatsApp and email news alerts</p>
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
        searchPlaceholder="Search by name, phone, or city..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-black">Avatar</th>
                <th className="p-4 font-black">Name / Contact</th>
                <th className="p-4 font-black text-center">City / Topics</th>
                <th className="p-4 font-black text-center">Subscription Date</th>
                <th className="p-4 font-black text-center">Status</th>
                <th className="p-4 font-black text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.map((sub) => (
                <tr key={sub.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(sub.id) ? 'bg-orange-50/10' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(sub.id)}
                      onChange={() => toggleSelect(sub.id)}
                      className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                     <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-full border border-slate-200">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">person</span>
                     </div>
                  </td>
                  <td className="p-4 font-bold text-slate-800">
                    <p className="line-clamp-1">{sub.name}</p>
                    <p className="font-mono text-[10px] text-slate-500 font-medium tracking-wider mt-1">{sub.phone}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className="bg-slate-100 px-2.5 py-1 text-slate-600 rounded text-[10px] font-bold border border-slate-200">
                       {sub.city || 'Unknown'}
                    </span>
                    {sub.topics && sub.topics.length > 0 && (
                       <div className="flex flex-wrap gap-1 justify-center mt-2">
                         {sub.topics.map(t => (
                           <span key={t} className="text-[9px] bg-blue-50 text-blue-800 px-1 border border-blue-100 rounded-sm font-semibold">{t}</span>
                         ))}
                       </div>
                    )}
                  </td>
                  <td className="p-4 text-center">
                     <p className="font-mono text-slate-800 font-bold">
                        {new Date(sub.created_at || new Date()).toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' })}
                     </p>
                     <p className="text-[10px] text-slate-450 mt-0.5">
                        {new Date(sub.created_at || new Date()).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: 'Asia/Karachi' })}
                     </p>
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${sub.is_active !== false
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                    >
                      {sub.is_active !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <a
                        href={`https://wa.me/${sub.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-8 h-8 bg-emerald-50 text-emerald-600 flex items-center justify-center rounded-lg hover:bg-emerald-100 transition-colors shadow-sm"
                        title="WhatsApp Chat"
                      >
                        <span className="material-symbols-outlined text-[16px]">chat</span>
                      </a>
                      <button
                        onClick={() => setDeleteRef(sub.id)}
                        className="w-8 h-8 bg-rose-50 text-rose-600 flex items-center justify-center rounded-lg hover:bg-rose-100 transition-colors shadow-sm"
                        title="Move to Trash"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {currentItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-30 text-slate-400">
                      <span className="material-symbols-outlined text-6xl">group_off</span>
                      <p className="text-sm font-bold">No subscribers found</p>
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
        title="Move Subscriber to Trash"
        message="Are you sure you want to move this subscriber to Trash?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );
}
