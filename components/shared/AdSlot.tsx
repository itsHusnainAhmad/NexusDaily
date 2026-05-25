'use client';

import { useEffect, useState } from 'react';

interface Ad {
  id: string;
  image_url: string;
  link_url?: string;
  slot: string;
  is_active: boolean;
  loading?: 'lazy' | 'eager' | string;
}

export default function AdSlot({ position, className = "", style = {} }: { position: string, className?: string, style?: React.CSSProperties }) {
  const [ad, setAd] = useState<Ad | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAd() {
      try {
        const res = await fetch(`/api/ads?slot=${position}&website=true`);
        if (res.ok) {
          const data = await res.json();
          // Universal Mapping: Check for current name OR legacy name
          const activeAd = Array.isArray(data) 
            ? data.find((a: Ad) => (a.slot === position || (position === 'header_top' && a.slot === 'top_leaderboard')) && a.is_active)
            : null;
          setAd(activeAd || null);
        }
      } catch (err) {
        console.error(`AdSlot Error [${position}]:`, err);
      } finally {
        setLoading(false);
      }
    }
    fetchAd();
  }, [position]);

  if (loading) return (
    <div className={`bg-gray-100 animate-pulse flex items-center justify-center text-gray-400 font-english text-xs ${className}`}>
      Loading Ad...
    </div>
  );

  if (!ad) return (
    <div className={`flex flex-col items-center justify-center border border-[#e7e2da] rounded-sm bg-[#f8f6f2] overflow-hidden group transition-all duration-500 ${className}`} style={style}>
       <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-[#FF6900]/2 to-[#FF6900]/5 opacity-50" />
       <div className="flex items-center gap-1 font-english font-black text-[11px] tracking-wider text-black opacity-15 group-hover:opacity-30 transition-opacity duration-700 select-none">
         <span>NEXUS</span>
         <span className="bg-[#FF6900] text-white px-1 py-0.2 rounded-[2px] text-[9px] font-extrabold">DAILY</span>
       </div>
       <span className="font-english text-[10px] text-[#a0908d] mt-2 font-bold opacity-40 group-hover:opacity-60 uppercase tracking-widest transition-opacity">Advertise With Us</span>
    </div>
  );

  const content = ad.image_url ? (
    <img
      src={ad.image_url}
      alt={`Advertisement - ${position}`}
      loading={ad.loading || 'lazy'}
      className="w-full h-full object-contain bg-[#f8f6f2] rounded-sm shadow-sm hover:opacity-95 transition-opacity"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center bg-[#f8f6f2] border border-dashed border-[#e7e2da] rounded-sm text-[#a0908d] text-[12px]">
      Advertisement
    </div>
  );

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {ad.link_url ? (
        <a href={ad.link_url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
          {content}
        </a>
      ) : (
        <div className="w-full h-full">
          {content}
        </div>
      )}
      <span className="absolute top-1 left-2 text-[9px] font-english text-white/30 bg-black/20 px-1 rounded-sm uppercase tracking-tighter">Ad</span>
    </div>
  );
}
