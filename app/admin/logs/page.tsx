'use client';
import { useState, useEffect, useCallback } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { useToast } from '@/components/shared/ToastProvider';

interface LogEntry {
  id: string;
  user_email: string;
  action: string;
  resource: string;
  resource_id: string | null;
  details: string | null;
  page: string | null;
  created_at: string;
}

const PKT = 'Asia/Karachi';

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-green-50 text-green-700 border-green-200',
  UPDATE: 'bg-blue-50 text-blue-700 border-blue-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
  RESTORE: 'bg-purple-50 text-purple-700 border-purple-200',
  PUBLISH: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DRAFT: 'bg-amber-50 text-amber-700 border-amber-200',
  LOGIN: 'bg-slate-100 text-slate-700 border-slate-200',
  BULK_DELETE: 'bg-rose-100 text-rose-900 border-rose-200',
  TOGGLE_FLAG: 'bg-orange-50 text-orange-700 border-orange-200',
  EXPORT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  BAN: 'bg-rose-100 text-rose-800 border-rose-200',
  UNBAN: 'bg-teal-50 text-teal-700 border-teal-200',
};

export default function ActivityLogsPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [filterResource, setFilterResource] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const [confirmConfig, setConfirmConfig] = useState<{ isOpen: boolean, actionType: 'selected' | 'all' | null }>({ isOpen: false, actionType: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(currentPage), limit: String(itemsPerPage) });
      if (search) params.set('search', search);
      if (filterResource) params.set('resource', filterResource);
      if (filterAction) params.set('action', filterAction);
      const res = await fetch(`/api/admin/logs?${params}`, { cache: 'no-store' });
      const data = await res.json();
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setTotal(data.total ?? 0);
    } catch (e) {
      console.error(e);
      showToast('Error loading activity logs', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, filterResource, filterAction]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);
  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search, filterResource, filterAction]);

  const totalPages = Math.ceil(total / itemsPerPage) || 1;

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === logs.length ? [] : logs.map(l => l.id));

  const executeClear = async () => {
    setIsDeleting(true);
    try {
      if (confirmConfig.actionType === 'all') {
        await fetch('/api/admin/logs?all=true', { method: 'DELETE' });
        showToast('All logs cleared forever', 'success');
      } else {
        await fetch(`/api/admin/logs?ids=${selectedIds.join(',')}`, { method: 'DELETE' });
        showToast(`${selectedIds.length} logs cleared successfully`, 'success');
      }
      setSelectedIds([]);
      fetchLogs();
    } catch(e) {
      showToast('Error clearing logs', 'error');
    } finally {
      setIsDeleting(false);
      setConfirmConfig({ isOpen: false, actionType: null });
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'delete', label: 'Delete Permanent', icon: 'delete_forever', onClick: () => setConfirmConfig({ isOpen: true, actionType: 'selected' }), variant: 'danger' }
  ];

  const extraFilters = (
    <div className="flex gap-2 w-full md:w-auto">
        <select
          value={filterResource}
          onChange={e => setFilterResource(e.target.value)}
          className="bg-slate-100 border-0 h-10 px-3 font-sans text-xs text-slate-600 rounded-lg focus:ring-2 focus:ring-[#FF6900]/20 outline-none cursor-pointer flex-1"
        >
          <option value="">All Resources</option>
          <option value="articles">Articles</option>
          <option value="akhbar">E-Paper</option>
          <option value="categories">Categories</option>
          <option value="ads">Advertisements</option>
          <option value="media">Media Library</option>
          <option value="subscribers">Subscribers</option>
          <option value="users">Users</option>
          <option value="backups">System Backups</option>
        </select>
        <select
          value={filterAction}
          onChange={e => setFilterAction(e.target.value)}
          className="bg-slate-100 border-0 h-10 px-3 font-sans text-xs text-slate-600 rounded-lg focus:ring-2 focus:ring-[#FF6900]/20 outline-none cursor-pointer flex-1"
        >
          <option value="">All Actions</option>
          <option value="CREATE">Create</option>
          <option value="UPDATE">Update</option>
          <option value="DELETE">Delete</option>
          <option value="RESTORE">Restore</option>
          <option value="PUBLISH">Publish</option>
          <option value="LOGIN">Login</option>
          <option value="EXPORT">Export</option>
        </select>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen font-sans text-xs" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[#FF6900] text-3xl">history</span>
            System Activity Logs
          </h2>
          <p className="text-xs text-slate-450 mt-1">
             A complete historical audit trail of actions taken across the administrator panels
          </p>
        </div>
        <button
          onClick={() => setConfirmConfig({ isOpen: true, actionType: 'all' })}
          className="bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-250 px-5 py-2.5 rounded-md text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
          Clear All Logs
        </button>
      </header>

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={logs.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search logs by user email or action detail..."
        extraControls={extraFilters}
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-black">Timestamp</th>
                <th className="p-4 font-black">Administrator Email</th>
                <th className="p-4 font-black text-center">Action Type</th>
                <th className="p-4 font-black text-center">Target Resource</th>
                <th className="p-4 font-black text-center">Operation Details</th>
                <th className="p-4 font-black text-center">Origin Path</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="p-16 text-center">
                  <div className="flex justify-center"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin inline-block" /></div>
                </td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={7} className="p-20 text-center">
                  <div className="flex flex-col items-center gap-4 opacity-30 text-slate-400">
                    <span className="material-symbols-outlined text-6xl">history</span>
                    <p className="text-sm font-bold">No activity logs found</p>
                  </div>
                </td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(log.id) ? 'bg-orange-50/10' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(log.id)}
                      onChange={() => toggleSelect(log.id)}
                      className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center font-mono">
                     <p className="font-bold text-slate-800">
                        {new Date(log.created_at).toLocaleDateString('en-PK', { timeZone: PKT })}
                     </p>
                     <p className="text-[10px] text-slate-450 mt-0.5">
                        {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', second: '2-digit', timeZone: PKT })}
                     </p>
                  </td>
                  <td className="p-4">
                     <span className="font-sans font-bold text-slate-850">{log.user_email}</span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-mono text-[9px] font-bold border inline-block ${ACTION_COLORS[log.action] ?? 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className="bg-slate-150 text-slate-650 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase font-mono inline-block border border-slate-200">
                      {log.resource}
                    </span>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-slate-800 line-clamp-2 leading-relaxed" title={log.details ?? ''}>{log.details ?? '—'}</p>
                  </td>
                  <td className="p-4 text-center">
                    <span className="font-mono text-[10px] text-slate-450">{log.page ?? '—'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {logs.length > 0 && (
           <AdminPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} className="my-6 flex justify-center" />
        )}
      </div>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="Clear Logs Permanently"
        message={confirmConfig.actionType === 'all' ? "Are you sure you want to delete ALL activity logs permanently? This operation is completely destructive and cannot be undone." : "Are you sure you want to delete the selected log entries?"}
        isPermanentOnly={true}
        onConfirm={executeClear}
        onCancel={() => setConfirmConfig({ isOpen: false, actionType: null })}
        loading={isDeleting}
      />
    </div>
  );
}
