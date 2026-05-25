'use client';
import { useState, useEffect, useCallback } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { useToast } from '@/components/shared/ToastProvider';

interface AdminUser {
  id: string;
  email: string;
  display_name: string;
  role: string;
  is_banned: boolean;
  permissions: Record<string, boolean>;
  created_at: string;
}

const PKT = 'Asia/Karachi';

const PERMISSION_LABELS: Record<string, string> = {
  full_access: 'Full Access (All)',
  news_read: 'Read Articles',
  news_write: 'Write/Edit Articles',
  news_delete: 'Delete Articles',
  akhbar_access: 'E-Paper Access',
  ads_access: 'Ads Access',
  media_access: 'Media Access',
};

const DEFAULT_USER_PERMS: Record<string, boolean> = {
  full_access: false,
  news_read: true,
  news_write: true,
  news_delete: false,
  akhbar_access: false,
  ads_access: false,
  media_access: false,
};

export default function UserManagementPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Pagination
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Modal state
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | null; user?: AdminUser }>({ type: null });
  const [formData, setFormData] = useState({
    email: '', password: '', display_name: '', role: 'editor', permissions: { ...DEFAULT_USER_PERMS }
  });

  // Deletion State
  const [deleteRef, setDeleteRef] = useState<AdminUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(currentPage), limit: String(itemsPerPage) });
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/users?${params}`, { cache: 'no-store' });
      const data = await res.json();
      setUsers(Array.isArray(data.users) ? data.users : []);
      setTotal(data.total ?? 0);
    } catch (e) {
      console.error(e);
      showToast('Error loading users', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search]);

  const totalPages = Math.ceil(total / itemsPerPage) || 1;

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === users.length ? [] : users.map(u => u.id));

  const openCreate = () => {
    setFormData({ email: '', password: '', display_name: '', role: 'editor', permissions: { ...DEFAULT_USER_PERMS } });
    setModal({ type: 'create' });
  };

  const openEdit = (user: AdminUser) => {
    setFormData({
      email: user.email,
      password: '',
      display_name: user.display_name ?? '',
      role: user.role,
      permissions: { ...DEFAULT_USER_PERMS, ...(user.permissions ?? {}) },
    });
    setModal({ type: 'edit', user });
  };

  const handleSave = async () => {
    if (modal.type === 'create') {
      if (!formData.email || !formData.password) {
        showToast('Email and password are required', 'error'); return;
      }
      const res = await fetch('/api/admin/users', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
      });
      if (res.ok) { showToast('User created successfully', 'success'); fetchUsers(); setModal({ type: null }); }
      else showToast((await res.json()).error, 'error');
    } else {
      const res = await fetch('/api/admin/users', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: modal.user?.id, ...formData })
      });
      if (res.ok) { showToast('User updated successfully', 'success'); fetchUsers(); setModal({ type: null }); }
      else showToast((await res.json()).error, 'error');
    }
  };

  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    const prevItems = users.filter(u => selectedIds.includes(u.id));
    setUsers(users.filter(u => !selectedIds.includes(u.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
         await fetch(`/api/admin/users?id=${id}&trash=true`, { method: 'DELETE' }); 
      }
      showToast(`${toTrash.length} users moved to Trash.`, 'success', {
        action: async () => {
           showToast('Restoring users...', 'info');
           fetchUsers();
        }
      });
    } catch (e) {
      showToast('Error sending users to Trash', 'error');
      fetchUsers();
    }
  };

  const handleBulkUpdate = async (isBanned: boolean) => {
     const ids = [...selectedIds];
     try {
       for (const id of ids) {
         await fetch('/api/admin/users', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, is_banned: isBanned })
         });
       }
       showToast(isBanned ? 'Users banned successfully' : 'Users restored successfully', 'success');
       fetchUsers();
       setSelectedIds([]);
     } catch(e) {
       showToast('Update error', 'error');
     }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/users?id=${deleteRef.id}&trash=true`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== deleteRef.id));
        showToast('User moved to Trash successfully', 'success');
      } else {
        showToast('Error deleting user', 'error');
      }
    } catch (e) {
      showToast('System error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'ban', label: 'Ban User', icon: 'block', onClick: () => handleBulkUpdate(true), variant: 'danger' },
    { id: 'unban', label: 'Restore User', icon: 'check_circle', onClick: () => handleBulkUpdate(false), variant: 'success' },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen font-sans" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-3xl text-[#FF6900]">admin_panel_settings</span>
             User Management
          </h2>
          <p className="text-xs text-slate-450 mt-1">Control permissions and credentials for editors and administrators</p>
        </div>
        <button 
          onClick={openCreate}
          className="bg-[#FF6900] text-white px-6 py-2.5 rounded-md text-xs font-bold hover:bg-[#e05c00] transition-all shadow-md active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px]">person_add</span>
          Create New User
        </button>
      </header>

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={users.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or email..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-black">Avatar</th>
                <th className="p-4 font-black">Name / Email</th>
                <th className="p-4 font-black text-center">Role / Permissions</th>
                <th className="p-4 font-black text-center">Date Created</th>
                <th className="p-4 font-black text-center">Status</th>
                <th className="p-4 font-black text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                 <tr>
                    <td colSpan={7} className="p-12 text-center">
                       <span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin inline-block"></span>
                    </td>
                 </tr>
              ) : users.length === 0 ? (
                 <tr>
                    <td colSpan={7} className="p-20 text-center">
                       <div className="flex flex-col items-center gap-4 opacity-30 text-slate-400">
                         <span className="material-symbols-outlined text-6xl">group_off</span>
                         <p className="text-sm font-bold">No users found</p>
                       </div>
                    </td>
                 </tr>
              ) : users.map(user => (
                 <tr key={user.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(user.id) ? 'bg-orange-50/10' : ''}`}>
                    <td className="p-4 text-center border-r border-slate-50">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(user.id)}
                        onChange={() => toggleSelect(user.id)}
                        className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                      />
                    </td>
                    <td className="p-4">
                       <div className="w-10 h-10 bg-slate-100 flex items-center justify-center rounded-full border border-slate-200">
                          <span className="material-symbols-outlined text-slate-400 text-[20px]">manage_accounts</span>
                       </div>
                    </td>
                    <td className="p-4 font-bold text-slate-800">
                       <p>{user.display_name || 'Unknown'}</p>
                       <p className="text-[10px] font-mono text-slate-500 mt-0.5">{user.email}</p>
                    </td>
                    <td className="p-4 text-center">
                       {user.permissions?.full_access ? (
                           <span className="bg-slate-900 px-2.5 py-1 text-white rounded text-[10px] font-bold border border-slate-800 inline-block">Full Access (All)</span>
                       ) : (
                           <span className="bg-slate-100 px-2.5 py-1 text-slate-600 rounded text-[10px] font-bold border border-slate-200 inline-block">Limited Access</span>
                       )}
                    </td>
                    <td className="p-4 text-center">
                       <p className="font-mono text-slate-800 font-bold">
                          {new Date(user.created_at).toLocaleDateString('en-PK', { timeZone: PKT })}
                       </p>
                       <p className="text-[10px] text-slate-450 mt-0.5">
                          {new Date(user.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: PKT })}
                       </p>
                    </td>
                    <td className="p-4 text-center">
                       <span
                         className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${!user.is_banned
                             ? 'bg-green-50 text-green-700 border border-green-200'
                             : 'bg-rose-50 text-rose-700 border border-rose-200'
                           }`}
                       >
                         {!user.is_banned ? 'Active' : 'Banned'}
                       </span>
                    </td>
                    <td className="p-4">
                       <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => openEdit(user)}
                            className="w-8 h-8 bg-blue-50 text-blue-600 flex items-center justify-center rounded-lg hover:bg-blue-100 shadow-sm transition-colors"
                            title="Edit Permissions"
                          >
                             <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>
                          <button
                            onClick={() => setDeleteRef(user)}
                            className="w-8 h-8 bg-rose-50 text-rose-600 flex items-center justify-center rounded-lg hover:bg-rose-100 shadow-sm transition-colors"
                            title="Move to Trash"
                          >
                             <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                       </div>
                    </td>
                 </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {users.length > 0 && (
          <AdminPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} className="my-6 flex justify-center" />
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteRef}
        title="Move User to Trash"
        message="Are you sure you want to revoke this user's access and move them to Trash?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />

      {/* CREATE / EDIT MODAL */}
      {modal.type && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" dir="ltr">
           <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 lg:p-8">
              <h2 className="text-slate-900 text-lg font-black mb-6">
                 {modal.type === 'create' ? 'Create New User' : 'Edit User Permissions'}
              </h2>
              
              <div className="space-y-4 text-xs text-slate-650">
                 <div>
                    <label className="font-bold mb-1.5 block text-slate-800">Display Name</label>
                    <input type="text" value={formData.display_name} onChange={e => setFormData({ ...formData, display_name: e.target.value })} className="w-full h-10 bg-slate-50 rounded-lg border border-slate-200 px-4 focus:border-[#FF6900] outline-none transition-colors" />
                 </div>
                 <div>
                    <label className="font-bold mb-1.5 block text-slate-800">Email Address</label>
                    <input type="email" disabled={modal.type === 'edit'} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full h-10 bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 rounded-lg border border-slate-200 px-4 font-mono outline-none focus:border-[#FF6900] transition-colors" />
                 </div>
                 <div>
                    <label className="font-bold mb-1.5 block text-slate-800">{modal.type === 'edit' ? 'New Password (Optional)' : 'Password'}</label>
                    <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="w-full h-10 bg-slate-50 rounded-lg border border-slate-200 px-4 outline-none focus:border-[#FF6900] transition-colors" />
                 </div>
                 
                 <div className="pt-4 border-t border-slate-100 mt-6">
                    <h3 className="font-bold text-sm text-slate-800 mb-3">Permissions & Access Rights</h3>
                    <div className="grid sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                       <label className="flex items-center gap-3 col-span-2 pb-2 border-b border-slate-200/60">
                          <input type="checkbox" checked={formData.permissions.full_access as boolean} onChange={e => setFormData({...formData, permissions: {...formData.permissions, full_access: e.target.checked}})} className="w-4 h-4 accent-[#FF6900]" />
                          <span className="font-bold text-[#FF6900]">Full Access (Super Admin)</span>
                       </label>
                       {Object.entries(PERMISSION_LABELS).filter(([k]) => k !== 'full_access').map(([key, label]) => (
                          <label key={key} className={`flex items-center gap-3 ${formData.permissions.full_access ? 'opacity-50' : ''}`}>
                             <input type="checkbox" disabled={formData.permissions.full_access as boolean} checked={formData.permissions[key as keyof typeof formData.permissions] as boolean} onChange={e => setFormData({...formData, permissions: {...formData.permissions, [key]: e.target.checked}})} className="w-4 h-4 accent-[#FF6900]" />
                             <span>{label}</span>
                          </label>
                       ))}
                    </div>
                 </div>
                 
                 <div className="flex justify-end gap-3 pt-6 w-full">
                    <button onClick={() => setModal({ type: null })} className="bg-slate-50 border border-slate-200 text-slate-600 px-6 py-2.5 rounded-lg font-bold hover:bg-slate-100 flex-1 transition-colors">Cancel</button>
                    <button onClick={handleSave} className="bg-[#FF6900] text-white px-6 py-2.5 rounded-lg font-bold hover:bg-[#e05c00] flex-1 shadow-lg transition-colors">Save User</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
