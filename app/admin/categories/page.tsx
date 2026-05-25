'use client';
import { useState, useEffect } from 'react';
import { CategoryItem } from '@/types';
import { useToast } from "@/components/shared/ToastProvider";
import ConfirmModal from '@/components/admin/ConfirmModal';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import AdminPagination from '@/components/admin/AdminPagination';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Refined Form State
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ slug: '', label: '', color: '#FF6900', sort_order: 0, parent_id: '' });
  
  // Bulk Actions & Search
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  
  // Deletion
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { showToast } = useToast();

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
      } else {
        setCategories([]);
        if (data?.error) showToast(data.error, 'error');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const resetForm = () => {
    setForm({ slug: '', label: '', color: '#FF6900', sort_order: 0, parent_id: '' });
    setShowForm(false);
    setEditingId(null);
  };

  const handleSave = async (currentFormState = form, isRevert = false, currentEditingId = editingId) => {
    if (!currentFormState.slug.trim() || !currentFormState.label.trim()) return showToast('Slug and Category Name are required', 'error');
    setSaving(true);
    try {
      if (currentEditingId) {
        const oldCat = categories.find(c => c.id === currentEditingId);
        await fetch('/api/categories', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: currentEditingId, ...currentFormState }),
        });
        
        if (!isRevert) {
          showToast('Category updated successfully!', 'success', oldCat ? {
            action: async () => {
               await handleSave({
                  slug: oldCat.slug, label: oldCat.label, color: oldCat.color,
                  sort_order: oldCat.sort_order, parent_id: oldCat.parent_id || ''
               }, true, currentEditingId);
               showToast('Reverted to previous state.', 'info');
            }
          } : undefined);
        }
      } else {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentFormState),
        });
        const newData = await res.json();
        
        if (!isRevert && res.ok && newData.id) {
          showToast('New category created successfully!', 'success', {
            action: async () => {
              await fetch(`/api/categories?id=${newData.id}&permanent=true`, { method: 'DELETE' });
              fetchCategories();
              showToast('Category deleted successfully.', 'info');
            }
          });
        }
      }
      if (!isRevert) resetForm();
      fetchCategories();
    } catch (e) { 
      showToast('Failed to save category.', 'error');
    } finally { setSaving(false); }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetCat = categories.find(c => c.id === deleteRef);
    try {
      await fetch(`/api/categories?id=${deleteRef}`, { method: 'DELETE' });
      fetchCategories();
      showToast('Category moved to Trash.', 'success', targetCat ? {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: [targetCat.id], resource: 'categories' }),
          });
          fetchCategories();
          showToast('Restored category successfully.', 'info');
        }
      } : undefined);
    } catch {
      showToast('An error occurred.', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  // Bulk Actions logic
  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    const prevItems = categories.filter(c => selectedIds.includes(c.id));
    setCategories(categories.filter(c => !selectedIds.includes(c.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
        await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
      }
      showToast(`${toTrash.length} categories moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'categories' })
          });
          fetchCategories();
          showToast('Restored all categories successfully.', 'info');
        }
      });
    } catch (e) {
      showToast('An error occurred.', 'error');
      fetchCategories();
    }
  };

  const handleBulkUpdate = async (payload: any, successMsg: string) => {
    const ids = [...selectedIds];
    try {
      await Promise.all(ids.map(id => fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload })
      })));
      showToast(successMsg, 'success');
      fetchCategories();
      setSelectedIds([]);
    } catch (error) {
      showToast('Error updating categories.', 'error');
    }
  };

  const bulkActions: BulkAction[] = [
    { id: 'publish', label: 'Activate', icon: 'visibility', onClick: () => handleBulkUpdate({ is_active: true }, 'Categories activated successfully'), variant: 'success' },
    { id: 'draft', label: 'Deactivate', icon: 'visibility_off', onClick: () => handleBulkUpdate({ is_active: false }, 'Categories deactivated successfully') },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  const handleSelectAll = () => setSelectedIds(selectedIds.length === flatCategories.length ? [] : flatCategories.map(c => c.id));
  const toggleSelect = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setForm({ slug: cat.slug, label: cat.label, color: cat.color, sort_order: cat.sort_order, parent_id: cat.parent_id || '' });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const matchesSearch = (c: CategoryItem) => !search || c.label.includes(search) || c.slug.toLowerCase().includes(search.toLowerCase());
  
  let flatCategories: (CategoryItem & { isChild: boolean })[] = [];
  categories.filter(c => !c.parent_id && matchesSearch(c)).forEach(parent => {
    flatCategories.push({ ...parent, isChild: false });
    categories.filter(sub => sub.parent_id === parent.id && matchesSearch(sub)).forEach(child => {
      flatCategories.push({ ...child, isChild: true });
    });
  });

  const totalPages = Math.ceil(flatCategories.length / itemsPerPage) || 1;
  const currentItems = flatCategories.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search]);

  if (loading) return <div className="flex justify-center p-20"><span className="w-8 h-8 border-4 border-slate-200 border-t-[#FF6900] rounded-full animate-spin" /></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 min-h-screen font-sans text-xs" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight flex items-center gap-2">
             <span className="material-symbols-outlined text-[#FF6900] text-3xl">category</span>
             Categories Management
          </h2>
          <p className="text-xs text-slate-450 mt-1">Create, update, or remove categories to classify articles.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="bg-[#FF6900] text-white px-5 py-2.5 rounded-md text-xs font-bold flex items-center gap-2 hover:bg-[#e05c00] active:scale-95 transition-all shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            New Category
          </button>
        )}
      </header>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-4 mb-4">
          <h3 className="text-sm font-bold text-slate-900 mb-2">{editingId ? 'Edit Category' : 'Create New Category'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="font-bold text-xs text-slate-600 block mb-1">Category Name</label>
              <input
                value={form.label}
                onChange={e => setForm({...form, label: e.target.value})}
                placeholder="e.g. Sports"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-xs text-slate-600 block mb-1">Slug (English URL)</label>
              <input
                value={form.slug}
                onChange={e => setForm({...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                placeholder="e.g. sports"
                dir="ltr"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs font-mono"
              />
            </div>
            <div>
              <label className="font-bold text-xs text-slate-600 block mb-1">Brand Color Theme</label>
              <div className="flex items-center gap-3 h-10 border border-slate-200 bg-slate-50 rounded-lg p-1 px-4">
                <input
                  type="color"
                  value={form.color}
                  onChange={e => setForm({...form, color: e.target.value})}
                  className="w-8 h-6 rounded cursor-pointer border border-slate-350 bg-white p-0.5"
                />
                <span className="font-mono text-xs text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-100">{form.color}</span>
              </div>
            </div>
            <div>
              <label className="font-bold text-xs text-slate-600 block mb-1">Parent Category</label>
              <select
                value={form.parent_id}
                onChange={e => setForm({...form, parent_id: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs"
              >
                <option value="">None (Top-Level Category)</option>
                {categories.filter(c => !c.parent_id && c.id !== editingId).map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-xs text-slate-600 block mb-1">Navigation Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={e => setForm({...form, sort_order: parseInt(e.target.value) || 0})}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg h-10 px-4 outline-none focus:border-[#FF6900] focus:ring-1 focus:ring-[#FF6900] text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-6">
            <button
              onClick={() => handleSave()}
              disabled={saving}
              className="bg-[#FF6900] text-white px-6 py-2.5 rounded-lg text-xs font-bold hover:bg-[#e05c00] disabled:opacity-50 active:scale-95 transition-all outline-none"
            >
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mx-6" /> : editingId ? 'Save Changes' : 'Create Category'}
            </button>
            <button onClick={resetForm} className="px-5 py-2.5 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50 text-slate-600 transition-all outline-none">
              Cancel
            </button>
          </div>
        </div>
      )}

      <BulkActionsBar 
        selectedCount={selectedIds.length} 
        totalCount={flatCategories.length} 
        onSelectAll={handleSelectAll}
        onClearSelection={() => setSelectedIds([])}
        actions={bulkActions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by category name or slug..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-bold">Color Theme</th>
                <th className="p-4 font-bold">Category Title / Slug</th>
                <th className="p-4 font-bold text-center">Sort Order</th>
                <th className="p-4 font-bold text-center">Created At</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.map((cat) => (
                <tr key={cat.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(cat.id) ? 'bg-orange-50/10' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(cat.id)}
                      onChange={() => toggleSelect(cat.id)}
                      className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                    <div className="w-8 h-8 rounded-full border border-slate-200 shadow-sm flex items-center justify-center bg-white">
                       <div className="w-5 h-5 rounded-full" style={{ backgroundColor: cat.color }}></div>
                    </div>
                  </td>
                  <td className={`p-4 text-slate-900 ${cat.isChild ? 'pl-10' : ''}`}>
                    <div className="flex items-center gap-2">
                       {cat.isChild && <span className="material-symbols-outlined text-slate-400">subdirectory_arrow_right</span>}
                       <div>
                         <p className={`text-sm font-bold ${!cat.is_active ? 'opacity-50' : ''}`}>{cat.label}</p>
                         <p className={`text-xs font-mono text-slate-450 ${!cat.is_active ? 'opacity-50' : ''}`}>{cat.slug}</p>
                       </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <span className="font-mono text-xs px-2 py-0.5 bg-slate-100 rounded font-bold text-slate-650 border border-slate-200">
                        {cat.sort_order}
                    </span>
                  </td>
                  <td className="p-4 text-center font-mono">
                    <p className="font-bold text-slate-800">
                      {cat.created_at ? new Date(cat.created_at).toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' }) : '—'}
                    </p>
                    <p className="text-[10px] text-slate-450 mt-0.5">
                      {cat.created_at ? new Date(cat.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute:'2-digit', timeZone: 'Asia/Karachi' }) : ''}
                    </p>
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${cat.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleUpdateStatus(cat.id, !cat.is_active)}
                        className={`w-8 h-8 flex justify-center items-center rounded-lg transition-colors shadow-sm ${cat.is_active ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                        title={cat.is_active ? "Deactivate" : "Activate"}
                      >
                         <span className="material-symbols-outlined text-[16px]">{cat.is_active ? 'visibility_off' : 'visibility'}</span>
                      </button>
                      <button
                        onClick={() => handleEdit(cat)}
                        className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center shadow-sm"
                        title="Edit Category"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                      <button
                        onClick={() => setDeleteRef(cat.id)}
                        className="w-8 h-8 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center shadow-sm"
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
                      <span className="material-symbols-outlined text-6xl">category</span>
                      <p className="text-sm font-bold">No categories found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {flatCategories.length > 0 && (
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
        title="Move Category to Trash"
        message="Are you sure you want to move this category to Trash? This can be undone later."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );

  async function handleUpdateStatus(id: string, is_active: boolean) {
    const oldState = categories.find(c => c.id === id)?.is_active;
    await fetch('/api/categories', {
         method: 'PUT', headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ id, is_active }),
    });
    fetchCategories();
    showToast('Status updated successfully', 'info', {
        action: async () => {
             await fetch('/api/categories', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, is_active: oldState }) });
             fetchCategories();
             showToast('Status reverted successfully.', 'info');
        }
    });
  }
}
