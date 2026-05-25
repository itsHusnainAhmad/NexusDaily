'use client';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: (isPermanent: boolean) => void;
  onCancel: () => void;
  loading?: boolean;
  isPermanentOnly?: boolean;
}

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, loading, isPermanentOnly }: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" dir="ltr">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
        
        {/* Header (Warning Icon) */}
        <div className="bg-rose-50 p-6 flex justify-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center animate-pulse">
                <span className="material-symbols-outlined text-4xl">delete_forever</span>
            </div>
        </div>

        {/* Content */}
        <div className="p-8 text-center space-y-2">
          <h3 className="font-sans text-[22px] font-black text-slate-900">{title}</h3>
          <p className="font-sans text-sm text-slate-500 leading-relaxed">{message}</p>
        </div>

        {/* Actions - Soft / Hard Delete */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col gap-3">
          {!isPermanentOnly ? (
            <>
              <button 
                onClick={() => onConfirm(false)}
                disabled={loading}
                className="w-full bg-[#FF6900] text-white py-3 rounded-lg font-sans text-sm font-bold hover:bg-[#e05c00] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Move to Trash'}
              </button>
              
              <button 
                onClick={() => onConfirm(true)}
                disabled={loading}
                className="w-full bg-rose-50 text-rose-700 hover:bg-rose-100 py-3 rounded-lg font-sans text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                Permanently Delete
              </button>
            </>
          ) : (
            <button 
              onClick={() => onConfirm(true)}
              disabled={loading}
              className="w-full bg-rose-600 text-white py-3 rounded-lg font-sans text-sm font-bold hover:bg-rose-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Permanently Delete'}
            </button>
          )}

          <button 
            onClick={onCancel}
            disabled={loading}
            className="w-full bg-white border border-slate-200 text-slate-600 py-3 rounded-lg font-sans text-sm font-bold hover:bg-slate-50 active:scale-95 transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
