'use client';
import { useState } from 'react';
import { Article } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ConfirmModal from './ConfirmModal';
import AdminPagination from './AdminPagination';
import LocalSearchBar from './LocalSearchBar';
import { useToast } from '@/components/shared/ToastProvider';
import QuickEditModal from './QuickEditModal';

export default function ArticleTable({ articles }: { articles: Article[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Deletion State
  const [deleteRef, setDeleteRef] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick Edit State
  const [quickEditRef, setQuickEditRef] = useState<Article | null>(null);

  if (!articles || articles.length === 0) {
    return <p className="font-sans text-[18px] text-center p-8 text-slate-500 font-bold">No articles found.</p>;
  }

  // Filtering & Pagination Logic
  const filteredArticles = articles.filter(a => 
    a.title.includes(searchQuery) || 
    (a.title && a.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
    a.category.includes(searchQuery)
  );

  const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredArticles.slice(indexOfFirstItem, indexOfLastItem);

  const handleConfirmDelete = async (isPermanent: boolean) => {
    if (!deleteRef) return;
    setIsDeleting(true);
    const targetId = deleteRef;
    try {
      const res = await fetch(`/api/news/${targetId}?permanent=${isPermanent}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Article deleted successfully.', 'success', isPermanent ? undefined : {
           action: async () => {
             // Undo Soft Delete -> Restore
             await fetch('/api/admin/trash', { 
               method: 'POST', 
               body: JSON.stringify({ action: 'restore', ids: [targetId], resource: 'articles' }) 
             });
             router.refresh();
             showToast('Article restored successfully.', 'info');
           }
        });
        router.refresh();
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to delete article.', 'error');
    } finally {
      setIsDeleting(false);
      setDeleteRef(null);
    }
  };

  const updateStatus = async (id: string, newStatus: string, oldStatus: string) => {
    try {
       await fetch(`/api/news/${id}`, { method: 'PUT', body: JSON.stringify({ status: newStatus }), headers: { 'Content-Type': 'application/json' } });
       showToast('Status updated successfully.', 'success', {
         action: async () => {
           await fetch(`/api/news/${id}`, { method: 'PUT', body: JSON.stringify({ status: oldStatus }), headers: { 'Content-Type': 'application/json' } });
           router.refresh();
           showToast('Status reverted successfully.', 'info');
         }
       });
       router.refresh();
    } catch(e) { 
       console.error(e); 
       showToast('An error occurred.', 'error');
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-md border border-slate-100 shadow-sm">
        <h3 className="font-sans text-[18px] font-black text-slate-900 hidden md:block">Article List</h3>
        <LocalSearchBar placeholder="Search by article title..." onSearch={(q) => { setSearchQuery(q); setCurrentPage(1); }} />
      </div>

      {/* Scrollable Table for Desktop */}
      <div className="hidden md:block overflow-x-auto bg-white rounded-md border border-slate-100 shadow-sm">
        <table className="w-full text-left" dir="ltr">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 font-sans text-slate-500 text-[13px] uppercase tracking-wider">
              <th className="p-4 font-bold w-1/2">Title</th>
              <th className="p-4 font-bold text-center">Status</th>
              <th className="p-4 font-bold text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {currentItems.map((article) => (
              <tr key={article.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-4">
                   <Link href={`/news/${article.slug}`} target="_blank" className="font-sans font-bold text-[16px] text-slate-900 hover:text-[#FF6900] transition-colors line-clamp-1">
                     {article.title || article.title}
                   </Link>
                   <p className="text-xs font-sans text-slate-400 mt-1">{article.category} • {new Date(article.created_at).toLocaleDateString('en-US')}</p>
                </td>
                <td className="p-4 text-center">
                  <span className={`px-3 py-1 rounded-full font-sans text-xs font-bold inline-block text-center capitalize ${
                    article.status === 'published' ? 'bg-green-50 text-green-700' :
                    article.status === 'draft' ? 'bg-amber-50 text-amber-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {article.status === 'published' ? 'Published' : article.status === 'draft' ? 'Draft' : 'Hidden'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-2 justify-center">
                    <button onClick={() => updateStatus(article.id, 'published', article.status)} title="Publish" className={`w-9 h-9 rounded-md transition-colors flex items-center justify-center ${article.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>
                       <span className="material-symbols-outlined text-[18px]">public</span>
                    </button>
                    <button onClick={() => updateStatus(article.id, 'draft', article.status)} title="Draft" className={`w-9 h-9 rounded-md transition-colors flex items-center justify-center ${article.status === 'draft' ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>
                       <span className="material-symbols-outlined text-[18px]">edit_note</span>
                    </button>
                    <button onClick={() => setQuickEditRef(article)} title="Quick Edit" className="w-9 h-9 bg-violet-50 text-violet-600 rounded-md hover:bg-violet-100 transition-colors flex items-center justify-center">
                       <span className="material-symbols-outlined text-[18px]">bolt</span>
                    </button>
                    <Link href={`/admin/news/${article.id}`} title="Edit Detail" className="w-9 h-9 bg-sky-50 text-sky-600 rounded-md hover:bg-sky-100 transition-colors flex items-center justify-center">
                       <span className="material-symbols-outlined text-[18px]">edit</span>
                    </Link>
                    <button onClick={() => setDeleteRef(article.id)} title="Delete" className="w-9 h-9 bg-rose-50 text-rose-600 rounded-md hover:bg-rose-100 transition-colors flex items-center justify-center">
                       <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile-Only List View (Cards) */}
      <div className="md:hidden divide-y divide-slate-100">
        {currentItems.map((article) => (
          <div key={article.id} className="p-5 flex flex-col gap-3 bg-white hover:bg-slate-50/50 transition-colors" dir="ltr">
            <div className="flex justify-between items-start gap-4">
              <Link href={`/news/${article.slug}`} target="_blank" className="font-sans font-bold text-[15px] text-slate-900 leading-tight">
                {article.title || article.title}
              </Link>
              <span className={`flex-shrink-0 px-3 py-0.5 rounded-full font-sans text-[11px] font-bold capitalize ${
                article.status === 'published' ? 'bg-green-50 text-green-700' :
                article.status === 'draft' ? 'bg-amber-50 text-amber-700' :
                'bg-slate-100 text-slate-700'
              }`}>
                {article.status === 'published' ? 'Published' : article.status === 'draft' ? 'Draft' : 'Hidden'}
              </span>
            </div>
            
            <div className="flex items-center justify-between mt-1">
              <span className="font-sans text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{article.category}</span>
              <span className="font-sans text-xs text-slate-400">{new Date(article.created_at).toLocaleDateString('en-US')}</span>
            </div>

            <div className="flex gap-3 mt-3">
              <button 
                onClick={() => setQuickEditRef(article)}
                className="flex-1 bg-violet-50 text-violet-600 py-2 rounded-md font-sans font-bold text-center flex flex-col items-center justify-center text-xs"
              >
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                Quick Edit
              </button>
              <Link href={`/admin/news/${article.id}`} className="flex-1 bg-sky-50 text-sky-600 py-2 rounded-md font-sans font-bold text-center flex flex-col items-center justify-center text-xs">
                <span className="material-symbols-outlined text-[16px]">edit</span>
                Edit Detail
              </Link>
               <button 
                onClick={() => setDeleteRef(article.id)}
                className="flex-1 bg-rose-50 text-rose-600 py-2 rounded-md font-sans font-bold text-center flex flex-col items-center justify-center text-xs"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminPagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      <QuickEditModal 
        article={quickEditRef}
        isOpen={!!quickEditRef}
        onClose={() => setQuickEditRef(null)}
        onSuccess={() => setQuickEditRef(null)}
      />

      {/* 🗑️ Confirm Delete Modal */}
      <ConfirmModal 
        isOpen={!!deleteRef}
        title="Delete Article"
        message="Are you sure you want to delete this article? This action can be undone from the trash bin."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteRef(null)}
        loading={isDeleting}
      />
    </div>
  );
}



