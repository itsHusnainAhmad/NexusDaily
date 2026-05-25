'use client';
import Image from 'next/image';
import { AkhbarPage } from '@/types';

export default function NewspaperLayout({ pages }: { pages: AkhbarPage[] }) {
  if (!pages || pages.length === 0) {
    return (
      <div className="py-32 text-center border-2 border-dashed border-on-surface/20 rounded-sm">
        <p className="text-2xl font-sans text-on-surface/50">Today's newspaper is not uploaded yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {pages.map((page) => (
        <div key={page.id} className="w-full bg-white shadow-ambient border border-on-surface/10 p-2">
          <div className="bg-surface-container text-center py-2 font-sans text-sm text-on-surface/60 mb-2 font-bold">
            Page Number {page.page_number}
          </div>
          <div className="relative w-full aspect-[2/3]">
            <Image 
              src={page.image_url} 
              alt={`Page ${page.page_number}`} 
              fill 
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
              className="object-contain grayscale-[0.2] contrast-105"
            />
          </div>
          {page.pdf_url && (
             <div className="mt-4 text-center pb-4">
                <a href={page.pdf_url} target="_blank" rel="noopener noreferrer" className="inline-block bg-primary text-white font-sans font-bold px-8 py-3 rounded-sm shadow-sm hover:bg-primary-dark transition-colors">
                  Download PDF
                </a>
             </div>
          )}
        </div>
      ))}
    </div>
  );
}
