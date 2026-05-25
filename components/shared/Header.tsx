'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CategoryItem, CATEGORY_LABELS_EN } from '@/types';

import AdSlot from './AdSlot';
import SocialIcons from './SocialIcons';
import dynamic from 'next/dynamic';

// Dynamic No-SSR Widgets to kill hydration interaction blocks
const PrayerTimes = dynamic(() => import('./PrayerTimes'), { ssr: false });
const WeatherWidget = dynamic(() => import('./WeatherWidget'), { ssr: false });

interface NamazTime { label: string; time: string; }

/* ── Fallback ─────────────────────────────────── */
const NAMAZ_DEFAULT: NamazTime[] = [
  { label: 'Fajr', time: '04:41' },
  { label: 'Sunrise', time: '05:58' },
  { label: 'Dhuhr', time: '12:22' },
  { label: 'Asr', time: '15:45' },
  { label: 'Maghrib', time: '18:35' },
  { label: 'Isha', time: '19:58' },
];

// Dynamic No-SSR Clock
const LiveClock = dynamic(() => Promise.resolve(InternalClock), { ssr: false });

function InternalClock() {
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Karachi' }));
      setDate(now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  if (!isMounted) return <div className="flex items-center gap-4 text-white/90 opacity-0 min-h-[24px]"></div>;

  return (
    <div className="flex items-center gap-4 text-white/90 animate-in fade-in" suppressHydrationWarning>
      <span className="font-sans text-sm font-semibold">{date}</span>
      <span className="font-sans text-xs font-bold bg-white/10 px-2 py-0.5 border border-white/5 rounded-sm">{time}</span>
    </div>
  );
}


export default function Header() {
  const pathname = usePathname();
  const [namaz, setNamaz] = useState<NamazTime[]>(NAMAZ_DEFAULT);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<CategoryItem[]>([
    { id: '1', slug: 'politics', label: 'politics', is_active: true, color: '#FF6900', sort_order: 1, created_at: new Date().toISOString() },
    { id: '2', slug: 'sports', label: 'sports', is_active: true, color: '#0284C7', sort_order: 2, created_at: new Date().toISOString() },
    { id: '3', slug: 'business', label: 'business', is_active: true, color: '#0D9488', sort_order: 3, created_at: new Date().toISOString() },
    { id: '4', slug: 'entertainment', label: 'entertainment', is_active: true, color: '#8B5CF6', sort_order: 4, created_at: new Date().toISOString() },
  ]);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const router = useRouter();

  // Fetch dynamic categories
  useEffect(() => {
    async function fetchCats() {
      try {
        const res = await fetch('/api/categories');
        const data = await res.json();
        const cats = Array.isArray(data) ? data : [];
        setCategories(cats.filter((c: CategoryItem) => c.is_active));
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    }
    fetchCats();
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMoreOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
    }
  };

  return (
    <header className="nuclear-top w-full bg-white shadow-sm" suppressHydrationWarning>


      {/* ── Top Bar: Social + Navigation ─────────────────── */}
      <div className="hidden md:flex bg-[#0B0F19] h-[44px] items-center justify-between px-4 lg:px-8" suppressHydrationWarning>

        <Link
          href="/akhbar"
          className="flex items-center gap-2 bg-[#FF6900] hover:bg-[#FF8533] transition-all text-white text-xs font-sans uppercase tracking-widest px-4 py-1.5 font-black hover:scale-105 active:scale-95 shadow-[0_0_10px_rgba(255,105,0,0.3)]"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" /></svg>
          E-PAPER
        </Link>
        <div className="flex items-center gap-3">
          <SocialIcons variant="header" iconClassName="w-5 h-5" />
          <Link href="/about" className="text-[#94A3B8] hover:text-white transition-colors font-sans text-xs font-bold border-l border-gray-700 px-3 py-1">About Us</Link>
          <Link href="/contact" className="text-[#94A3B8] hover:text-white transition-colors font-sans text-xs font-bold border-l border-gray-700 px-3 py-1">Contact</Link>
          <Link href="/admin/login" className="flex items-center gap-1.5 text-[#FF6900] hover:text-white transition-colors font-sans text-xs font-black border-l border-gray-700 px-3 py-1">
            <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
            Admin Login
          </Link>
        </div>
      </div>

      {/* ── Live Utilities: Prayers + Weather + Clock ──── */}
      <div className="hidden md:block bg-[#0F172A] border-b border-[#020617]" dir="ltr" suppressHydrationWarning>
        <div className="max-w-[1400px] mx-auto px-4 py-2 flex flex-col md:flex-row items-center justify-between gap-4">

          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 w-full md:w-auto">
            {/* Real-time Prayer Times Widget */}
            <PrayerTimes />

            <div className="h-4 w-px bg-white/20 hidden md:block" />

            {/* Live Weather Widget */}
            <WeatherWidget />
          </div>

          {/* Live Clock & Date */}
          <div className="flex items-center gap-4">
            <LiveClock />
          </div>
        </div>
      </div>


      {/* ── Logo + Dynamic Ad ────────────────────────── */}
      <div className="hidden md:flex max-w-[1400px] mx-auto px-4 py-4 flex-row items-center justify-between gap-4 relative z-40">
        <Link href="/" className="flex-shrink-0 relative z-50 cursor-pointer">
          <div className="flex items-center gap-2 select-none">
            <span className="bg-[#FF6900] text-white px-3 py-1.5 rounded-sm font-sans font-black tracking-tighter text-2xl shadow-[0_0_15px_rgba(255,105,0,0.3)]">NEXUS</span>
            <span className="font-sans font-black tracking-widest text-[#0F172A] text-2xl">DAILY</span>
          </div>
        </Link>
        <div className="flex-1 max-w-[728px] h-[90px]">
          <AdSlot position="header_top" className="w-full h-full" />
        </div>
      </div>

      {/* ── Category Nav (Desktop Only) ─────────────────────────────── */}
      <div className="hidden md:block bg-[#0B0F19] border-t-4 border-[#0F172A] relative z-50" dir="ltr">
        <div className="max-w-[1400px] mx-auto flex items-center h-[54px]">
          {isSearchOpen ? (
            <div className="flex-1 px-4 h-full animate-in fade-in zoom-in-95 duration-200 flex items-center">
              <form onSubmit={handleSearch} className="flex items-center w-full h-full">
                <input
                  type="text"
                  autoFocus
                  placeholder="Type to search..."
                  className="w-full h-full bg-transparent text-[#FF6900] font-sans text-lg px-4 outline-none placeholder:text-[#FF6900]/40"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="text-white bg-[#0F172A] border border-[#FF6900] px-6 h-[40px] hover:bg-[#FF6900] hover:text-white transition-colors flex items-center justify-center font-sans text-sm rounded-sm font-bold shadow-md shadow-[0_0_10px_rgba(255,105,0,0.2)]">
                  Search
                </button>
              </form>
            </div>
          ) : (
            <>
              <Link href="/" className={`font-sans h-full flex items-center text-sm uppercase tracking-wider font-bold px-6 transition-all border-r border-gray-800 border-b-4 ${pathname === '/' ? 'text-[#FF6900] bg-[#1E293B] border-[#FF6900]' : 'text-white hover:text-[#FF6900] hover:bg-[#1E293B]/50 border-transparent'}`}>Home</Link>

          {(() => {
            const parentCategories = categories.filter(c => !c.parent_id);
            return parentCategories.slice(0, 7).map((link) => {
              const path = `/category/${link.slug}`;
              const isActive = pathname === path;
              const subs = categories.filter(c => c.parent_id === link.id);
              return (
                <div key={link.id} className="relative group/nav">
                  <Link href={path}
                    className={`flex h-full items-center gap-1 font-sans text-sm uppercase tracking-wider font-bold px-6 transition-all border-r border-gray-800 whitespace-nowrap border-b-4 ${isActive
                        ? 'text-[#FF6900] bg-[#1E293B] border-[#FF6900]'
                        : 'text-white hover:text-[#FF6900] hover:bg-[#1E293B]/50 border-transparent'
                      }`}>
                    {CATEGORY_LABELS_EN[link.slug] || link.label || link.slug}
                    {subs.length > 0 && <span className="material-symbols-outlined text-[18px] opacity-70">expand_more</span>}
                  </Link>
                  {subs.length > 0 && (
                    <div className="absolute top-full left-0 w-48 bg-[#1a1a1a] border-t-2 border-[#FF6900] opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible transition-all duration-200 z-[150] shadow-xl">
                      {subs.map(sub => (
                        <Link key={sub.id} href={`/category/${sub.slug}`} className="block font-sans text-sm text-white p-3 hover:bg-[#222] hover:text-[#FF6900] border-b border-white/5 text-left w-full">
                          {CATEGORY_LABELS_EN[sub.slug] || sub.label || sub.slug}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            });
          })()}

          {categories.length > 7 && (
            <div className="relative">
              <button
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`flex h-full items-center gap-2 font-sans text-sm uppercase tracking-wider font-bold px-6 transition-all border-r border-gray-800 border-b-4 relative z-[160] ${isMoreOpen ? 'text-[#FF6900] bg-[#1E293B] border-[#FF6900]' : 'text-white hover:text-[#FF6900] hover:bg-[#1E293B]/50 border-transparent'}`}
              >
                <span>More</span>
                <span className={`material-symbols-outlined transition-transform duration-200 ${isMoreOpen ? 'rotate-180' : ''}`}>expand_more</span>
              </button>

              {isMoreOpen && (
                <div className="absolute top-full left-0 w-64 bg-[#111] border-t-2 border-[#FF6900] shadow-2xl z-[150] animate-in fade-in slide-in-from-top-2">
                  {(() => {
                    const parentCategories = categories.filter(c => !c.parent_id);
                    return parentCategories.slice(7).map((link) => {
                      const path = `/category/${link.slug}`;
                      const subs = categories.filter(c => c.parent_id === link.id);
                      return (
                        <div key={link.id}>
                          <Link href={path}
                            className="block font-sans text-sm text-white p-4 hover:bg-[#222] hover:text-[#FF6900] border-b border-white/5 text-left w-full"
                          >
                            {CATEGORY_LABELS_EN[link.slug] || link.label || link.slug}
                          </Link>
                          {subs.map(sub => (
                            <Link key={sub.id} href={`/category/${sub.slug}`} className="block font-sans text-xs text-[#ccc] p-3 pl-8 hover:bg-[#222] hover:text-[#FF6900] border-b border-white/5 text-left w-full bg-black/20">
                              ↳ {CATEGORY_LABELS_EN[sub.slug] || sub.label || sub.slug}
                            </Link>
                          ))}
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          )}

              <Link href="/akhbar" className={`font-sans h-full flex items-center text-sm uppercase tracking-wider font-bold px-6 transition-all border-r border-gray-800 border-b-4 ${pathname === '/akhbar' ? 'text-[#FF6900] bg-[#1E293B] border-[#FF6900]' : 'text-white hover:text-[#FF6900] hover:bg-[#1E293B]/50 border-transparent'}`}>E-Paper</Link>
            </>
          )}

          {/* 🔍 Search Icon */}
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`ml-auto px-6 h-[54px] flex items-center justify-center transition-all border-l border-gray-800 ${isSearchOpen ? 'bg-[#FF6900] text-white shadow-[0_0_15px_rgba(255,105,0,0.3)]' : 'text-[#FF6900] hover:bg-white/10'}`}
            aria-label="Search"
          >
            <span className="material-symbols-outlined text-2xl font-bold">{isSearchOpen ? 'close' : 'search'}</span>
          </button>
        </div>
      </div>

      {/* ── Search Overlay (Mobile Only) ───────────────────────────── */}
      {isSearchOpen && (
        <div className="md:hidden absolute top-[64px] left-0 right-0 z-50 bg-[#0B0F19] py-6 shadow-2xl animate-in slide-in-from-top duration-300" dir="ltr">
          <div className="max-w-[1400px] mx-auto px-4">
            <form onSubmit={handleSearch} className="flex items-center gap-4">
              <input
                type="text"
                autoFocus
                placeholder="Search news..."
                className="flex-1 bg-white/10 border border-white/10 h-14 px-4 text-base font-sans text-white placeholder:text-white/40 outline-none focus:border-[#FF6900] transition-all rounded-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="bg-[#FF6900] text-white px-6 h-14 font-sans text-base font-bold hover:bg-[#FF8533] transition-colors rounded-sm flex items-center gap-2 shadow-[0_0_15px_rgba(255,105,0,0.3)]"
              >
                <span>Search</span>
                <span className="material-symbols-outlined text-sm">search</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Mobile Header & Hamburger ───────────────────────────── */}
      <div className="md:hidden bg-[#0B0F19] h-[64px] flex items-center justify-between px-4 sticky top-0 z-[100] shadow-md border-b-[3px] border-[#0F172A]">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-white hover:text-[#FF6900] transition-colors">
            <span className="material-symbols-outlined text-[32px]">{isMobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
          <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="text-[#FF6900]">
            <span className="material-symbols-outlined text-[28px]">{isSearchOpen ? 'close' : 'search'}</span>
          </button>
        </div>
        <Link href="/" className="absolute left-1/2 -translate-x-1/2 z-[110] cursor-pointer">
          <div className="flex items-center gap-1.5 select-none scale-95">
            <span className="bg-[#FF6900] text-white px-2.5 py-1 rounded-sm font-sans font-black tracking-tighter text-lg shadow-[0_0_10px_rgba(255,105,0,0.3)]">NEXUS</span>
            <span className="font-sans font-black tracking-widest text-white text-lg">DAILY</span>
          </div>
        </Link>
        <Link href="/akhbar" className="text-white font-sans text-xs bg-[#FF6900] px-3 py-1.5 font-bold whitespace-nowrap rounded-sm tracking-widest uppercase shadow-[0_0_10px_rgba(255,105,0,0.2)] hover:scale-105 transition-all">E-Paper</Link>
      </div>

      {/* ── Mobile Utilities Patti ───────────────────────────── */}
      <div className="md:hidden bg-[#0F172A] flex items-center justify-center overflow-x-auto whitespace-nowrap styled-scrollbar py-1.5 px-4 gap-6 border-b border-[#020617]" dir="ltr" suppressHydrationWarning>
        <div className="flex-shrink-0 scale-90 origin-left">
          <WeatherWidget />
        </div>
        <div className="w-px h-8 bg-white/20 flex-shrink-0" />
        <div className="flex-shrink-0">
          <LiveClock />
        </div>
      </div>

      {/* ── Mobile Hamburger Drawer ───────────────────────────── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 top-[64px] z-[90] md:hidden" dir="ltr">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <nav className="absolute top-0 left-0 w-[280px] h-full bg-[#0B0F19] shadow-2xl animate-in slide-in-from-left duration-300 overflow-y-auto pb-20">
            <div className="p-6 border-b border-white/10 text-center flex flex-col items-center justify-center">
              <Link href="/" className="cursor-pointer mb-2">
                <div className="flex items-center gap-1.5 select-none">
                  <span className="bg-[#FF6900] text-white px-2.5 py-1 rounded-sm font-sans font-black tracking-tighter text-lg shadow-[0_0_10px_rgba(255,105,0,0.3)]">NEXUS</span>
                  <span className="font-sans font-black tracking-widest text-white text-lg">DAILY</span>
                </div>
              </Link>
              <p className="font-sans text-xs text-[#94A3B8] mt-1">Your Voice, Globally</p>
            </div>

            <ul className="flex flex-col">
              <li>
                <Link href="/" className={`block font-sans text-base py-4 px-6 border-b border-white/5 transition-colors ${pathname === '/' ? 'bg-[#1E293B] text-[#FF6900] border-l-4 border-l-[#FF6900]' : 'text-white hover:bg-white/5'}`}>Home</Link>
              </li>
              {(() => {
                const parentCategories = categories.filter(c => !c.parent_id);
                return parentCategories.map((link) => {
                  const subs = categories.filter(c => c.parent_id === link.id);
                  return (
                    <li key={link.id}>
                      <Link href={`/category/${link.slug}`} className={`block font-sans text-base py-4 px-6 border-b border-white/5 transition-colors ${pathname === `/category/${link.slug}` ? 'bg-[#1E293B] text-[#FF6900] border-l-4 border-l-[#FF6900]' : 'text-white hover:bg-white/5'}`}>
                        {CATEGORY_LABELS_EN[link.slug] || link.label || link.slug}
                      </Link>
                      {subs.map(sub => (
                        <Link key={sub.id} href={`/category/${sub.slug}`} className={`block flex items-center font-sans text-sm py-3 px-6 pl-12 border-b border-white/5 transition-colors bg-white/5 ${pathname === `/category/${sub.slug}` ? 'text-[#FF6900]' : 'text-[#ccc] hover:text-white'}`}>
                           <span className="material-symbols-outlined text-[16px] mr-2 text-gray-500 overflow-visible">subdirectory_arrow_right</span>
                           {CATEGORY_LABELS_EN[sub.slug] || sub.label || sub.slug}
                        </Link>
                      ))}
                    </li>
                  );
                });
              })()}
              <li>
                <Link href="/akhbar" className={`block font-sans text-base py-4 px-6 border-b border-white/5 transition-colors ${pathname === '/akhbar' ? 'bg-[#1E293B] text-[#FF6900] border-l-4 border-l-[#FF6900]' : 'text-white hover:bg-white/5'}`}>E-Paper</Link>
              </li>
            </ul>

            <div className="p-6 mt-4 flex flex-col gap-4 border-t border-[#FF6900]/20 bg-black/20">
              <Link href="/about" className="font-sans text-sm text-[#94A3B8] hover:text-white flex items-center gap-2">About Us</Link>
              <Link href="/contact" className="font-sans text-sm text-[#94A3B8] hover:text-white flex items-center gap-2">Contact</Link>
              <Link href="/admin/login" className="font-sans text-sm text-[#FF6900] font-bold flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                <span className="material-symbols-outlined text-xl">admin_panel_settings</span>
                Admin Login
              </Link>

              <div className="mt-8">
                <SocialIcons variant="header" iconClassName="w-5 h-5 text-white/70" />
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
