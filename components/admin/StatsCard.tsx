export default function StatsCard({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-xs font-sans font-bold uppercase tracking-wider mb-1">{label}</p>
        <h3 className="text-3xl font-black text-slate-900">{value}</h3>
      </div>
      <div className="text-4xl bg-slate-50 p-4 rounded-2xl text-[#FF6900]">{icon}</div>
    </div>
  );
}
