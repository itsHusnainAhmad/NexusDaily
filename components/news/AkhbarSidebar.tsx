'use client';
import Link from 'next/link';

interface AkhbarPage {
  id?: string;
  image_url: string;
  label?: string;
  page_number?: number;
}

interface Edition {
  edition_date?: string;
  akhbar_pages?: AkhbarPage[];
}

export default function AkhbarSidebar({ edition }: { edition: Edition | null }) {
  const pages = edition?.akhbar_pages?.slice(0, 4) || [];

  const dateLabel = edition?.edition_date
    ? new Date(edition.edition_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-white border border-gray-100 shadow-sm flex flex-col h-full overflow-hidden" dir="ltr" suppressHydrationWarning>
      {/* Header */}
      <div className="bg-[#FF6900] px-4 py-2 flex items-center justify-between flex-shrink-0" suppressHydrationWarning>
        <h3 className="font-english text-[18px] text-white font-bold leading-none">Today's ePaper</h3>
        <Link href={edition?.edition_date ? `/akhbar?date=${edition.edition_date}` : "/akhbar"} className="font-english text-xs text-white/70 hover:text-white transition-colors">More &rarr;</Link>
      </div>

      {/* Masthead */}
      <div className="bg-[#f5f0e8] border-b border-[#ddd] px-4 py-2 text-center flex-shrink-0" suppressHydrationWarning>
        <div className="flex items-center justify-center gap-1.5 select-none mb-1">
          <span className="bg-[#FF6900] text-white px-2 py-0.5 rounded-sm font-sans font-black tracking-tighter text-sm shadow-[0_0_8px_rgba(255,105,0,0.3)]">NEXUS</span>
          <span className="font-sans font-black tracking-widest text-[#0F172A] text-sm">DAILY</span>
        </div>
        <p className="font-english text-[11px] text-gray-600" suppressHydrationWarning>{dateLabel} | Sahiwal</p>
      </div>

      {/* Page thumbnails */}
      {pages.length > 0 ? (
        <div className="p-2 grid grid-cols-2 gap-1.5 overflow-hidden flex-1">
          {pages.map((pg, idx) => (
            <Link
              key={pg.id || idx}
              href={edition?.edition_date ? `/akhbar?date=${edition.edition_date}` : "/akhbar"}
              className="group relative border border-gray-200 hover:border-[#FF6900] transition-colors overflow-hidden h-full min-h-[120px]"
            >
              <img
                src={pg.image_url}
                alt={pg.label || `Page ${idx + 1}`}
                className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-center py-1">
                <span className="font-english text-[10px] text-white">{pg.label || `Page ${idx + 1}`}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#fdf8f0] border-y border-[#ddd]">
          <span className="text-4xl opacity-20 text-[#FF6900] mb-2">📰</span>
          <p className="font-english text-sm text-gray-500 text-center">ePaper is not available yet</p>
        </div>
      )}

      {/* CTA */}
      <div className="p-2 flex flex-col gap-1.5 border-t border-gray-100 bg-gray-50 flex-shrink-0">
        <Link
          href={edition?.edition_date ? `/akhbar?date=${edition.edition_date}` : "/akhbar"}
          className="w-full bg-[#FF6900] hover:bg-[#D35400] text-white font-english text-base py-2 text-center transition-colors shadow-sm"
        >
          View Full ePaper
        </Link>
      </div>
    </div>
  );
}

