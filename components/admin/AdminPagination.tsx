'use client';

interface AdminPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export default function AdminPagination({ 
  currentPage, 
  totalPages, 
  onPageChange,
  className = "" 
}: AdminPaginationProps) {
  if (totalPages <= 1) return null;

  // Generate page numbers to show (limit to a reasonable range)
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className={`flex justify-center items-center gap-2 md:gap-4 py-6 md:py-8 bg-white/50 rounded-2xl border-2 border-[#e7e2da]/50 shadow-sm w-fit mx-auto px-4 md:px-6 ${className}`}>
      {/* Previous Button */}
      <button 
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center disabled:opacity-20 text-[#8b0000] hover:bg-[#8b0000]/5 rounded-xl transition-all active:scale-90"
        title="Previous Page"
      >
        <span className="material-symbols-outlined text-2xl md:text-3xl font-bold">arrow_back</span>
      </button>
      
      <div className="flex gap-1.5 md:gap-3">
        {getPageNumbers().map((page, idx) => (
          <button
            key={idx}
            disabled={page === '...'}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            className={`
              min-w-[40px] h-10 md:min-w-[48px] md:h-12 rounded-xl font-english font-black text-sm md:text-lg transition-all
              ${page === '...' ? 'cursor-default opacity-40' : 'active:scale-95 shadow-sm'}
              ${currentPage === page 
                ? 'bg-[#8b0000] text-white shadow-xl scale-110 z-10' 
                : 'bg-[#f8f3eb] text-[#5a403c] border border-[#e7e2da] hover:bg-[#e7e2da]'}
            `}
          >
            {page}
          </button>
        ))}
      </div>

      {/* Next Button */}
      <button 
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center disabled:opacity-20 text-[#8b0000] hover:bg-[#8b0000]/5 rounded-xl transition-all active:scale-90"
        title="Next Page"
      >
        <span className="material-symbols-outlined text-2xl md:text-3xl font-bold">arrow_forward</span>
      </button>
    </div>
  );
}
