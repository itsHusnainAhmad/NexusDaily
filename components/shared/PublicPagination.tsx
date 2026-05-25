'use client';

interface PublicPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function PublicPagination({ currentPage, totalPages, onPageChange }: PublicPaginationProps) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) pages.push(1, 2, 3, 4, '...', totalPages);
      else if (currentPage >= totalPages - 2) pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      else pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    }
    return pages;
  };

  return (
    <div className="flex justify-center items-center gap-2 mt-12 py-4 border-t border-gray-100" dir="ltr">
      {/* Prev */}
      <button 
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="w-10 h-10 flex items-center justify-center disabled:opacity-20 text-[#FF6900] hover:bg-[#FF6900]/5 rounded-full transition-all"
        title="Previous Page"
      >
        <span className="material-symbols-outlined font-bold">arrow_back</span>
      </button>

      {/* Pages */}
      <div className="flex gap-1">
        {getPageNumbers().map((page, idx) => (
          <button
            key={idx}
            disabled={page === '...'}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            className={`
              w-10 h-10 rounded-full font-english font-black text-sm transition-all
              ${page === '...' ? 'cursor-default opacity-50' : 'hover:bg-gray-50 active:scale-95'}
              ${currentPage === page ? 'bg-[#FF6900] text-white shadow-md' : 'text-[#5a403c]'}
            `}
          >
            {page}
          </button>
        ))}
      </div>

      {/* Next */}
      <button 
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="w-10 h-10 flex items-center justify-center disabled:opacity-20 text-[#FF6900] hover:bg-[#FF6900]/5 rounded-full transition-all"
        title="Next Page"
      >
        <span className="material-symbols-outlined font-bold">arrow_forward</span>
      </button>
    </div>
  );
}

