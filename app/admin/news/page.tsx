'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import ConfirmModal from '@/components/admin/ConfirmModal';
import AdminPagination from '@/components/admin/AdminPagination';
import BulkActionsBar, { BulkAction } from '@/components/admin/BulkActionsBar';
import QuickEditModal from '@/components/admin/QuickEditModal';
import { useToast } from '@/components/shared/ToastProvider';

export default function AdminNewsPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Bulk Actions & Search
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Deletion State
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filters State
  const [statusFilter, setStatusFilter] = useState('all');
  const [placementFilter, setPlacementFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  
  // Categories lookup
  const [categories, setCategories] = useState<any[]>([]);
  
  // Quick Edit State
  const [quickEditArticle, setQuickEditArticle] = useState<any | null>(null);

  const { showToast } = useToast();

  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/news?admin=true', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setArticles(Array.isArray(data) ? data : (data?.articles || []));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) setCategories(data);
    } catch {}
  };

  useEffect(() => { 
    fetchArticles(); 
    fetchCategories();
  }, []);

  // Filter & Pagination Logic
  const filteredArticles = articles.filter(a => {
    // Search
    const matchesSearch = !search || 
      (a.title || '').toLowerCase().includes(search.toLowerCase()) || 
      (a.category || '').toLowerCase().includes(search.toLowerCase()) ||
      (a.author_name || '').toLowerCase().includes(search.toLowerCase());
      
    // Status
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    
    // Placement
    const matchesPlacement = placementFilter === 'all' || 
      (placementFilter === 'breaking' && a.is_breaking) ||
      (placementFilter === 'latest' && a.is_latest) ||
      (placementFilter === 'featured' && a.is_featured);

    // Time
    let matchesTime = true;
    if (timeFilter !== 'all') {
      const date = new Date(a.published_at || a.created_at);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
      
      if (timeFilter === 'today') matchesTime = diffDays === 0;
      else if (timeFilter === 'week') matchesTime = diffDays <= 7;
      else if (timeFilter === 'month') matchesTime = diffDays <= 30;
    }
    
    return matchesSearch && matchesStatus && matchesPlacement && matchesTime;
  });
  
  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
  const currentItems = filteredArticles.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  useEffect(() => { setCurrentPage(1); setSelectedIds([]); }, [search, statusFilter, placementFilter, timeFilter]);

  // Bulk Helpers
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleSelectAll = () =>
    setSelectedIds(selectedIds.length === currentItems.length ? [] : currentItems.map(a => a.id));

  // Actions
  const handleBulkTrash = async () => {
    const toTrash = [...selectedIds];
    
    // Optimistic UI
    setArticles(articles.filter(a => !selectedIds.includes(a.id)));
    setSelectedIds([]);

    try {
      for (const id of toTrash) {
        await fetch(`/api/news?id=${id}`, { method: 'DELETE' }); 
      }
      showToast(`${toTrash.length} articles moved to Trash.`, 'success', {
        action: async () => {
          await fetch('/api/admin/trash', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'restore', ids: toTrash, resource: 'articles' })
          });
          fetchArticles();
          showToast('Articles restored successfully.', 'info');
        }
      });
    } catch (e) {
      showToast('Error sending articles to Trash', 'error');
      fetchArticles(); 
    }
  };

  const handleBulkUpdate = async (payload: any, successMsg: string) => {
    const ids = [...selectedIds];
    try {
      await Promise.all(ids.map(id => 
        fetch('/api/news', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...payload })
        })
      ));
      showToast(successMsg, 'success');
      fetchArticles();
      setSelectedIds([]);
    } catch (error) {
      showToast('Error updating articles', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetArticle = articles.find(a => a.id === deleteRef);
    
    try {
      const res = await fetch(`/api/news?id=${deleteRef}`, { method: 'DELETE' });
      if (res.ok) {
        setArticles(articles.filter(a => a.id !== deleteRef));
        showToast('Article moved to Trash successfully', 'success', targetArticle ? {
          action: async () => {
            await fetch('/api/admin/trash', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'restore', ids: [targetArticle.id], resource: 'articles' })
            });
            fetchArticles();
            showToast('Article restored successfully.', 'info');
          }
        } : undefined);
      } else {
        showToast('Error deleting article', 'error');
      }
    } catch (e) {
      showToast('System error', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const FLAG_LIMIT = 6;

  const checkFlagLimit = (flag: string): boolean => {
    const currentCount = articles.filter((a: any) => a[flag] === true).length;
    const newToAdd = selectedIds.filter(id => {
      const art = articles.find((a: any) => a.id === id);
      return art && !art[flag];
    }).length;
    if (currentCount + newToAdd > FLAG_LIMIT) {
      showToast(`You can only feature up to ${FLAG_LIMIT} articles as ${flag === 'is_breaking' ? 'Breaking' : flag === 'is_latest' ? 'Latest' : 'Featured'}. Please remove some before adding more.`, 'error');
      return false;
    }
    return true;
  };

  const bulkActions: BulkAction[] = [
    { id: 'breaking', label: 'Set Breaking News', icon: 'flash_on', onClick: () => { if (checkFlagLimit('is_breaking')) handleBulkUpdate({ is_breaking: true }, 'Articles added to Breaking News'); } },
    { id: 'latest', label: 'Set Latest Updates', icon: 'update', onClick: () => { if (checkFlagLimit('is_latest')) handleBulkUpdate({ is_latest: true }, 'Articles added to Latest Updates'); } },
    { id: 'featured', label: 'Set Featured Slider', icon: 'star', onClick: () => { if (checkFlagLimit('is_featured')) handleBulkUpdate({ is_featured: true }, 'Articles added to Featured Slider'); } },
    { id: 'remove_tags', label: 'Clear Placements', icon: 'label_off', onClick: () => handleBulkUpdate({ is_breaking: false, is_latest: false, is_featured: false }, 'All placements cleared') },
    { id: 'draft', label: 'Move to Drafts', icon: 'visibility_off', onClick: () => handleBulkUpdate({ status: 'draft' }, 'Articles set to Draft status') },
    { id: 'publish', label: 'Publish Articles', icon: 'public', onClick: () => handleBulkUpdate({ status: 'published' }, 'Articles published successfully'), variant: 'success' },
    { id: 'trash', label: 'Move to Trash', icon: 'delete', onClick: handleBulkTrash, variant: 'danger' }
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin" /></div>;

  return (
    <div className="flex flex-col gap-6 w-full pb-16 font-sans text-xs" dir="ltr">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-4 mb-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">Articles Dashboard</h2>
          <p className="text-xs text-slate-450 mt-1">Manage, curate, and schedule news articles</p>
        </div>
        <Link href="/admin/news/new" className="bg-[#FF6900] text-white px-5 py-2.5 rounded-md text-xs font-bold hover:bg-[#e05c00] transition-all shadow-md active:scale-95 flex items-center gap-2">
          <span className="material-symbols-outlined text-[16px]">add_circle</span>
          Create New Article
        </Link>
      </header>

      {/* Stats Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 font-sans">
        <div className="bg-white border text-center p-3 rounded-lg shadow-sm border-slate-200">
          <p className="text-slate-500 text-[10px]">Total Articles</p>
          <p className="text-xl font-bold text-slate-800">{articles.length}</p>
        </div>
        <div className="bg-white border text-center p-3 rounded-lg shadow-sm border-green-200">
          <p className="text-slate-500 text-[10px]">Published</p>
          <p className="text-xl font-bold text-green-700">{articles.filter(a => a.status === 'published').length}</p>
        </div>
        <div className="bg-white border text-center p-3 rounded-lg shadow-sm border-yellow-250">
          <p className="text-slate-500 text-[10px]">Drafts</p>
          <p className="text-xl font-bold text-amber-600">{articles.filter(a => a.status === 'draft').length}</p>
        </div>
        <div className="bg-white border text-center p-3 rounded-lg shadow-sm border-rose-200">
          <p className="text-slate-500 text-[10px]">Breaking</p>
          <p className="text-xl font-bold text-rose-700">{articles.filter(a => a.is_breaking).length}</p>
        </div>
        <div className="col-span-2 md:col-span-1 bg-white border text-center p-3 rounded-lg shadow-sm border-amber-250">
          <p className="text-slate-500 text-[10px]">Featured</p>
          <p className="text-xl font-bold text-amber-700">{articles.filter(a => a.is_featured).length}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-slate-600 font-bold text-[10px] mb-1">Filter by Status</label>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full bg-white border border-slate-250 rounded h-10 px-3 outline-none focus:ring-1 focus:ring-[#FF6900] text-xs">
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-600 font-bold text-[10px] mb-1">Filter by Placement</label>
          <select value={placementFilter} onChange={e => setPlacementFilter(e.target.value)} className="w-full bg-white border border-slate-250 rounded h-10 px-3 outline-none focus:ring-1 focus:ring-[#FF6900] text-xs">
            <option value="all">All Placements</option>
            <option value="breaking">Breaking News</option>
            <option value="latest">Latest Updates</option>
            <option value="featured">Featured Carousel</option>
          </select>
        </div>
        <div>
          <label className="block text-slate-600 font-bold text-[10px] mb-1">Filter by Time</label>
          <select value={timeFilter} onChange={e => setTimeFilter(e.target.value)} className="w-full bg-white border border-slate-250 rounded h-10 px-3 outline-none focus:ring-1 focus:ring-[#FF6900] text-xs">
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
        searchPlaceholder="Search by title, category, or author..."
      />

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-100">
                <th className="p-4 w-12 text-center"></th>
                <th className="p-4 font-black">Preview</th>
                <th className="p-4 font-black">Title & Author</th>
                <th className="p-4 font-black">Category & Placement</th>
                <th className="p-4 font-black">Publish Date</th>
                <th className="p-4 font-black text-center">Status</th>
                <th className="p-4 font-black text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.map((article) => (
                <tr key={article.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.includes(article.id) ? 'bg-orange-50/10' : ''}`}>
                  <td className="p-4 text-center border-r border-slate-50">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(article.id)}
                      onChange={() => toggleSelect(article.id)}
                      className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                    {article.image_url ? (
                      <img src={article.image_url} alt="Cover" className="w-14 h-10 object-cover border border-slate-200 shadow-sm rounded-sm" />
                    ) : (
                      <div className="w-14 h-10 bg-slate-100 flex items-center justify-center rounded-sm">
                        <span className="material-symbols-outlined text-slate-400 text-[18px]">article</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-bold text-slate-800 max-w-sm">
                    <p className="line-clamp-2 leading-snug">{article.title}</p>
                    <div className="text-[10px] text-slate-450 font-normal mt-1 flex items-center gap-1 opacity-70">
                       <span className="material-symbols-outlined text-[12px]">person</span> {article.author_name}
                    </div>
                  </td>
                  <td className="p-4">
                     <span className="bg-slate-150 px-2 py-0.5 text-slate-600 rounded text-[9px] font-bold block w-fit mb-1 border border-slate-200">
                        {categories.find(c => c.slug === article.category)?.label || 'General'}
                     </span>
                     <div className="flex flex-wrap gap-1 mt-1">
                        {article.is_breaking && <span className="text-[9px] bg-rose-50 text-rose-800 px-1.5 rounded-sm font-semibold">Breaking</span>}
                        {article.is_latest && <span className="text-[9px] bg-blue-50 text-blue-800 px-1.5 rounded-sm font-semibold">Latest</span>}
                        {article.is_featured && <span className="text-[9px] bg-amber-50 text-amber-800 px-1.5 rounded-sm font-semibold">Featured</span>}
                     </div>
                  </td>
                  <td className="p-4 font-mono text-slate-800">
                     <p className="font-bold">
                       {new Date(article.published_at || article.created_at).toLocaleDateString('en-PK', { timeZone: 'Asia/Karachi' })}
                     </p>
                     <p className="text-[10px] text-slate-450 mt-0.5">
                       {new Date(article.published_at || article.created_at).toLocaleTimeString('en-PK', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' })}
                     </p>
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${article.status === 'published'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                    >
                      {article.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-1.5 justify-center">
                      <a
                        href={`/news/${article.slug}`}
                        target="_blank"
                        className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors flex items-center justify-center shadow-sm"
                        title="View on Website (Live Preview)"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </a>
                      <button
                        onClick={() => setQuickEditArticle(article)}
                        className="w-8 h-8 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors flex items-center justify-center shadow-sm"
                        title="Quick Edit"
                      >
                        <span className="material-symbols-outlined text-[16px]">bolt</span>
                      </button>
                      <Link
                        href={`/admin/news/${article.id}`}
                        className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors flex items-center justify-center shadow-sm"
                        title="Full Edit"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </Link>
                      <button
                        onClick={() => setDeleteRef(article.id)}
                        className="w-8 h-8 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors flex items-center justify-center shadow-sm"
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
                      <span className="material-symbols-outlined text-6xl">article</span>
                      <p className="text-sm font-bold">No articles found</p>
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
        title="Move Article to Trash"
        message="Are you sure you want to move this article to Trash? You can restore it later."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />

      <QuickEditModal
        article={quickEditArticle}
        isOpen={!!quickEditArticle}
        onClose={() => setQuickEditArticle(null)}
        onSuccess={() => { setQuickEditArticle(null); fetchArticles(); }}
      />
    </div>
  );
}
