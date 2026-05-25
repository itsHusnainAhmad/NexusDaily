'use client';
import { useState, useEffect } from 'react';

interface MediaFile {
  name: string;
  bucket: string;
  url: string;
  type: string;
  id: string;
}

export default function MediaSelectorModal({ isOpen, onClose, onSelect }: { isOpen: boolean, onClose: () => void, onSelect: (url: string) => void }) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    async function fetchMedia() {
      setLoading(true);
      try {
        const res = await fetch('/api/media', { cache: 'no-store' });
        const data = await res.json();
        if (Array.isArray(data)) {
          // Filter to only show images
          const images = data.filter(m => m.url.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i) || m.type.startsWith('image/'));
          setMedia(images);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchMedia();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" dir="ltr">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="bg-[#FF6900] p-4 flex items-center justify-between">
          <h3 className="font-sans text-white text-lg font-black">Select Image from Media Library</h3>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 custom-scrollbar">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <span className="w-8 h-8 border-4 border-slate-100 border-t-[#FF6900] rounded-full animate-spin"></span>
            </div>
          ) : media.length === 0 ? (
            <div className="text-center p-8 text-slate-400 font-sans text-xs font-bold">No images found in the media library.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {media.map(m => (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelect(m.url);
                    onClose();
                  }}
                  className="group relative aspect-video rounded-md overflow-hidden border-2 border-transparent hover:border-[#FF6900] shadow-sm transition-all bg-white"
                >
                  <img src={m.url} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="font-sans text-white text-xs font-bold drop-shadow-md">Select</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
