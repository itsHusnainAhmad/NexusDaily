'use client';
import { useState, useEffect, createContext, useContext } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface UndoConfig {
  action: () => void | Promise<void>;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, undoConfig?: UndoConfig) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<({ id: string; message: string; type: ToastType; undoConfig?: UndoConfig })[]>([]);
  const [undoingIds, setUndoingIds] = useState<Set<string>>(new Set());

  const showToast = (message: string, type: ToastType = 'success', undoConfig?: UndoConfig) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => {
      const updated = [...prev, { id, message, type, undoConfig }];
      // Keep max 5 toasts visible — remove oldest if over limit
      if (updated.length > 5) return updated.slice(updated.length - 5);
      return updated;
    });

    const duration = undoConfig ? 5000 : 3000;
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  const handleUndo = async (id: string, undoConfig: UndoConfig) => {
    setUndoingIds(prev => new Set(prev).add(id));
    await undoConfig.action();
    setUndoingIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-4 pointer-events-none w-max max-h-screen justify-end items-center" dir="ltr">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className="animate-in slide-in-from-bottom-5 fade-in duration-300"
          >
            <div className={`
              px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 backdrop-blur-md border relative overflow-hidden pointer-events-auto
              ${toast.type === 'success' ? 'bg-green-600/90 text-white border-green-400/50' : 
                toast.type === 'error' ? 'bg-red-600/90 text-white border-red-400/50' : 
                'bg-blue-600/90 text-white border-blue-400/50'}
            `}>
              {/* Progress Bar for Undo */}
              {toast.undoConfig && (
                <div 
                  className="absolute bottom-0 left-0 h-1 bg-white/40 origin-left"
                  style={{ width: '100%', animation: 'shrink 5s linear forwards' }}
                />
              )}
              
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[28px]">
                  {toast.type === 'success' ? 'check_circle' : toast.type === 'error' ? 'error' : 'info'}
                </span>
                <p className="font-english text-sm font-semibold leading-none">{toast.message}</p>
              </div>

              {toast.undoConfig && (
                <button 
                  onClick={() => handleUndo(toast.id, toast.undoConfig!)}
                  disabled={undoingIds.has(toast.id)}
                  className="ml-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-md font-english font-bold text-xs transition-colors border border-white/30 active:scale-95 disabled:opacity-50"
                >
                  {undoingIds.has(toast.id) ? 'Processing...' : 'Undo'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
