'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import { useToast } from '@/components/shared/ToastProvider';

const PKT = 'Asia/Karachi';

export default function AdminAkhbarPage() {
  const [editions, setEditions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Delete
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');

  const { showToast } = useToast();

  const fetchEditions = async () => {
    try {
      const res = await fetch('/api/akhbar', { cache: 'no-store' });
      const data = await res.json();
      setEditions(Array.isArray(data) ? data : (data.editions || []));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEditions(); }, []);

  // Filter & Pagination Logic
  const filtered = editions.filter(e => {
    const matchesSearch = !search ||
      e.title?.includes(search) ||
      (e.city || '').toLowerCase().includes(search.toLowerCase()) ||
      e.edition_date?.includes(search);

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'published' && e.is_published) ||
      (statusFilter === 'draft' && !e.is_published);

    let matchesTime = true;
    if (timeFilter !== 'all') {
      const date = new Date(e.edition_date || e.created_at);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
      if (timeFilter === 'today') matchesTime = diffDays === 0;
      else if (timeFilter === 'week') matchesTime = diffDays <= 7;
      else if (timeFilter === 'month') matchesTime = diffDays <= 30;
    }

    return matchesSearch && matchesStatus && matchesTime;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search, statusFilter, timeFilter]);

  // Bulk Helpers
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(e => e.id));

  // Bulk Actions
  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    const prevItems = editions.filter(e => selectedIds.includes(e.id));

    // Optimistic UI
    setEditions(editions.filter(e => !selectedIds.includes(e.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
        await fetch(`/api/akhbar?id=${id}`, { method: 'DELETE' }); // Soft delete to trash
      }
      showToast(`${toTrash.length} editions moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'akhbar' })
          });
          fetchEditions();
          showToast('Editions restored successfully.', 'info');
        }
      });
    } catch (e) {
      showToast('Error sending editions to Trash.', 'error');
      fetchEditions();
    }
  };

  const handleBulkUpdate = async (payload: any, successMsg: string) => {
    const ids = [...selectedIds];
    try {
      await Promise.all(ids.map(id =>
        fetch('/api/akhbar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'update', id, ...payload })
        })
      ));
      showToast(successMsg, 'success');
      fetchEditions();
      setSelectedIds([]);
    } catch (error) {
      showToast('Error updating editions.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetEdition = editions.find(e => e.id === deleteRef);
    try {
      const res = await fetch(`/api/akhbar?id=${deleteRef}`, { method: 'DELETE' });
      if (res.ok) {
        setEditions(editions.filter(e => e.id !== deleteRef));
        showToast('E-Paper edition moved to Trash.', 'success', targetEdition ? {
          action: async () => {
            await fetch('/api/admin/trash', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'restore', ids: [targetEdition.id], resource: 'akhbar' })
            });
            fetchEditions();
            showToast('E-Paper edition restored successfully.', 'info');
          }
        } : undefined);
      } else {
        showToast('Failed to delete E-Paper edition.', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('System error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'draft', label: 'Set to Draft', icon: 'visibility_off', onClick: () => handleBulkUpdate({ is_published: false }, 'Editions set to Draft') },
    { id: 'publish', label: 'Publish', icon: 'public', onClick: () => handleBulkUpdate({ is_published: true }, 'Editions published successfully'), variant: 'success' },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  if (loading) return <div className="flex justify-center p-20"><span className="w-8 h-8 border-4 border-slate-200 border-t-[#FF6900] rounded-full animate-spin" /></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen text-xs" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FF6900] text-3xl">newspaper</span>
            E-Paper Editions
          </h2>
          <p className="text-xs text-slate-450 mt-1">Manage daily digital newspaper editions and pages</p>
        </div>
        <Link href="/admin/akhbar/upload" className="bg-[#FF6900] text-white px-5 py-2.5 rounded-md text-xs font-bold hover:bg-[#e05c00] active:scale-95 transition-all shadow-md flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">upload_file</span>
          Add New Edition
        </Link>
      </header>

      {/* Filters Bar */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-slate-650 font-bold mb-1">Status Filter</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full bg-white border border-slate-200 rounded h-10 px-3 outline-none focus:ring-1 focus:ring-[#FF6900] text-xs">
            <option value="all">All Statuses</option>
            <option value="published">Published Only</option>
            <option value="draft">Drafts Only</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-650 font-bold mb-1">Timeframe Filter</label>
          <select value={timeFilter} onChange={e => setTimeFilter(e.target.value)} className="w-full bg-white border border-slate-200 rounded h-10 px-3 outline-none focus:ring-1 focus:ring-[#FF6900] text-xs">
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>

      <BulkActionsBar
        selectedCount={selectedIds.length}
        totalCount={currentItems.length}
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search editions by title, city, or date..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-bold">Cover Preview</th>
                <th className="p-4 font-bold">Edition Title</th>
                <th className="p-4 font-bold text-center">Total Pages</th>
                <th className="p-4 font-bold text-center">Edition Date</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.map((edition) => (
                <tr key={edition.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(edition.id) ? 'bg-orange-50/10' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(edition.id)}
                      onChange={() => toggleSelect(edition.id)}
                      className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                    {edition.pages && edition.pages[0]?.image_url ? (
                      <img src={edition.pages[0].image_url} alt="Cover" className="w-12 h-16 object-cover border border-slate-200 shadow-sm rounded-lg" />
                    ) : (
                      <div className="w-12 h-16 bg-slate-100 flex items-center justify-center rounded-lg border border-slate-200">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">newspaper</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-bold text-slate-800">
                    <p className="line-clamp-2 text-sm">{edition.title || 'Nexus Daily E-Paper'}</p>
                    {edition.city && <p className="text-[10px] font-mono text-slate-450 mt-1">{edition.city}</p>}
                  </td>
                  <td className="p-4 text-center">
                    <span className="bg-slate-100 px-2.5 py-0.5 text-slate-650 rounded font-bold border border-slate-200 font-mono text-xs">
                      {edition.pages?.length || 0} Pages
                    </span>
                  </td>
                  <td className="p-4 text-center font-mono">
                    <p className="font-bold text-slate-800">
                      {new Date(edition.edition_date).toLocaleDateString('en-PK', { timeZone: PKT })}
                    </p>
                    <p className="text-[10px] text-slate-450 mt-0.5">
                      {new Date(edition.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: PKT })}
                    </p>
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${edition.is_published
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                    >
                      {edition.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <Link
                        href={`/admin/akhbar/${edition.id}`}
                        className="w-8 h-8 bg-blue-50 text-blue-600 flex items-center justify-center rounded-lg hover:bg-blue-100 transition-colors shadow-sm"
                        title="Edit Edition"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </Link>
                      <Link
                        href={`/akhbar?date=${edition.edition_date}`}
                        target="_blank"
                        className="w-8 h-8 bg-emerald-50 text-emerald-600 flex items-center justify-center rounded-lg hover:bg-emerald-100 transition-colors shadow-sm"
                        title="View Live Edition"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </Link>
                      <button
                        onClick={() => setDeleteRef(edition.id)}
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
                      <span className="material-symbols-outlined text-6xl">newspaper</span>
                      <p className="text-sm font-bold">No E-Paper editions found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <AdminPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="my-6 flex justify-center"
          />
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteRef}
        title="Move Edition to Trash"
        message="Are you sure you want to move this E-Paper edition to Trash? This can be undone later."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );
}
