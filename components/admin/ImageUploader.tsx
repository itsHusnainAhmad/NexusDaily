'use client';
import { useState } from 'react';
import { uploadWithProgress } from '@/lib/utils/upload-client';
import MediaPickerModal from './MediaPickerModal';
import { useToast } from '@/components/shared/ToastProvider';

interface MediaUploaderProps {
  onUpload: (url: string) => void;
  bucket?: 'article-images' | 'akhbar-pages' | 'ads';
  label?: string;
  subLabel?: string;
}

export default function MediaUploader({ 
  onUpload, 
  bucket = 'article-images', 
  label = "Drag and drop media files here", 
  subLabel = "Upload images, videos, and PDFs instantly" 
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (file: File) => {
    try {
      setUploading(true);
      setProgress(0);
      
      const result = await uploadWithProgress(file, bucket, (percent) => {
        setProgress(percent);
      });
      
      if (result.error) {
        showToast(`Upload failed: ${result.error}`, 'error');
      } else if (result.url) {
        setProgress(100);
        onUpload(result.url);
        showToast('Uploaded successfully!', 'success');
      }
    } catch (error: any) {
      showToast(`Upload failed: ${error.message}`, 'error');
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 800);
    }
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      Array.from(e.dataTransfer.files).forEach(f => handleFile(f));
    }
  };

  return (
    <div className="relative group w-full">
      <div 
        onDragEnter={onDrag} 
        onDragLeave={onDrag} 
        onDragOver={onDrag} 
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl p-8 md:p-12 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
          dragActive 
            ? 'border-[#FF6900] bg-orange-50/10' 
            : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-[#FF6900]/40'
        }`}
      >
        <input
          type="file"
          id={`media-upload-${bucket}`}
          accept="*/*"
          multiple
          onChange={(e) => {
             if (e.target.files) {
                Array.from(e.target.files).forEach(f => handleFile(f));
             }
          }}
          disabled={uploading}
          className="hidden"
        />
        <label htmlFor={`media-upload-${bucket}`} className="cursor-pointer flex flex-col items-center w-full">
          {uploading ? (
             <div className="flex flex-col items-center w-full max-w-xs">
                {/* Progress Circle */}
                <div className="relative w-20 h-20 mb-4">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                    <circle 
                      cx="50" cy="50" r="42" fill="none" 
                      stroke="#FF6900" strokeWidth="8" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      strokeDashoffset={`${2 * Math.PI * 42 * (1 - progress / 100)}`}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-sans text-sm font-black text-[#FF6900]">{progress}%</span>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-[#FF6900] h-full rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="font-sans text-xs font-bold text-[#FF6900] mt-3 animate-pulse">
                  {progress < 100 ? 'Uploading...' : 'Complete! ✓'}
                </p>
             </div>
          ) : (
              <>
                <div className="w-16 h-16 bg-orange-50 text-[#FF6900] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-3xl">add_photo_alternate</span>
                </div>
                <h3 className="font-sans text-lg font-black text-slate-800 mb-1">{label}</h3>
                <p className="font-sans text-xs text-slate-450 mb-6">{subLabel}</p>
                <div className="flex flex-col md:flex-row gap-3 items-center w-full justify-center">
                  <div className="bg-[#FF6900] text-white px-8 py-2.5 font-sans text-xs font-bold rounded-lg shadow-sm hover:bg-[#e05c00] active:scale-95 transition-all w-full md:w-auto">
                    Choose File
                  </div>
                  <button 
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowPicker(true); }}
                    className="bg-white text-slate-600 border border-slate-200 px-8 py-2.5 font-sans text-xs font-bold rounded-lg shadow-sm hover:bg-slate-50 active:scale-95 transition-all w-full md:w-auto"
                  >
                    Open Media Library
                  </button>
                </div>
              </>
           )}
        </label>
      </div>

      <MediaPickerModal 
         isOpen={showPicker} 
         onClose={() => setShowPicker(false)} 
         onSelect={onUpload} 
      />
    </div>
  );
}
