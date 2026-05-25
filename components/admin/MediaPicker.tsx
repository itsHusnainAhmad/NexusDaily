'use client';
import { useState, useEffect } from 'react';
import AdminPagination from './AdminPagination';

interface MediaFile {
  name: string;
  bucket: string;
  url: string;
  type: string;
  id: string;
  created_at: string;
  metadata?: {
    size: number;
    mimetype: string;
  };
}

interface MediaPickerProps {
  onSelect: (url: string) => void;
  onClose: () => void;
}

export default function MediaPicker({ onSelect, onClose }: MediaPickerProps) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [activeResolution, setActiveResolution] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetch('/api/media')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setMedia(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredMedia = media
    .filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'size') return ((b.metadata as any)?.size || 0) - ((a.metadata as any)?.size || 0);
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredMedia.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredMedia.slice(indexOfFirstItem, indexOfLastItem);

  // Reset to page 1 on search/sort
  useEffect(() => { setCurrentPage(1); }, [search, sortBy, activeResolution]);

  return (
    <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100" dir="ltr">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
          <div>
            <h2 className="font-sans text-xl font-black text-slate-900">Media Picker</h2>
            <p className="font-sans text-xs text-slate-400">Browse, sort, and select files instantly</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 bg-slate-50 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* 🛠️ Advanced Controls Bar */}
        <div className="p-4 bg-white border-b border-slate-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]">search</span>
            <input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="w-full h-10 pl-9 pr-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-[#FF6900] font-sans text-xs transition-all outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-3 bg-slate-50 rounded-lg border border-slate-200 focus:border-[#FF6900] font-sans text-xs outline-none transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="size">Largest File Size</option>
            </select>

            <div className="flex bg-slate-50 p-1 rounded-lg gap-1 border border-slate-250 overflow-x-auto no-scrollbar">
               {[null, '970x90', '728x90', '300x250', '300x600'].map(r => (
                 <button 
                  key={r || 'all'} 
                  onClick={() => setActiveResolution(r)}
                  className={`px-3 py-1 rounded font-sans text-[10px] font-black tracking-wider transition-all whitespace-nowrap ${
                    activeResolution === r ? 'bg-[#FF6900] text-white shadow-sm' : 'text-slate-600 hover:bg-[#FF6900]/10'
                  }`}
                 >
                   {r || 'ALL'}
                 </button>
               ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <span className="w-10 h-10 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin" />
              <p className="font-sans text-slate-500 text-xs font-bold">Loading media library...</p>
            </div>
          ) : currentItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {currentItems.map((file) => (
                <MediaThumbnail 
                  key={file.id} 
                  file={file} 
                  onSelect={onSelect} 
                  activeResolution={activeResolution}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-slate-450">
               <span className="material-symbols-outlined text-[54px] mb-2 opacity-25">inventory_2</span>
               <p className="font-sans text-xs font-bold text-slate-400">No files found</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6 w-full md:w-auto overflow-x-auto no-scrollbar">
            <p className="font-sans text-xs text-slate-500 font-bold whitespace-nowrap">Total Files: <span className="font-mono text-[#FF6900] font-black">{filteredMedia.length}</span></p>
            
            <AdminPagination 
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              className="scale-[0.85] md:scale-90 origin-left transition-transform"
            />
          </div>
          
          <button onClick={onClose} className="px-8 py-2.5 bg-[#FF6900] text-white rounded-xl font-sans text-xs font-black hover:bg-[#e05c00] transition-all shadow-lg active:scale-95 w-full md:w-auto">
            Close Picker
          </button>
        </div>
      </div>
    </div>
  );
}

function MediaThumbnail({ file, onSelect, activeResolution }: { file: MediaFile, onSelect: (url: string) => void, activeResolution?: string | null }) {
  const [dims, setDims] = useState<string>('');

  useEffect(() => {
    if (file.type.startsWith('image/')) {
      const img = new Image();
      img.onload = () => setDims(`${img.naturalWidth}x${img.naturalHeight}`);
      img.src = file.url;
    }
  }, [file.url, file.type]);

  // If a resolution filter is active, and we have dimensions, filter it out
  if (activeResolution && dims && dims !== activeResolution) return null;

  return (
    <div 
      onClick={() => onSelect(file.url)}
      className="group relative aspect-square bg-white border border-slate-100 rounded-xl overflow-hidden cursor-pointer hover:border-[#FF6900] hover:shadow-lg transition-all"
    >
      {file.type.startsWith('image/') ? (
        <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
           <span className="material-symbols-outlined text-4xl">
             {file.type.startsWith('video/') ? 'movie' : file.type === 'application/pdf' ? 'picture_as_pdf' : 'description'}
           </span>
           <span className="text-[9px] uppercase font-bold mt-1">File</span>
        </div>
      )}
      
      {/* Dimensions Badge */}
      {dims && (
        <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-md text-white text-[9px] px-1.5 py-0.5 rounded font-mono font-black z-10">
          {dims}
        </div>
      )}

      <div className="absolute inset-0 bg-[#FF6900]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <span className="bg-[#FF6900] text-white px-4 py-1.5 rounded-full font-sans text-xs font-bold shadow-xl">Select</span>
      </div>
    </div>
  );
}
