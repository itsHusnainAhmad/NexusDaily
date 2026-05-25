'use client';
import { useState, useEffect } from 'react';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import { formatDateTimePK } from '@/lib/utils/date-pk';
import { useToast } from '@/components/shared/ToastProvider';

interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'unread' | 'read'>('all');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  
  // Modals
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [viewMessage, setViewMessage] = useState<Contact | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { showToast } = useToast();

  const fetchContacts = async () => {
    try {
      const res = await fetch('/api/contacts');
      if (!res.ok) {
        setContacts([]);
        return;
      }
      const data = await res.json();
      if (Array.isArray(data)) setContacts(data);
      else setContacts([]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchContacts(); }, []);

  const unreadCount = contacts.filter(c => c.status === 'unread').length;

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    try {
      const res = await fetch(`/api/contacts`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.ok) {
        setContacts(prev => prev.map(c => c.id === id ? { ...c, status: newStatus as any } : c));
        showToast(newStatus === 'read' ? 'Message marked as read' : 'Message marked as unread', 'info');
      }
    } catch (e) {
      showToast('Failed to update message status.', 'error');
    }
  };

  const handleBulkUpdate = async (status: 'read' | 'unread') => {
    const ids = [...selectedIds];
    try {
      await Promise.all(ids.map(id => fetch('/api/contacts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      })));
      showToast(`Selected messages marked as ${status === 'read' ? 'read' : 'unread'}.`, 'success');
      fetchContacts();
      setSelectedIds([]);
    } catch (e) {
      showToast('Failed to update messages.', 'error');
    }
  };

  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    setContacts(contacts.filter(c => !selectedIds.includes(c.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
        await fetch(`/api/contacts?id=${id}`, { method: 'DELETE' });
      }
      showToast(`${toTrash.length} messages moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'contacts' })
          });
          fetchContacts();
          showToast('Restore successful! Messages recovered.', 'info');
        }
      });
    } catch (e) {
      showToast('Failed to delete messages.', 'error');
      fetchContacts();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsProcessing(true);
    const targetMsg = contacts.find(c => c.id === deleteRef);
    try {
      const res = await fetch(`/api/contacts?id=${deleteRef}`, { method: 'DELETE' });
      const apiResult = await res.json();
      fetchContacts();
      
      if (!apiResult.permanent) {
        showToast('Message moved to Trash.', 'success', targetMsg ? {
           action: async () => {
              await fetch('/api/admin/trash', {
                 method: 'POST', headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({ action: 'restore', ids: [targetMsg.id], resource: 'contacts' })
              });
              fetchContacts();
              showToast('Message successfully restored.', 'info');
           }
        } : undefined);
      }
    } catch (e) {
      showToast('System Error', 'error');
    } finally {
      setIsProcessing(false);
      setDeleteRef(null);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name,Email,Phone,Status,Message,Date'];
    const rows = contacts.map(c => 
      `"${c.name}","${c.email || ''}","${c.phone || ''}","${c.status}","${c.message.replace(/"/g, '""')}","${new Date(c.created_at).toLocaleDateString()}"`
    );
    const blob = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `nexus_contacts_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const bulkActions: BulkAction[] = [
    { id: 'read', label: 'Mark as Read', icon: 'mark_email_read', onClick: () => handleBulkUpdate('read'), variant: 'success' },
    { id: 'unread', label: 'Mark as Unread', icon: 'mark_email_unread', onClick: () => handleBulkUpdate('unread') },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  // Filtering
  const filteredContacts = contacts.filter(c => {
    const s = search.toLowerCase();
    const matchSearch = c.name.toLowerCase().includes(s) || (c.phone||'').includes(s) || (c.email||'').toLowerCase().includes(s) || c.message.toLowerCase().includes(s);
    if (!matchSearch) return false;
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage) || 1;
  const currentItems = filteredContacts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search, filterStatus]);

  const handleSelectAll = () => setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(c => c.id));
  const toggleSelect = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const extraFilters = (
    <select 
      value={filterStatus}
      onChange={(e) => setFilterStatus(e.target.value as any)}
      className="bg-slate-100 border border-slate-200 h-12 px-4 font-sans text-sm text-slate-700 rounded-lg outline-none cursor-pointer w-full md:w-auto focus:border-[#38BDF8]"
    >
      <option value="all">All Messages</option>
      <option value="unread">New / Unread</option>
      <option value="read">Read Messages</option>
    </select>
  );

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="font-sans text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-4xl text-[#38BDF8]">contact_mail</span>
             Feedback Inbox & Contacts
          </h2>
          <p className="font-sans text-sm text-slate-500">
            Total Messages: <span className="font-semibold text-slate-800">{contacts.length}</span> &bull; 
            Unread: <span className="text-red-500 font-semibold">{unreadCount}</span>
          </p>
        </div>
        <button 
          onClick={handleExportCSV} 
          className="bg-[#1D6F42] text-white px-6 py-3 rounded-lg font-sans text-sm font-bold flex items-center gap-2 hover:bg-[#165a35] transition-all shadow-md active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">file_download</span>
          Export CSV Log
        </button>
      </header>

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={currentItems.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, email, phone or message content..."
        extraControls={extraFilters}
      />

      {loading ? (
        <div className="flex items-center justify-center h-64"><span className="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm border-collapse" dir="ltr">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <th className="p-4 w-12 text-center"></th>
                  <th className="p-4 font-bold">Avatar</th>
                  <th className="p-4 font-bold">User / Sender</th>
                  <th className="p-4 font-bold">Message Preview</th>
                  <th className="p-4 font-bold text-center">Date & Time</th>
                  <th className="p-4 font-bold text-center">Status</th>
                  <th className="p-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map((msg) => (
                  <tr key={msg.id} className={`transition-colors ${selectedIds.includes(msg.id) ? 'bg-blue-50/30' : msg.status === 'unread' ? 'bg-blue-50/10 font-bold' : 'hover:bg-slate-50/50'}`}>
                    <td className="p-4 text-center border-r border-slate-50">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(msg.id)}
                        onChange={() => toggleSelect(msg.id)}
                        className="w-4 h-4 accent-slate-900 cursor-pointer"
                      />
                    </td>
                    <td className="p-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm border border-slate-200 ${msg.status === 'unread' ? 'bg-[#38BDF8] text-[#0B0F19]' : 'bg-slate-100 text-slate-600'}`}>
                         {msg.name.charAt(0).toUpperCase()}
                      </div>
                    </td>
                    <td className="p-4 text-slate-900 max-w-xs">
                       <p className={`text-sm ${msg.status === 'unread' ? 'font-black text-slate-900' : 'font-bold text-slate-800'}`}>{msg.name}</p>
                       <div className="flex flex-wrap gap-2 mt-1">
                          {msg.phone && <span className="text-[11px] text-slate-400 flex items-center gap-0.5" dir="ltr"><span className="material-symbols-outlined text-[13px]">call</span> {msg.phone}</span>}
                          {msg.email && <span className="text-[11px] text-slate-400 flex items-center gap-0.5 truncate" dir="ltr"><span className="material-symbols-outlined text-[13px]">mail</span> {msg.email}</span>}
                       </div>
                    </td>
                    <td className="p-4 text-slate-600">
                       <p className={`text-xs line-clamp-2 max-w-sm ${msg.status === 'unread' ? 'font-semibold text-slate-800' : ''}`}>{msg.message}</p>
                    </td>
                    <td className="p-4 text-center text-slate-800" dir="ltr">
                       <p className="text-xs font-semibold">{formatDateTimePK(msg.created_at).split(',')[0]}</p>
                       <p className="text-[10px] text-slate-400 mt-0.5">{formatDateTimePK(msg.created_at).split(',')[1]}</p>
                    </td>
                    <td className="p-4 text-center">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-bold shadow-sm inline-block ${msg.status === 'unread' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-slate-50 text-slate-500 border border-slate-200'}`}>
                         {msg.status === 'unread' ? 'Unread' : 'Read'}
                       </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => setViewMessage(msg)}
                          className="w-9 h-9 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center shadow-sm"
                          title="Open Message Reader"
                        >
                           <span className="material-symbols-outlined text-[18px]">chrome_reader_mode</span>
                        </button>
                        <button
                          onClick={() => handleToggleStatus(msg.id, msg.status)}
                          className={`w-9 h-9 flex justify-center items-center rounded-lg transition-colors shadow-sm ${msg.status === 'unread' ? 'bg-blue-50 text-[#38BDF8] hover:bg-blue-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                          title="Toggle Status"
                        >
                           <span className="material-symbols-outlined text-[18px]">{msg.status === 'unread' ? 'mark_email_read' : 'mark_email_unread'}</span>
                        </button>
                        <button
                          onClick={() => setDeleteRef(msg.id)}
                          className="w-9 h-9 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center shadow-sm"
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
                        <span className="material-symbols-outlined text-8xl text-slate-300">contact_mail</span>
                        <p className="font-sans text-xl font-bold text-slate-400">No feedback messages found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredContacts.length > 0 && (
             <AdminPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} className="my-6 flex justify-center" />
          )}
        </div>
      )}

      {/* Message Reader Modal */}
      {viewMessage && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4" dir="ltr" onClick={() => setViewMessage(null)}>
            <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-2xl text-left animate-in fade-in zoom-in-95 duration-200 border border-slate-200" onClick={(e) => e.stopPropagation()}>
               <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center text-xl font-bold">
                         {viewMessage.name.charAt(0).toUpperCase()}
                     </div>
                     <div>
                        <h3 className="font-sans text-xl font-black text-slate-900">{viewMessage.name}</h3>
                        <p className="font-sans text-xs text-slate-400 mt-1" dir="ltr">{viewMessage.email || 'No Email'} | {viewMessage.phone || 'No Phone Number'}</p>
                     </div>
                  </div>
                  <button onClick={() => setViewMessage(null)} className="w-10 h-10 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors">
                     <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
               </div>
               
               <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl relative">
                  <span className="material-symbols-outlined absolute top-4 right-4 text-slate-400 opacity-20 text-5xl">format_quote</span>
                  <p className="font-sans text-sm text-slate-700 leading-relaxed whitespace-pre-wrap relative z-10">{viewMessage.message}</p>
               </div>
               
               <div className="flex justify-between items-center mt-6">
                  <span className="font-sans text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded border border-slate-200" dir="ltr">
                     {formatDateTimePK(viewMessage.created_at)}
                  </span>
                  <button onClick={() => {
                        handleToggleStatus(viewMessage.id, viewMessage.status);
                        setViewMessage(null);
                     }}
                     className="bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white px-6 py-2.5 rounded-lg font-sans text-xs font-bold transition-all shadow-sm"
                  >
                     {viewMessage.status === 'unread' ? 'Mark as Read' : 'Close Reader'}
                  </button>
               </div>
            </div>
         </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteRef}
        title="Move Message to Trash"
        message="Are you sure you want to move this contact message to Trash?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isProcessing}
      />
    </div>
  );
}
