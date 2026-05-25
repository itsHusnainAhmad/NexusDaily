'use client';
import { useState, useEffect } from 'react';

interface MediaItem {
  name: string;
  url: string;
  bucket: string;
}

export default function MediaPickerModal({ 
  isOpen, 
  onClose, 
  onSelect 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onSelect: (url: string) => void;
}) {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setSelectedUrls([]); // reset selections on open
      fetch('/api/media')
        .then(r => r.json())
        .then(data => {
            // API returns a flat array of media items, each has .name, .url, .bucket
            if (Array.isArray(data)) {
                const items: MediaItem[] = data.map((m: any) => ({ name: m.name, url: m.url, bucket: m.bucket }));
                setMedia(items);
            } else {
                // Fallback: maybe it's keyed by bucket name
                const items: MediaItem[] = [];
                Object.keys(data).forEach(b => {
                   if (data[b] && Array.isArray(data[b])) {
                       items.push(...data[b].map((m: any) => ({ name: m.name, url: m.url, bucket: b })));
                   }
                });
                setMedia(items);
            }
        })
        .catch(() => setMedia([]))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSelection = (url: string) => {
      setSelectedUrls(prev => 
          prev.includes(url) ? prev.filter(u => u !== url) : [...prev, url]
      );
  };

  const handleConfirm = () => {
      selectedUrls.forEach(url => onSelect(url));
      onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm shadow-2xl">
      <div className="bg-white rounded-xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden border border-slate-100 shadow-2xl relative" dir="ltr">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
           <h2 className="font-sans text-xl font-black text-slate-900">Media Library</h2>
           <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 material-symbols-outlined transition-colors text-[18px]">close</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 pb-24 bg-slate-50/50">
           {loading ? (
             <div className="h-full flex items-center justify-center">
                <span className="w-12 h-12 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin" />
             </div>
           ) : media.length > 0 ? (
             <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                {media.map((m, i) => {
                   const isSelected = selectedUrls.includes(m.url);
                   return (
                   <div 
                      key={i} 
                      onClick={() => toggleSelection(m.url)}
                      className={`relative aspect-auto cursor-pointer group rounded-md overflow-hidden border-2 transition-colors shadow-sm bg-gray-100 ${isSelected ? 'border-[#FF6900]' : 'border-transparent hover:border-[#FF6900]/50'}`}
                   >
                     {m.name.toLowerCase().endsWith('.pdf') ? (
                          <div className="w-full h-32 flex flex-col items-center justify-center bg-white">
                             <span className="material-symbols-outlined text-rose-500 text-5xl">picture_as_pdf</span>
                             <span className="font-sans text-[11px] mt-2 w-full truncate px-2 text-center text-slate-500">{m.name}</span>
                          </div>
                      ) : (
                          <img src={m.url} alt="Media" className="w-full h-32 object-cover" />
                      )}
                      
                      {/* Overlay for selection */}
                      <div className={`absolute inset-0 bg-black/60 flex flex-col items-center justify-center transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          <span className={`material-symbols-outlined text-3xl ${isSelected ? 'text-[#FF6900]' : 'text-white'}`}>check_circle</span>
                          <span className="font-sans text-white text-xs mt-2 font-bold">{isSelected ? 'Selected' : 'Select'}</span>
                      </div>
                   </div>
                  )})}
              </div>
           ) : (
             <div className="h-full flex items-center justify-center flex-col opacity-55 text-slate-400">
                <span className="material-symbols-outlined text-7xl mb-4">perm_media</span>
                <span className="font-sans text-lg font-bold">No media files found</span>
             </div>
           )}
        </div>

        {/* Bulk Action Bar */}
        {selectedUrls.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-4 flex justify-between items-center shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
             <div className="font-sans text-slate-700 text-sm font-bold">
                {selectedUrls.length} file{selectedUrls.length > 1 ? 's' : ''} selected
             </div>
             <button onClick={handleConfirm} className="bg-[#FF6900] text-white px-6 py-2.5 rounded-md font-sans text-xs font-bold hover:bg-[#e05c00] active:scale-95 transition-all shadow-md">
                Insert ({selectedUrls.length})
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
