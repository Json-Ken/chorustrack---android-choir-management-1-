
import React, { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, Save, X } from 'lucide-react';

interface LyricsEditorProps {
  initialValue: string;
  onSave: (value: string) => void;
  onCancel: () => void;
}

const LyricsEditor: React.FC<LyricsEditorProps> = ({ initialValue, onSave, onCancel }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  const execCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleSave = () => {
    if (editorRef.current) {
      onSave(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="lyrics-editor flex flex-col h-full bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg animate-in fade-in zoom-in-95 duration-200">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-1">
          <button
            onClick={() => execCommand('bold')}
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
            title="Bold"
          >
            <Bold size={18} />
          </button>
          <button
            onClick={() => execCommand('italic')}
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
            title="Italic"
          >
            <Italic size={18} />
          </button>
          <button
            onClick={() => execCommand('underline')}
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
            title="Underline"
          >
            <Underline size={18} />
          </button>
          <div className="w-px h-4 bg-slate-200 mx-1" />
          <button
            onClick={() => execCommand('insertUnorderedList')}
            className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-600"
            title="Bullet List"
          >
            <List size={18} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <X size={14} /> CANCEL
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-sm transition-all"
          >
            <Save size={14} /> SAVE LYRICS
          </button>
        </div>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        className="flex-1 p-8 min-h-[400px] overflow-y-auto font-serif text-xl text-slate-800 leading-relaxed focus:bg-white/50 transition-colors"
      />
      
      <div className="px-8 py-3 bg-slate-50 border-t border-slate-100">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Tip: Highlight text to apply formatting.
        </p>
      </div>
    </div>
  );
};

export default LyricsEditor;
