'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import ImageResize from 'tiptap-extension-resize-image';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import Link from '@tiptap/extension-link';
import { useState } from 'react';
import ArticleSelectorModal from './ArticleSelectorModal';
import MediaSelectorModal from './MediaSelectorModal';

interface EditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function TiptapEditor({ content, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable StarterKit's built-in link to avoid duplicate extension warning
        link: false,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'right', 'center'],
        defaultAlignment: 'left',
      }),
      ImageResize.configure({
        inline: false,
        HTMLAttributes: {
          class: 'rounded-lg shadow-md object-cover tiptap-media',
        },
      } as any),
      Youtube.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            style: {
              default: 'width: 100%; aspect-ratio: 16/9; max-width: 100%; display: block; margin: 10px auto; resize: both; overflow: hidden;',
              parseHTML: element => element.getAttribute('style'),
              renderHTML: attributes => {
                if (!attributes.style) return {};
                return { style: attributes.style };
              },
            },
          };
        },
      }).configure({
        controls: true,
        nocookie: false,
        HTMLAttributes: {
          class: 'rounded-lg shadow-md tiptap-media',
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-[#FF6900] underline cursor-pointer hover:text-orange-700 transition-colors',
          rel: 'noopener noreferrer',
        },
      }),
    ],
    content: content || '<p dir="ltr"></p>',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[400px] font-sans p-6 bg-white rounded-b-md text-slate-800 leading-relaxed',
        dir: 'ltr'
      },
    },
  });

  const [isArticleModalOpen, setArticleModalOpen] = useState(false);
  const [isMediaModalOpen, setMediaModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [showYoutubeInput, setShowYoutubeInput] = useState(false);

  if (!editor) return null;

  const setLink = () => {
    if (showLinkInput) {
      if (linkUrl.trim()) {
        const url = linkUrl.startsWith('http') ? linkUrl : `https://${linkUrl}`;
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
      }
      setLinkUrl('');
      setShowLinkInput(false);
    } else {
      const previousUrl = editor.getAttributes('link').href || '';
      setLinkUrl(previousUrl);
      setShowLinkInput(true);
      setShowYoutubeInput(false);
    }
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setShowLinkInput(false);
    setLinkUrl('');
  };

  const addYoutube = () => {
    if (showYoutubeInput) {
      if (youtubeUrl.trim()) {
        const validPattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
        if (validPattern.test(youtubeUrl)) {
          editor.chain().focus().setYoutubeVideo({ src: youtubeUrl }).run();
        } else {
          alert('Invalid YouTube URL. Please enter a valid link.');
          return;
        }
      }
      setYoutubeUrl('');
      setShowYoutubeInput(false);
    } else {
      setShowYoutubeInput(true);
      setShowLinkInput(false);
    }
  };

  const handleMediaSelect = (url: string) => {
    editor.chain().focus().setImage({ src: url }).run();
  };

  const handleArticleSelect = (url: string, title: string) => {
    editor.chain().focus()
      .insertContent(`<a href="${url}"><strong>${title}</strong></a>`)
      .run();
  };

  return (
    <div className="border border-slate-200 rounded-md shadow-sm overflow-hidden bg-white">
      {/* Editor Toolbar */}
      <div className="bg-slate-50 p-2 border-b border-slate-200 flex items-center flex-wrap gap-2 sticky top-0 z-10 shadow-sm" dir="ltr">
        
        {/* Text Formatting */}
        <div className="flex bg-white rounded border border-slate-200 overflow-hidden">
          <button
            type="button"
            title="Bold"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-2 flex items-center justify-center transition-colors ${editor.isActive('bold') ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_bold</span>
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-2 flex items-center justify-center transition-colors border-l border-slate-200 ${editor.isActive('italic') ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_italic</span>
          </button>
        </div>

        {/* Headings */}
        <div className="flex bg-white rounded border border-slate-200 overflow-hidden">
          <button
            type="button"
            title="Heading 2"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`px-3 py-2 flex items-center font-sans font-bold text-xs transition-colors ${editor.isActive('heading', { level: 2 }) ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            H2
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`px-3 py-2 flex items-center font-sans font-bold text-xs transition-colors border-l border-slate-200 ${editor.isActive('heading', { level: 3 }) ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            H3
          </button>
        </div>

        {/* Alignment */}
        <div className="flex bg-white rounded border border-slate-200 overflow-hidden">
          <button
            type="button"
            title="Left Align"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            className={`p-2 flex items-center justify-center transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_align_left</span>
          </button>
          <button
            type="button"
            title="Center Align"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            className={`p-2 flex items-center justify-center transition-colors border-l border-slate-200 ${editor.isActive({ textAlign: 'center' }) ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_align_center</span>
          </button>
           <button
            type="button"
            title="Right Align"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            className={`p-2 flex items-center justify-center transition-colors border-l border-slate-200 ${editor.isActive({ textAlign: 'right' }) ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            <span className="material-symbols-outlined text-[18px]">format_align_right</span>
          </button>
        </div>
        
        {/* Separator */}
        <div className="w-[1px] h-6 bg-slate-200"></div>

        {/* Action Buttons: Links & Media */}
        <div className="flex bg-white rounded border border-slate-200 overflow-hidden">
           <button
             type="button"
             title="Add Link"
             onClick={setLink}
             className={`p-2 flex items-center justify-center transition-colors ${editor.isActive('link') ? 'bg-[#FF6900] text-white' : 'hover:bg-slate-50 text-slate-600'}`}
           >
             <span className="material-symbols-outlined text-[18px]">add_link</span>
           </button>
           
           <button
             type="button"
             title="Insert Article Link"
             onClick={() => setArticleModalOpen(true)}
             className="p-2 flex items-center justify-center transition-colors hover:bg-slate-50 text-slate-600 border-l border-slate-200"
           >
             <span className="material-symbols-outlined text-[18px]">post_add</span>
           </button>

           {editor.isActive('link') && (
             <button
                type="button"
                title="Remove Link"
                onClick={removeLink}
                className="p-2 flex items-center justify-center hover:bg-slate-50 text-rose-600 border-l border-slate-200 transition-colors"
             >
                <span className="material-symbols-outlined text-[18px]">link_off</span>
             </button>
           )}
           <button
             type="button"
             title="Insert Media"
             onClick={() => setMediaModalOpen(true)}
             className="p-2 flex items-center justify-center hover:bg-slate-50 text-slate-600 border-l border-slate-200 transition-colors"
           >
             <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
           </button>
           <button
             type="button"
             title="Insert YouTube Video"
             onClick={addYoutube}
             className={`p-2 flex items-center justify-center transition-colors border-l border-slate-200 ${showYoutubeInput ? 'bg-rose-600 text-white' : 'hover:bg-slate-50 text-rose-600'}`}
           >
             <span className="material-symbols-outlined text-[18px]">video_library</span>
           </button>
        </div>
        
        <div className="flex-grow"></div>
        <div className="text-xs text-slate-400 font-sans px-2 hidden md:block">Type article content here...</div>
      </div>
      
      {/* Inline Link Input Bar */}
      {showLinkInput && (
        <div className="bg-orange-50 p-3 border-b border-orange-200 flex items-center gap-2" dir="ltr">
          <span className="material-symbols-outlined text-[#FF6900] text-[18px]">link</span>
          <input 
            type="url"
            value={linkUrl}
            onChange={e => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 bg-white border border-orange-300 rounded px-3 py-1.5 text-xs font-sans focus:ring-2 focus:ring-[#FF6900]/50 outline-none"
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); setLink(); } if (e.key === 'Escape') { setShowLinkInput(false); setLinkUrl(''); } }}
          />
          <button type="button" onClick={setLink} className="bg-[#FF6900] text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-[#e05c00] transition-colors">
            Add Link
          </button>
          <button type="button" onClick={() => { setShowLinkInput(false); setLinkUrl(''); }} className="text-slate-400 hover:text-rose-500 transition-colors">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
      
      {/* Inline YouTube Input Bar */}
      {showYoutubeInput && (
        <div className="bg-red-50 p-3 border-b border-red-200 flex items-center gap-2" dir="ltr">
          <span className="material-symbols-outlined text-red-600 text-[18px]">smart_display</span>
          <input 
            type="url"
            value={youtubeUrl}
            onChange={e => setYoutubeUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 bg-white border border-red-300 rounded px-3 py-1.5 text-xs font-sans focus:ring-2 focus:ring-red-400 outline-none"
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addYoutube(); } if (e.key === 'Escape') { setShowYoutubeInput(false); setYoutubeUrl(''); } }}
          />
          <button type="button" onClick={addYoutube} className="bg-red-600 text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-red-700 transition-colors">
            Add Video
          </button>
          <button type="button" onClick={() => { setShowYoutubeInput(false); setYoutubeUrl(''); }} className="text-slate-400 hover:text-rose-500 transition-colors">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Editor Content Area */}
      <div className="max-h-[600px] overflow-y-auto custom-scrollbar relative">
        {editor && (
          <BubbleMenu 
            editor={editor} 
            shouldShow={({ editor }: { editor: any }) => editor.isActive('image') || editor.isActive('youtube')}
          >
            <div className="bg-white border border-slate-200 shadow-lg rounded-md p-1.5 flex gap-1.5 items-center text-slate-700 z-50">
               <button 
                 onClick={() => {
                   const type = editor.isActive('image') ? 'image' : 'youtube';
                   editor.chain().focus().updateAttributes(type, { style: 'width: 25%; float: right; margin: 0 0 10px 15px;' }).run();
                 }}
                 className="px-2 py-1 hover:bg-slate-50 rounded font-sans text-xs font-bold"
                 title="Float Right"
               >
                 Float Right
               </button>
               <button 
                 onClick={() => {
                   const type = editor.isActive('image') ? 'image' : 'youtube';
                   editor.chain().focus().updateAttributes(type, { style: 'width: 50%; display: block; margin: 15px auto;' }).run();
                 }}
                 className="px-2 py-1 hover:bg-slate-50 rounded font-sans text-xs font-bold border-l border-slate-200"
                 title="Center"
               >
                 Center
               </button>
               <button 
                 onClick={() => {
                   const type = editor.isActive('image') ? 'image' : 'youtube';
                   editor.chain().focus().updateAttributes(type, { style: 'width: 100%; display: block; margin: 15px auto;' }).run();
                 }}
                 className="px-2 py-1 hover:bg-slate-50 rounded font-sans text-xs font-bold border-l border-slate-200"
                 title="Full Width"
               >
                 Full Width
               </button>
            </div>
          </BubbleMenu>
        )}
        <EditorContent editor={editor} />
      </div>

      <ArticleSelectorModal 
        isOpen={isArticleModalOpen} 
        onClose={() => setArticleModalOpen(false)} 
        onSelect={handleArticleSelect} 
      />
      <MediaSelectorModal 
        isOpen={isMediaModalOpen} 
        onClose={() => setMediaModalOpen(false)} 
        onSelect={handleMediaSelect} 
      />
    </div>
  );
}
