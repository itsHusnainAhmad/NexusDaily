'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

/**
 * [PrayerTimes] — Live Sahiwal Prayer Times Widget
 * Fetches data from Aladhan API and formats to 12h AM/PM.
 * On mobile: mosque icon is clickable → /prayer-times
 */
export default function PrayerTimes() {
  const [timings, setTimings] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPrayers() {
      try {
        const res = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Sahiwal&country=Pakistan&method=1');
        const json = await res.json();
        if (json.data && json.data.timings) {
          setTimings(json.data.timings);
        }
      } catch (err) {
        console.error('Error fetching prayer times:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchPrayers();
  }, []);

  const format12h = (time24: string) => {
    if (!time24) return '--:--';
    const [hours, minutes] = time24.split(':');
    let h = parseInt(hours);
    const m = minutes;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 md:gap-4 overflow-x-auto no-scrollbar py-1" dir="ltr">
        <div className="md:pointer-events-none flex flex-col items-center justify-center px-3 py-1 border-r border-white/20 h-full min-w-fit">
          <div className="w-5 h-5 bg-white/20 animate-pulse rounded-full mb-1"></div>
          <div className="w-12 h-2 bg-white/20 animate-pulse rounded-full"></div>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex flex-col items-center min-w-[70px] md:min-w-[80px]">
              <div className="w-6 h-3 bg-white/20 animate-pulse rounded-sm mb-1.5"></div>
              <div className="w-14 h-5 bg-white/10 animate-pulse rounded-sm border border-white/5"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (!timings) return null;

  const prayers = [
    { label: 'Fajr', time: timings.Fajr },
    { label: 'Dhuhr', time: timings.Dhuhr },
    { label: 'Asr', time: timings.Asr },
    { label: 'Maghrib', time: timings.Maghrib },
    { label: 'Isha', time: timings.Isha },
  ];

  return (
    <div className="flex items-center gap-2 md:gap-4 overflow-x-auto no-scrollbar py-1" dir="ltr">
      {/* Title Pillar — mobile: clickable link, desktop: static */}
      <Link
        href="/prayer-times"
        className="md:pointer-events-none flex flex-col items-center justify-center bg-white/10 px-3 py-1 border-r border-white/20 h-full min-w-fit hover:bg-white/20 md:hover:bg-white/10 transition-colors"
      >
        <span className="material-symbols-outlined text-[18px] text-white/80">mosque</span>
        <span className="font-english text-[12px] text-white/90 font-bold whitespace-nowrap">Prayer Times</span>
      </Link>
      
      {/* Prayer Cards */}
      <div className="flex items-center gap-2 md:gap-3">
        {prayers.map((p) => (
          <div key={p.label} className="flex flex-col items-center group min-w-[70px] md:min-w-[80px]">
            <div className="font-english text-[11px] md:text-[13px] text-white/90 font-bold group-hover:text-[#ebb314] transition-colors mb-0.5">
              {p.label}
            </div>
            <div className="font-english text-[13px] md:text-[15px] font-black text-white bg-black/40 px-2 py-0.5 rounded-sm border border-white/10 shadow-inner w-full text-center group-hover:bg-[#ebb314] group-hover:text-black transition-all">
              {format12h(p.time)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
