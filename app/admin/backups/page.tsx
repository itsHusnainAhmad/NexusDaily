'use client';
import { useState } from 'react';
import { useToast } from '@/components/shared/ToastProvider';

export default function BackupsPage() {
  const { showToast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const downloadBackup = async () => {
    setDownloading(true);
    try {
      showToast('Preparing backup, please wait...', 'info');
      const res = await fetch('/api/admin/backups/export', { cache: 'no-store' });
      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nexus-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      showToast('Backup successfully downloaded! ✅', 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to download backup.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const cards = [
    {
      icon: 'article',
      label: 'All Articles',
      desc: 'Includes published, drafts, and archived',
      color: 'bg-slate-50 text-[#0F172A]',
    },
    {
      icon: 'newspaper',
      label: 'Newspaper Editions',
      desc: 'All e-paper editions and pages',
      color: 'bg-slate-50 text-[#0F172A]',
    },
    {
      icon: 'category',
      label: 'Categories',
      desc: 'All categories and configuration parameters',
      color: 'bg-slate-50 text-[#0F172A]',
    },
    {
      icon: 'ads_click',
      label: 'Advertisements',
      desc: 'Active, scheduled, and draft banners',
      color: 'bg-slate-50 text-[#0F172A]',
    },
    {
      icon: 'groups',
      label: 'Subscribers',
      desc: 'All newsletter and platform subscribers',
      color: 'bg-slate-50 text-[#0F172A]',
    },
    {
      icon: 'perm_media',
      label: 'Media Assets',
      desc: 'All uploaded image paths and file references',
      color: 'bg-slate-50 text-[#0F172A]',
    },
  ];

  return (
    <div className="flex flex-col gap-8 w-full pb-16" dir="ltr">
      {/* Header */}
      <header className="mt-4">
        <h2 className="font-sans text-3xl font-black text-slate-900 leading-tight">
          Backup Management
        </h2>
        <p className="font-sans text-sm text-slate-500 mt-1">
          Export and download a complete archive of the database, including articles, media URLs, configurations, and user lists.
        </p>
      </header>

      {/* Main Download Card */}
      <div className="bg-gradient-to-br from-[#0B0F19] to-[#0F172A] border border-slate-800 rounded-2xl p-8 md:p-12 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
              <span className="material-symbols-outlined text-[36px] text-[#38BDF8]">backup</span>
            </div>
            <div>
              <h3 className="font-sans text-2xl font-bold">Complete Archive</h3>
              <p className="font-sans text-xs text-white/50">JSON Format — All-Inclusive Database Dump</p>
            </div>
          </div>
          <ul className="font-sans text-sm text-white/70 flex flex-col gap-1.5">
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-[#38BDF8]">check_circle</span> All published and draft articles</li>
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-[#38BDF8]">check_circle</span> Historical e-paper editions and pages</li>
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-[#38BDF8]">check_circle</span> Active advertisements and user lists</li>
            <li className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px] text-[#38BDF8]">check_circle</span> Complete media catalog and settings</li>
          </ul>
        </div>
        <button
          onClick={downloadBackup}
          disabled={downloading}
          className="bg-[#38BDF8] text-[#0B0F19] hover:bg-[#38BDF8]/95 px-8 py-4 rounded-xl font-sans text-lg font-black active:scale-95 transition-all shadow-lg flex items-center gap-3 whitespace-nowrap"
        >
          {downloading ? (
            <>
              <span className="w-5 h-5 border-2 border-[#0B0F19]/30 border-t-[#0B0F19] rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[24px]">download</span>
              Export Backup
            </>
          )}
        </button>
      </div>

      {/* What's Included */}
      <div>
        <h3 className="font-sans text-xl font-bold text-slate-900 mb-4">Database Schema Tables Included</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {cards.map(card => (
            <div key={card.label} className={`${card.color} border border-slate-100 p-5 rounded-xl flex items-start gap-4 shadow-sm`}>
              <span className="material-symbols-outlined text-[28px] text-[#38BDF8]">{card.icon}</span>
              <div>
                <p className="font-sans font-bold text-base text-slate-900">{card.label}</p>
                <p className="font-sans text-xs text-slate-500 mt-1">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <span className="material-symbols-outlined text-blue-600 text-[28px]">info</span>
          <div>
            <h4 className="font-sans text-base font-bold text-blue-900">Important Instructions</h4>
            <ul className="font-sans text-sm text-blue-800 mt-2 flex flex-col gap-2">
              <li>• The database archive will download in standard <b>.json</b> format.</li>
              <li>• Keep the downloaded file in a secure location (e.g. cloud storage or encrypted drive).</li>
              <li>• The backup records image URLs and database records; physical assets are secured inside Supabase Storage.</li>
              <li>• We highly recommend scheduling backups on a regular weekly basis.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Setup User Accounts Button (one-time) */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-6">
        <h4 className="font-sans text-base font-bold text-slate-950 mb-2">Administrator Provisioning</h4>
        <p className="font-sans text-sm text-slate-600 mb-4">
          Run the initial setup routine to configure system super-users, roles, and administrative profiles. (Recommended only once after migrations).
        </p>
        <button
          onClick={async () => {
            const res = await fetch('/api/admin/users/setup', { method: 'POST' });
            const data = await res.json();
            if (res.ok) showToast('System accounts provisioned successfully! ✅', 'success');
            else showToast(data.error ?? 'Failed to provision accounts.', 'error');
          }}
          className="bg-[#0F172A] hover:bg-[#38BDF8] hover:text-[#0B0F19] text-white px-6 py-3 rounded-lg font-sans text-sm font-semibold active:scale-95 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
          Provision System Users
        </button>
      </div>
    </div>
  );
}
