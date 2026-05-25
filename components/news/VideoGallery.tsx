'use client';
import { useState, useEffect } from 'react';

interface Video {
  id: string;
  title: string;
  thumbnail: string;
  published: string;
  url: string;
}

export default function VideoGallery() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/youtube')
      .then(r => r.json())
      .then(d => {
        if (d.videos && d.videos.length > 0) {
          setVideos(d.videos);
        }
      })
      .catch(() => {});
  }, []);

  const skeletons = Array.from({ length: 6 });

  return (
    <div className="mb-10 w-full" dir="ltr" suppressHydrationWarning>
      {/* Section Header */}
      <div className="flex items-center justify-between border-b-2 border-slate-200 mb-6 pb-3">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="w-7 h-7 text-[#FF6900] drop-shadow-[0_0_8px_rgba(255,105,0,0.3)]" fill="currentColor">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
          <h2 className="font-sans text-2xl font-black text-slate-900 tracking-tight">YouTube Video Feed</h2>
        </div>
        <a
          href="https://www.youtube.com/@MortalkayPets"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-[#0F172A] hover:bg-[#FF6900] hover:text-white text-white font-sans text-xs font-bold px-4 py-2 rounded transition-all shadow-sm hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(255,105,0,0.2)]"
        >
          Watch More
          <span className="material-symbols-outlined text-[14px]">open_in_new</span>
        </a>
      </div>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {skeletons.map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-slate-100 mb-2 rounded" />
              <div className="h-4 bg-slate-100 rounded w-3/4 mb-1" />
              <div className="h-3 bg-slate-50 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {!loading && videos.length === 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl py-12 text-center flex flex-col items-center justify-center p-6">
          <svg viewBox="0 0 24 24" className="w-12 h-12 text-slate-300 mb-3" fill="currentColor">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
          <p className="font-sans text-base font-semibold text-slate-500 mb-4">No video content could be loaded</p>
          <a
            href="https://www.youtube.com/@MortalkayPets"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#0F172A] hover:bg-[#FF6900] hover:text-white text-white font-sans text-xs font-bold px-6 py-2.5 rounded transition-all shadow-md hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(255,105,0,0.2)]"
          >
            Watch on YouTube
          </a>
        </div>
      )}

      {!loading && videos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {videos.map((video) => (
            <div key={video.id} className="group cursor-pointer flex flex-col gap-2">
              {/* Thumbnail with play overlay */}
              <div
                className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden border border-slate-100 shadow-sm"
                onClick={() => setActiveVideo(video.id)}
              >
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 group-hover:opacity-85"
                />
                {/* Play button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 bg-[#0F172A]/90 group-hover:bg-[#FF6900] text-white group-hover:text-white rounded-full flex items-center justify-center transition-all shadow-md group-hover:scale-110">
                    <span className="material-symbols-outlined text-[24px] translate-x-[1px]">play_arrow</span>
                  </div>
                </div>
                {/* Duration-like badge */}
                <div className="absolute bottom-2 left-2 bg-[#0B0F19]/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  HD STREAM
                </div>
              </div>
              <h5
                className="font-sans text-sm leading-snug font-bold text-slate-800 group-hover:text-[#FF6900] transition-colors line-clamp-2 cursor-pointer"
                onClick={() => setActiveVideo(video.id)}
              >
                {video.title}
              </h5>
              <p className="text-[11px] text-slate-400 font-sans font-medium" suppressHydrationWarning>
                {video.published ? new Date(video.published).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' }) : ''}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── Inline Video Modal ────────────────────── */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div className="w-full max-w-[900px] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center bg-slate-950 px-4 py-3 border-b border-slate-800">
              <button onClick={() => setActiveVideo(null)} className="text-slate-400 hover:text-white transition-colors" aria-label="Close">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
              <a
                href={`https://www.youtube.com/watch?v=${activeVideo}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF6900] hover:underline font-sans text-xs font-bold flex items-center gap-1"
              >
                Open in YouTube <span className="material-symbols-outlined text-[12px]">open_in_new</span>
              </a>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1`}
                className="w-full h-full"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title="YouTube Video Feed"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
