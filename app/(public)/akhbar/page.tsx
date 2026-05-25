'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useSearchParams } from 'next/navigation';
import MastheadTemplate from '@/components/shared/MastheadTemplate';
import AdsTemplate from '@/components/shared/AdsTemplate';

interface AkhbarPage {
  id: string;
  page_number: number;
  image_url: string;
}

function formatDateEnglish(dateStr: string) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

/**
 * [AkhbarContent] — Client component that uses searchParams.
 */
function AkhbarContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  
  const initialDate = searchParams.get('date') || '';
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [pages, setPages] = useState<AkhbarPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  // Initialize selectedDate with today's date if not provided in URL
  useEffect(() => {
     if (!initialDate) {
         const todayStr = new Date().toISOString().split('T')[0];
         setSelectedDate(todayStr);
     }
  }, [initialDate]);

  // Sync date selection with URL parameters if user navigates manually
  useEffect(() => {
    const dateParam = searchParams.get('date');
    if (dateParam && dateParam !== selectedDate) {
      setSelectedDate(dateParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!selectedDate) return;

    async function fetchEdition() {
      setLoading(true);
      try {
        const { data: edition, error: edError } = await supabase
          .from('akhbar_editions')
          .select('id')
          .eq('edition_date', selectedDate)
          .eq('is_published', true)
          .maybeSingle();

        if (edError) throw edError;
        if (!edition) {
          setPages([]);
          return;
        }

        const { data: pageData, error: pgError } = await supabase
          .from('akhbar_pages')
          .select('id, page_number, image_url')
          .eq('edition_id', edition.id)
          .order('page_number', { ascending: true });

        if (pgError) throw pgError;
        setPages(pageData || []);
      } catch (err) {
        console.error('Error fetching e-paper:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchEdition();
  }, [selectedDate, supabase]);

  const closeLightbox = () => { setLightboxIndex(null); setZoom(1); };
  const nextLightbox = () => { if (lightboxIndex === null) return; setLightboxIndex((lightboxIndex + 1) % pages.length); setZoom(1); };
  const prevLightbox = () => { if (lightboxIndex === null) return; setLightboxIndex((lightboxIndex - 1 + pages.length) % pages.length); setZoom(1); };

  const handleDownload = async () => {
    if (lightboxIndex === null) return;
    const url = pages[lightboxIndex].image_url;
    const response = await fetch(url);
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `nexus-epaper-${selectedDate}-p${pages[lightboxIndex].page_number}.jpg`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#FDF8F0] font-english pb-20 overflow-x-hidden" dir="ltr">
      {/* -- Top Masthead / Calendar Redesign -- */}
      <MastheadTemplate 
        selectedDate={selectedDate} 
        baseUrl="/akhbar"
      />

      {/* -- Pagination Bar (Always Visible) -- */}
      <div className="max-w-[1400px] mx-auto px-4 mb-8">
        <div className="flex flex-col sm:flex-row items-center justify-between bg-white/80 p-4 border border-gray-200 rounded-sm shadow-sm font-english font-bold text-xl text-gray-600 gap-4">
           <div>
             <span>Total Pages: {pages.length}</span>
           </div>
           
           <div className="flex items-center gap-4">
             <button 
               onClick={() => {
                 const d = new Date(selectedDate);
                 d.setDate(d.getDate() - 1);
                 const newDate = d.toISOString().split('T')[0];
                 setSelectedDate(newDate);
                 const params = new URLSearchParams(window.location.search);
                 params.set('date', newDate);
                 window.history.pushState(null, '', `?${params.toString()}`);
               }}
               className="bg-[#e7e2da] text-[#5a403c] px-4 py-2 hover:bg-[#FF6900] hover:text-white transition-colors rounded-sm flex items-center gap-2"
             >
               <span className="material-symbols-outlined text-sm">arrow_back</span>
               Previous Issue
             </button>
             <button 
               onClick={() => {
                 const todayStr = new Date().toISOString().split('T')[0];
                 setSelectedDate(todayStr);
                 const params = new URLSearchParams(window.location.search);
                 params.delete('date');
                 window.history.pushState(null, '', window.location.pathname);
               }}
               title="Today's ePaper"
               className="text-[#FF6900] min-w-[150px] text-center bg-[#fdf8f0] px-4 py-2 rounded-full border border-[#FF6900]/20 hover:bg-[#FF6900] hover:text-white transition-colors cursor-pointer group flex flex-col items-center justify-center leading-none"
             >
               <span className="mb-0.5">{formatDateEnglish(selectedDate)}</span>
               <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity font-normal">View Today's ePaper</span>
             </button>
             <button 
               onClick={() => {
                 const d = new Date(selectedDate);
                 d.setDate(d.getDate() + 1);
                 setSelectedDate(d.toISOString().split('T')[0]);
                 const params = new URLSearchParams(window.location.search);
                 params.set('date', d.toISOString().split('T')[0]);
                 window.history.pushState(null, '', `?${params.toString()}`);
               }}
               className="bg-[#e7e2da] text-[#5a403c] px-4 py-2 hover:bg-[#FF6900] hover:text-white transition-colors rounded-sm flex items-center gap-2"
             >
               Next Issue
               <span className="material-symbols-outlined text-sm">arrow_forward</span>
             </button>
           </div>
        </div>
      </div>

      {/* -- Main Grid -- */}
      <div className="max-w-[1400px] mx-auto px-4">
        {/* Ad Block */}
        <AdsTemplate size="leaderboard" className="mb-4" />
        
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block w-12 h-12 border-4 border-[#FF6900]/30 border-t-[#FF6900] rounded-full animate-spin" />
            <p className="mt-4 text-2xl font-bold text-gray-400">Loading...</p>
          </div>
        ) : pages.length > 0 ? (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 pt-4">
              {pages.map((pg, idx) => (
                <div key={pg.id} className="group cursor-pointer flex flex-col items-center" onClick={() => setLightboxIndex(idx)}>
                  <div className="relative aspect-[3/4.5] w-full overflow-hidden bg-white shadow-md border border-gray-300 transition-all group-hover:shadow-2xl group-hover:scale-[1.03] group-hover:border-[#FF6900]">
                    <img src={pg.image_url} alt={`Page ${pg.page_number}`} className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-700 hover:filter-none" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-[#FF6900]/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="bg-[#FF6900] text-white px-6 py-2 rounded-full font-bold">Read Page</div>
                    </div>
                  </div>
                  <div className="mt-4 font-english font-bold text-2xl text-gray-800 bg-white w-full text-center py-2 border border-gray-200 rounded-sm">
                    Page {pg.page_number}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-32 text-center bg-white/50 border-2 border-dashed border-gray-300 rounded-xl mt-8">
             <div className="text-8xl mb-6 opacity-20 text-[#FF6900]">📰</div>
             <h2 className="text-4xl font-bold text-gray-400 mb-4 px-4 leading-normal">
               {selectedDate < new Date().toISOString().split('T')[0] 
                 ? 'No ePaper was published on this day' 
                 : "Today's ePaper has not been published yet"}
             </h2>
             <p className="text-gray-400 text-xl font-english">Please select another date from the calendar.</p>
          </div>
        )}
      </div>

      {/* -- Lightbox -- */}
      {lightboxIndex !== null && (
        <div className="fixed inset-0 z-[100] bg-black/98 flex flex-col items-center justify-center backdrop-blur-md overflow-hidden">
           <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-[110] text-white bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-6">
                <button onClick={closeLightbox} className="w-14 h-14 flex items-center justify-center bg-white/10 hover:bg-[#FF6900] rounded-full text-4xl font-light">✕</button>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold">Page {pages[lightboxIndex].page_number} / {pages.length}</span>
                  <span className="text-sm opacity-60 font-english uppercase">{selectedDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setZoom(z => Math.min(z + 0.5, 3))} className="w-14 h-14 flex items-center justify-center bg-white/10 hover:bg-[#ebb314] rounded-full text-3xl">+</button>
                <button onClick={() => setZoom(z => Math.max(z - 0.5, 1))} className="w-14 h-14 flex items-center justify-center bg-white/10 hover:bg-[#ebb314] rounded-full text-3xl">−</button>
                <button onClick={handleDownload} className="hidden md:flex ml-4 px-8 py-3 bg-[#1F80FD] hover:bg-white hover:text-black rounded-full font-bold flex items-center gap-2">Download ↓</button>
              </div>
           </div>
           <div className="w-full h-full p-4 flex items-center justify-center overflow-auto pointer-events-auto" onClick={closeLightbox}>
              <div 
                className="transition-transform duration-500 ease-out" 
                style={{ transform: `scale(${zoom})`, cursor: zoom > 1 ? 'grab' : 'zoom-in' }}
                onClick={(e) => { e.stopPropagation(); if (zoom === 1) setZoom(2); else setZoom(1); }}
              >
                <img src={pages[lightboxIndex].image_url} className="max-w-[100vw] max-h-[92vh] object-contain shadow-2xl rounded-sm" alt="Page View" />
              </div>
           </div>
           {zoom === 1 && (
             <>
               <button onClick={(e) => { e.stopPropagation(); prevLightbox(); }} className="absolute left-8 top-1/2 -translate-y-1/2 w-24 h-24 hover:bg-white/10 rounded-full text-white/30 hover:text-[#ebb314] text-8xl transition-all">‹</button>
               <button onClick={(e) => { e.stopPropagation(); nextLightbox(); }} className="absolute right-8 top-1/2 -translate-y-1/2 w-24 h-24 hover:bg-white/10 rounded-full text-white/30 hover:text-[#ebb314] text-8xl transition-all">›</button>
             </>
           )}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      ` }} />
    </div>
  );
}

/**
 * [AkhbarPage] — Main Entry Point for /akhbar.
 * Resolves the default export requirement and wraps searchParams usage in Suspense.
 */
export default function AkhbarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FDF8F0] flex items-center justify-center">
        <div className="text-center font-english">
          <div className="inline-block w-12 h-12 border-4 border-[#FF6900]/30 border-t-[#FF6900] rounded-full animate-spin mb-4" />
          <p className="text-2xl font-bold text-gray-400">Loading ePaper...</p>
        </div>
      </div>
    }>
      <AkhbarContent />
    </Suspense>
  );
}

