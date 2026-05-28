
import React, { useState } from 'react';
import { AppState, ChoirDocument, UserRole } from '../types';
import { 
  FileText, 
  Download, 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  Filter,
  MoreVertical,
  ChevronRight,
  ShieldCheck,
  FolderOpen
} from 'lucide-react';

interface DocumentsProps {
  state: AppState;
  onUpdateState: (newState: Partial<AppState>) => void;
}

const DocumentsView: React.FC<DocumentsProps> = ({ state, onUpdateState }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const isTrainer = state.currentUser?.role === UserRole.TRAINER || state.currentUser?.role === UserRole.ADMIN;

  const filteredDocs = state.documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'ALL' || doc.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      onUpdateState({ documents: state.documents.filter(d => d.id !== id) });
    }
  };

  const categories = [
    { id: 'ALL', label: 'All Files' },
    { id: 'SHEET_MUSIC', label: 'Sheet Music' },
    { id: 'HANDBOOK', label: 'Handbooks' },
    { id: 'LITURGY', label: 'Liturgy' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header & Upload */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
         <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-2">Choir Resources</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Official documents and repertoire</p>
         </div>
         {isTrainer && (
           <button className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 dark:shadow-none transition-all hover:scale-105 active:scale-95">
             <Plus size={18} /> Upload Resource
           </button>
         )}
      </div>

      {/* Search & Categories */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          <input 
            type="text"
            placeholder="Search by document title..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] pl-16 pr-6 py-5 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-sm transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-[2rem] overflow-x-auto scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-6 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                filterCategory === cat.id ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDocs.map(doc => (
          <div key={doc.id} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
               <div className="p-5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-3xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <FileText size={28} />
               </div>
               <div className="flex items-center gap-1">
                  <button className="p-3 text-slate-400 hover:text-indigo-600 transition-colors"><Download size={18} /></button>
                  {isTrainer && (
                    <button onClick={() => handleDelete(doc.id)} className="p-3 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={18} /></button>
                  )}
               </div>
            </div>
            
            <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{doc.title}</h4>
            
            <div className="space-y-4 mt-6">
               <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</span>
                  <span className="text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-widest">{doc.category.replace('_', ' ')}</span>
               </div>
               <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Uploaded By</span>
                  <span className="text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-widest">{doc.uploadedBy}</span>
               </div>
               <div className="h-px bg-slate-50 dark:bg-slate-800" />
               <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{doc.fileType} • {doc.size}</span>
                  <div className="flex items-center gap-1 text-emerald-500">
                    <ShieldCheck size={12} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Verified</span>
                  </div>
               </div>
            </div>
          </div>
        ))}

        {filteredDocs.length === 0 && (
          <div className="col-span-full py-32 text-center opacity-30">
             <FolderOpen size={64} className="mx-auto mb-6 text-slate-400" />
             <p className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">No resources found</p>
             <p className="text-xs font-bold text-slate-400 mt-2 uppercase">Refine your search or filter</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsView;
