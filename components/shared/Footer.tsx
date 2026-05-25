import Link from 'next/link';
import { createClient } from '@/lib/supabase/admin';
import SocialIcons from './SocialIcons';
import { CATEGORY_LABELS_EN } from '@/types';

export default async function Footer() {
  const supabase = createClient();
  const { data: cats } = await supabase
    .from('categories')
    .select('slug, name, label, parent_id')
    .eq('is_active', true)
    .is('parent_id', null)
    .order('sort_order', { ascending: true });

  const categories = cats || [];

  return (
    <footer className="w-full bg-[#090D16] text-[#94A3B8] border-t-8 border-[#0F172A] mt-20 pt-16 pb-8" dir="ltr">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8">

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

          {/* Brand Section */}
          <div className="flex flex-col gap-6">
            <Link href="/" className="cursor-pointer">
              <div className="flex items-center gap-1.5 select-none">
                <span className="bg-[#FF6900] text-white px-2.5 py-1 rounded-sm font-sans font-black tracking-tighter text-lg shadow-[0_0_10px_rgba(255,105,0,0.3)]">NEXUS</span>
                <span className="font-sans font-black tracking-widest text-white text-lg">DAILY</span>
              </div>
            </Link>
            <p className="font-sans text-sm leading-relaxed text-[#94A3B8] border-l-4 border-[#FF6900] pl-4">
              Nexus Daily — Delivering world-class journalism, breaking news, and in-depth analysis from Sahiwal and around the globe with absolute integrity.
            </p>
            <div className="flex flex-col gap-2 mt-2">
              <a href="mailto:ha2506267@gmail.com" className="font-english text-sm hover:text-white transition-colors flex items-center gap-2">
                <span className="text-[#FF6900]">✉</span> ha2506267@gmail.com
              </a>
              <a href="tel:+923446672065" className="font-english text-sm hover:text-white transition-colors flex items-center gap-2">
                <span className="text-[#FF6900]">📞</span> +92 (344) 667-2065
              </a>
            </div>
          </div>

          {/* Dynamic Categories */}
          <div className="flex flex-col gap-6">
            <h3 className="font-sans text-lg text-white font-bold border-b border-white/10 pb-3">Quick Links</h3>
            <ul className="grid grid-cols-2 gap-4">
              <li>
                <Link href="/" className="font-sans text-sm text-[#94A3B8] hover:text-white transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-[#FF6900] rounded-full group-hover:bg-[#FF6900] transition-colors" />
                  Home
                </Link>
              </li>
              {categories.map((cat: any) => (
                <li key={cat.slug}>
                  <Link href={`/category/${cat.slug}`} className="font-sans text-sm text-[#94A3B8] hover:text-white transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 bg-[#FF6900] rounded-full group-hover:bg-[#FF6900] transition-colors" />
                    {(CATEGORY_LABELS_EN as any)[cat.slug] || cat.label || cat.slug}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/akhbar" className="font-sans text-sm text-[#94A3B8] hover:text-white transition-colors flex items-center gap-2 group">
                  <span className="w-1.5 h-1.5 bg-[#FF6900] rounded-full group-hover:bg-[#FF6900] transition-colors" />
                  E-Paper
                </Link>
              </li>
            </ul>
          </div>

          {/* Sahiwal Edition Info */}
          <div className="flex flex-col gap-6">
            <h3 className="font-sans text-lg text-white font-bold border-b border-white/10 pb-3">Sahiwal Edition</h3>
            <div className="bg-white/5 p-5 rounded-lg border border-white/10">
              <p className="font-sans text-sm text-[#94A3B8] leading-relaxed mb-4">
                Nexus Daily Sahiwal brings you localized English coverage, regional updates, daily epaper, and breaking stories right at your fingertips.
              </p>
              <Link href="/about" className="font-sans text-[#FF6900] hover:text-white transition-colors text-sm flex items-center gap-2">
                Read More &rarr;
              </Link>
            </div>
          </div>

          {/* Social */}
          <div className="flex flex-col gap-6">
            <h3 className="font-sans text-lg text-white font-bold border-b border-white/10 pb-3">Connect With Us</h3>
            <div className="flex flex-col gap-6">
              <SocialIcons variant="contact" iconClassName="w-6 h-6" className="gap-4" />
              <div className="mt-4">
                <Link href="/subscribe" className="bg-[#FF6900] hover:bg-[#FF8533] text-white px-6 py-3 rounded-sm font-sans text-sm font-bold transition-all inline-block w-full text-center hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,105,0,0.3)] hover:shadow-[0_0_25px_rgba(255,105,0,0.5)]">
                  Get News on WhatsApp
                </Link>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="border-t border-white/10 pt-8 mt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="font-sans text-xs text-[#64748B]">© 2026 Nexus Daily. All rights reserved.</p>
            <p className="font-english text-[10px] text-[#475569] tracking-widest uppercase">Established 2024 | Premium Press Network</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-sans text-xs">
            <Link href="/privacy" className="text-[#64748B] hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-[#64748B] hover:text-white transition-colors">Terms & Conditions</Link>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1">
            <div className="flex items-center gap-2 font-english text-[10px] tracking-widest text-[#475569] uppercase">
              <span>Developed by</span>
              <a href="https://husnainahmad.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-[#FF6900] font-bold hover:text-white transition-colors drop-shadow-[0_0_8px_rgba(255,105,0,0.2)]">Husnain Ahmad</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
