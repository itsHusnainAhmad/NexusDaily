'use client';

import { ReactNode } from 'react';

export interface BulkAction {
  id: string;
  label: string;
  icon: string;
  onClick: () => void;
  variant?: 'danger' | 'success' | 'warning' | 'primary' | 'default';
  disabled?: boolean;
}

interface BulkActionsBarProps {
  selectedCount: number;
  totalCount: number;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
  actions: BulkAction[];
  
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  
  extraControls?: ReactNode;
}

export default function BulkActionsBar({
  selectedCount,
  totalCount,
  onSelectAll,
  onClearSelection,
  actions,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  extraControls
}: BulkActionsBarProps) {
  const isAllSelected = selectedCount > 0 && selectedCount === totalCount;
  
  const getButtonClass = (variant: BulkAction['variant'] = 'default') => {
    switch (variant) {
      case 'danger': return 'bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-200';
      case 'success': return 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200';
      case 'warning': return 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200';
      case 'primary': return 'bg-[#FF6900] text-white hover:bg-[#e05c00] border-[#FF6900]';
      default: return 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-sm mb-6 sticky top-4 z-40 transition-all duration-300">
      <div className="p-4 flex flex-col xl:flex-row items-center justify-between gap-4">
        
        {/* Right Side (Search & Filters) */}
        <div className="flex flex-col md:flex-row gap-3 w-full xl:w-auto flex-1">
          <div className="relative flex-1 min-w-[250px] max-w-lg">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]">search</span>
            <input 
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 bg-slate-50 rounded-xl border border-transparent focus:border-[#FF6900] font-sans text-xs outline-none transition-all"
            />
          </div>
          {extraControls && (
             <div className="flex gap-2 items-center">
                {extraControls}
             </div>
          )}
        </div>

        {/* Left Side (Selection & Actions) */}
        <div className="flex items-center gap-3 w-full xl:w-auto justify-between xl:justify-end flex-wrap bg-slate-50 p-1.5 rounded-xl">
          <div className="flex items-center gap-2 px-3">
             {onSelectAll && (
                <input 
                  type="checkbox" 
                  checked={isAllSelected}
                  ref={input => { if (input) input.indeterminate = selectedCount > 0 && selectedCount < totalCount; }}
                  onChange={isAllSelected ? onClearSelection : onSelectAll}
                  className="w-4 h-4 accent-[#FF6900] cursor-pointer"
                />
             )}
             <span className="font-sans text-xs font-bold text-slate-650">
               {selectedCount > 0 ? `${selectedCount} selected` : 'Select All'}
             </span>
             {selectedCount > 0 && onClearSelection && (
                <button onClick={onClearSelection} className="ml-2 font-sans text-xs text-slate-400 hover:text-[#FF6900] underline">
                  Clear
                </button>
             )}
          </div>
          
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3 ml-1">
            {actions.map(action => (
              <button
                key={action.id}
                onClick={action.onClick}
                disabled={selectedCount === 0 || action.disabled}
                className={`flex items-center gap-1.5 px-3 py-1.5 h-8 rounded-lg border font-sans text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed ${getButtonClass(action.variant)}`}
                title={action.label}
              >
                <span className="material-symbols-outlined text-[14px]">{action.icon}</span>
                <span className="hidden sm:inline">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
