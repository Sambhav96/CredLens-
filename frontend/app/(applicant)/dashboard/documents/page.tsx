'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, FileText, CheckCircle2, 
  X, AlertCircle, Eye, Trash2, ShieldCheck,
  RefreshCw, FileSpreadsheet, Zap, Wallet, TrendingUp, Loader2, ArrowRight
} from 'lucide-react';

import { useAuth } from '@/lib/context/AuthContext';
import { useDocuments } from '@/lib/hooks/useDocuments';

export default function DocumentsPage() {
  const { user } = useAuth();
  const { documents, isLoading, uploadDocument, deleteDocument, isUploading } = useDocuments(user?.id);
  const [activeTab, setActiveTab] = useState('All');
  
  // Drag states
  const [drag1, setDrag1] = useState(false);
  const [drag2, setDrag2] = useState(false);
  const [drag3, setDrag3] = useState(false);

  // Privacy states
  const [autoDelete, setAutoDelete] = useState(false);
  const [keepOption, setKeepOption] = useState('recalc');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  const handleDeleteAll = async () => {
    if (deleteInput === 'DELETE') {
      try {
        for (const doc of documents) {
          await deleteDocument(doc.id);
        }
        setShowDeleteModal(false);
        setDeleteInput('');
      } catch (err) {
        console.error('Failed to delete docs', err);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user?.id) {
      try {
        await uploadDocument(file);
      } catch (err) {
        console.error('Upload failed', err);
      }
    }
  };

  const filteredDocs = (documents || []).filter(doc => {
    if (activeTab === 'All') return true;
    return doc.status.toLowerCase() === activeTab.toLowerCase();
  });

  const processedCount = (documents || []).filter(d => d.status === 'processed' || d.status === 'completed').length;
  const pendingCount = (documents || []).filter(d => d.status === 'pending' || d.status === 'processing').length;
  const failedCount = (documents || []).filter(d => d.status === 'failed').length;

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1400px] mx-auto font-inter">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white font-space-grotesk tracking-tight mb-2">My Documents</h1>
          <p className="text-cs-text-secondary text-sm font-medium">Upload financial records to improve your credit score accuracy</p>
        </div>
        <label className="gradient-bg text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow shrink-0 shadow-md cursor-pointer">
          <Upload size={18} /> {isUploading ? 'Uploading...' : 'Upload New Document'}
          <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.csv,.png,.jpg,.jpeg" />
        </label>
      </div>

      {/* UPLOAD STATUS SUMMARY BAR */}
      <div className="glass-card p-5 rounded-[20px] border border-cs-border flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm bg-[#0B0F19]/90 backdrop-blur-md">
        <div className="flex items-center gap-6 w-full md:w-auto">
          <div className="flex flex-col">
            <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">{documents?.length || 0}</span>
            <span className="text-[10px] text-cs-text-muted uppercase tracking-widest font-bold">Total Docs</span>
          </div>
          <div className="w-px h-12 bg-cs-border hidden md:block" />
          <div className="flex flex-1 items-center justify-between md:justify-start gap-6 lg:gap-8 px-4 md:px-0">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-cs-green flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-cs-green shadow-glow-green" />{processedCount} Processed</span>
              <span className="text-xs font-bold text-cs-amber flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-cs-amber animate-pulse shadow-glow-amber" />{pendingCount} Pending</span>
            </div>
            <div className="flex flex-col justify-start h-full pt-0.5">
              <span className="text-xs font-bold text-cs-text-muted flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-cs-border" />{failedCount} Failed</span>
            </div>
          </div>
        </div>

        <div className="w-full md:w-72 flex flex-col gap-2.5">
          <div className="flex justify-between items-center text-sm font-bold uppercase tracking-wider">
            <span className="text-white text-xs">Score Accuracy</span>
            <span className="text-cs-green text-xs">87%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#151B2B] shadow-inner overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: '87%' }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full bg-cs-green rounded-full shadow-[0_0_10px_#10B981]" />
          </div>
        </div>
      </div>

      {/* ACTIVE UPLOAD ZONES SECTION */}
      <div className="flex flex-col gap-4 mt-4">
        <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Upload Documents</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ZONE 1 */}
          <div className="glass-card-elevated p-6 rounded-3xl border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cs-cyan/10 text-cs-cyan flex items-center justify-center border border-cs-cyan/20 shadow-inner">
                  <Wallet size={22} />
                </div>
                <span className="font-bold text-white text-[15px]">UPI Statement</span>
              </div>
              <span className="text-[10px] font-bold text-cs-green bg-cs-green/10 border border-cs-green/20 px-2.5 py-1 rounded-md uppercase tracking-widest shadow-sm">Most Important</span>
            </div>
            
            <label 
              onDragOver={(e) => { e.preventDefault(); setDrag1(true); }}
              onDragLeave={() => setDrag1(false)}
              onDrop={(e) => { e.preventDefault(); setDrag1(false); }}
              className={`flex-1 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[160px] ${drag1 ? 'border-cs-cyan bg-cs-cyan/5 shadow-glow-cyan' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'}`}
            >
              <input type="file" className="hidden" accept=".csv,.xlsx" />
              <Upload size={32} className="text-cs-text-muted mb-3" />
              <span className="text-sm font-semibold text-white mb-1.5">Drag & drop or click to upload</span>
              <span className="text-[11px] text-cs-text-muted uppercase tracking-wider font-semibold">Max 10MB</span>
            </label>
            
            <div className="flex items-center gap-2 mt-5 justify-center">
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.csv</span>
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.xlsx</span>
            </div>
          </div>

          {/* ZONE 2 */}
          <div className="glass-card-elevated p-6 rounded-3xl border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cs-violet/10 text-cs-violet-light flex items-center justify-center border border-cs-violet/20 shadow-inner">
                  <Zap size={22} />
                </div>
                <span className="font-bold text-white text-[15px]">Utility Bills</span>
              </div>
              <span className="text-[10px] font-bold text-cs-violet-light bg-cs-violet/10 border border-cs-violet/20 px-2.5 py-1 rounded-md uppercase tracking-widest shadow-sm">Recommended</span>
            </div>
            
            <label 
              onDragOver={(e) => { e.preventDefault(); setDrag2(true); }}
              onDragLeave={() => setDrag2(false)}
              onDrop={(e) => { e.preventDefault(); setDrag2(false); }}
              className={`flex-1 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[160px] ${drag2 ? 'border-cs-violet bg-cs-violet/5 shadow-[0_0_15px_rgba(124,58,237,0.15)]' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'}`}
            >
              <input type="file" multiple className="hidden" accept=".pdf,.jpg,.png" />
              <Upload size={32} className="text-cs-text-muted mb-3" />
              <span className="text-sm font-semibold text-white mb-1.5">Drag & drop or click to upload</span>
              <span className="text-[11px] text-cs-text-muted uppercase tracking-wider font-semibold">Multiple files allowed</span>
            </label>
            
            <div className="flex items-center gap-2 mt-5 justify-center">
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.pdf</span>
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.jpg</span>
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.png</span>
            </div>
          </div>

          {/* ZONE 3 */}
          <div className="glass-card-elevated p-6 rounded-3xl border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cs-amber/10 text-cs-amber flex items-center justify-center border border-cs-amber/20 shadow-inner">
                  <TrendingUp size={22} />
                </div>
                <span className="font-bold text-white text-[15px]">Gig Earnings</span>
              </div>
              <span className="text-[10px] font-bold text-cs-amber bg-cs-amber/10 border border-cs-amber/20 px-2.5 py-1 rounded-md uppercase tracking-widest shadow-sm">Optional</span>
            </div>
            
            <label 
              onDragOver={(e) => { e.preventDefault(); setDrag3(true); }}
              onDragLeave={() => setDrag3(false)}
              onDrop={(e) => { e.preventDefault(); setDrag3(false); }}
              className={`flex-1 border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[160px] ${drag3 ? 'border-cs-amber bg-cs-amber/5 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'}`}
            >
              <input type="file" className="hidden" accept=".csv,.xlsx,.pdf" />
              <Upload size={32} className="text-cs-text-muted mb-3" />
              <span className="text-sm font-semibold text-white mb-2">Drag & drop or click to upload</span>
              <div className="flex flex-wrap items-center justify-center gap-1 opacity-70">
                <span className="text-[10px] font-bold text-white tracking-wide">GPay • PhonePe • Paytm • Swiggy • Zomato</span>
              </div>
            </label>
            
            <div className="flex items-center gap-2 mt-5 justify-center">
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.csv</span>
              <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border uppercase tracking-widest shadow-inner">.pdf</span>
            </div>
          </div>
        </div>
      </div>

      {/* UPLOADED DOCUMENTS LIST */}
      <div className="flex flex-col gap-5 mt-6">
        <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Your Documents</h3>
        
        <div className="flex items-center gap-6 border-b border-cs-border overflow-x-auto pb-1 hide-scrollbar">
          {['All', 'Processed', 'Pending', 'Failed'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs font-bold uppercase tracking-widest transition-colors relative whitespace-nowrap ${activeTab === tab ? 'text-cs-cyan' : 'text-cs-text-muted hover:text-white'}`}
            >
              {tab} <span className="ml-1 opacity-80">({tab === 'All' ? docs.length : docs.filter(d => d.status.toLowerCase() === tab.toLowerCase()).length})</span>
              {activeTab === tab && (
                <motion.div layoutId="tabIndicatorDocs" className="absolute bottom-0 left-0 w-full h-0.5 bg-cs-cyan shadow-[0_0_8px_#06B6D4]" />
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 mt-2">
          <AnimatePresence mode="popLayout">
            {filteredDocs.map((doc) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                key={doc.id}
                className="glass-card p-4 rounded-[20px] border border-cs-border bg-[#0B0F19]/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-sm hover:border-cs-text-muted/30 transition-colors"
              >
                <div className="flex items-center gap-5 flex-1 min-w-0 w-full">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner
                    ${doc.type === 'csv' ? 'bg-cs-cyan/10 border-cs-cyan/20 text-cs-cyan' : 
                      doc.type === 'pdf' ? 'bg-cs-violet/10 border-cs-violet/20 text-cs-violet-light' : 
                      'bg-cs-amber/10 border-cs-amber/20 text-cs-amber'}`}
                  >
                    <FileText size={26} />
                  </div>
                  
                  <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-bold text-[15px] truncate">{doc.name}</span>
                      <span className="text-[10px] font-bold text-cs-text-secondary bg-[#151B2B] px-2.5 py-1 rounded-md border border-cs-border shrink-0 tracking-widest uppercase shadow-sm">{doc.source}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold text-cs-text-muted uppercase tracking-wider">
                      <span>{doc.size}</span>
                      <span className="w-1 h-1 rounded-full bg-cs-border" />
                      <span>{doc.date}</span>
                    </div>
                    
                    {/* Status specific UI below title */}
                    {doc.status === 'pending' && (
                      <div className="w-full max-w-sm h-1.5 bg-[#151B2B] rounded-full overflow-hidden mt-2 flex relative shadow-inner">
                        <div className="h-full w-1/2 bg-cs-amber rounded-full shadow-[0_0_10px_#F59E0B] animate-[pulse_1.5s_ease-in-out_infinite]" />
                        <motion.div 
                          className="absolute top-0 left-0 h-full w-[20%] bg-white/40 blur-[2px]"
                          animate={{ x: ['-100%', '500%'] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                      </div>
                    )}
                    {doc.status === 'failed' && (
                      <span className="text-[11px] font-bold text-cs-red mt-1 uppercase tracking-wider">Error: Unrecognized format or corrupted file.</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between w-full md:w-auto md:justify-end gap-6 border-t border-cs-border pt-5 md:pt-0 md:border-0 pl-1 md:pl-0 mt-2 md:mt-0">
                  
                  {/* Status Badges */}
                  <div className="shrink-0 w-32 flex justify-end">
                    {doc.status === 'processed' && (
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[11px] font-bold text-cs-green bg-cs-green/10 border border-cs-green/20 px-3.5 py-1.5 rounded-lg flex items-center gap-2 shadow-[0_0_10px_rgba(16,185,129,0.1)] uppercase tracking-widest">
                          <CheckCircle2 size={16} /> Parsed
                        </span>
                        <span className="text-[10px] text-cs-text-muted font-bold tracking-wide">{doc.features} features found</span>
                      </div>
                    )}
                    {doc.status === 'pending' && (
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="text-[11px] font-bold text-cs-amber bg-cs-amber/10 border border-cs-amber/20 px-3.5 py-1.5 rounded-lg flex items-center gap-2 shadow-[0_0_10px_rgba(245,158,11,0.1)] uppercase tracking-widest">
                          <Loader2 size={16} className="animate-spin" /> Processing
                        </span>
                        <span className="text-[10px] text-cs-text-muted font-bold tracking-wide">ETA ~30 sec</span>
                      </div>
                    )}
                    {doc.status === 'failed' && (
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold text-cs-red bg-cs-red/10 border border-cs-red/20 px-3.5 py-1.5 rounded-lg flex items-center gap-2 uppercase tracking-widest shadow-[0_0_10px_rgba(239,68,68,0.1)]">
                          <X size={16} /> Failed
                        </span>
                        <button className="text-[11px] font-bold text-white hover:text-cs-cyan hover:underline transition-colors uppercase tracking-widest">Retry</button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button className="w-10 h-10 rounded-xl border border-cs-border flex items-center justify-center text-cs-text-secondary hover:text-cs-cyan hover:border-cs-cyan/50 hover:bg-cs-cyan/10 transition-all shadow-sm">
                      <Eye size={18} />
                    </button>
                    <button className="w-10 h-10 rounded-xl border border-cs-border flex items-center justify-center text-cs-text-secondary hover:text-cs-red hover:border-cs-red/50 hover:bg-cs-red/10 transition-all shadow-sm">
                      <Trash2 size={18} />
                    </button>
                  </div>

                </div>
              </motion.div>
            ))}
            
            {filteredDocs.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center flex flex-col items-center">
                <FileText size={48} className="text-cs-border mb-5" />
                <h4 className="text-white font-bold text-lg mb-1">No documents found</h4>
                <p className="text-sm text-cs-text-muted font-medium">You haven't uploaded any documents in this category yet.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* PRIVACY CONTROLS SECTION */}
      <div className="glass-card p-8 rounded-[32px] border border-cs-violet/20 bg-[#0B0F19]/90 shadow-[0_0_30px_rgba(124,58,237,0.05)] mt-6">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck size={24} className="text-cs-violet-light" />
          <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Privacy & Data Controls</h3>
        </div>
        <p className="text-sm text-cs-text-secondary font-medium mb-8">You control your data. Delete any document at any time securely.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="flex flex-col gap-6 p-7 bg-[#111827]/60 rounded-3xl border border-cs-border">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">Data Retention</h4>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-cs-text-secondary">Auto-delete after score generation</span>
              <button 
                onClick={() => setAutoDelete(!autoDelete)}
                className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 border ${autoDelete ? 'bg-cs-violet-light border-cs-violet' : 'bg-[#0B0F19] border-cs-border'}`}
              >
                <motion.div 
                  layout
                  className={`w-4 h-4 rounded-full shadow-md bg-white`}
                  animate={{ x: autoDelete ? 24 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            <div className="w-full h-px bg-cs-border" />

            <div className="flex flex-col gap-4">
              <label className="flex items-start gap-4 cursor-pointer group">
                <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                  <input type="radio" name="retention" checked={keepOption === 'recalc'} onChange={() => setKeepOption('recalc')} className="hidden" />
                  <div className={`w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center transition-colors ${keepOption === 'recalc' ? 'border-cs-violet-light' : 'border-cs-text-muted group-hover:border-cs-text-secondary'}`}>
                    {keepOption === 'recalc' && <div className="w-2.5 h-2.5 rounded-full bg-cs-violet-light" />}
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white mb-0.5">Keep for score recalculation</span>
                  <span className="text-xs text-cs-text-muted font-medium leading-relaxed">Allows instant updates without re-uploading documents.</span>
                </div>
              </label>

              <label className="flex items-start gap-4 cursor-pointer group">
                <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                  <input type="radio" name="retention" checked={keepOption === '30days'} onChange={() => setKeepOption('30days')} className="hidden" />
                  <div className={`w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center transition-colors ${keepOption === '30days' ? 'border-cs-violet-light' : 'border-cs-text-muted group-hover:border-cs-text-secondary'}`}>
                    {keepOption === '30days' && <div className="w-2.5 h-2.5 rounded-full bg-cs-violet-light" />}
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white mb-0.5">Keep for 30 days max</span>
                  <span className="text-xs text-cs-text-muted font-medium leading-relaxed">Automatically deleted exactly 30 days after initial upload.</span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-7 bg-cs-red/5 rounded-3xl border border-cs-red/20">
            <h4 className="text-xs font-bold text-cs-red uppercase tracking-widest">Danger Zone</h4>
            <p className="text-sm text-cs-text-secondary font-medium leading-relaxed">Permanently delete all uploaded documents and reset your credit score computation entirely. This action cannot be reversed.</p>
            <div className="mt-auto pt-6">
              <button 
                onClick={() => setShowDeleteModal(true)}
                className="w-full glass-card border border-cs-red/30 text-cs-red font-bold py-3.5 rounded-xl hover:bg-cs-red/10 hover:border-cs-red/50 transition-colors shadow-[0_0_15px_rgba(239,68,68,0.1)] text-sm uppercase tracking-wider"
              >
                Delete All Documents
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* RE-SCORING TRIGGER */}
      <div className="glass-card-elevated p-6 rounded-[24px] border border-cs-border shadow-card mt-4 flex flex-col md:flex-row justify-between items-center gap-8 bg-gradient-to-r from-[#0B0F19] to-cs-cyan/5">
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-[#151B2B] flex items-center justify-center text-cs-cyan border border-cs-cyan/20 shadow-inner">
            <RefreshCw size={24} className={pendingCount > 0 ? "animate-spin" : ""} />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xl font-bold text-white font-space-grotesk tracking-tight">Re-calculate Score</span>
            <span className="text-[13px] font-medium text-cs-text-secondary">Upload new documents then recalculate your overall score instantly.</span>
          </div>
        </div>
        <button 
          disabled={pendingCount > 0}
          className="w-full md:w-auto gradient-bg text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow disabled:opacity-50 disabled:grayscale shadow-md text-lg"
        >
          Recalculate Now <ArrowRight size={20} />
        </button>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-[#080C14]/90 backdrop-blur-sm"
              onClick={() => setShowDeleteModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#111827] border border-cs-red/20 rounded-[32px] p-10 shadow-[0_0_50px_rgba(239,68,68,0.15)] flex flex-col"
            >
              <div className="w-20 h-20 rounded-full bg-cs-red/10 flex items-center justify-center text-cs-red mb-8 border border-cs-red/20 self-center shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                <AlertCircle size={40} />
              </div>
              <h2 className="text-2xl font-bold text-white text-center font-space-grotesk tracking-tight mb-3">Are you absolutely sure?</h2>
              <p className="text-sm text-cs-text-secondary text-center mb-10 leading-relaxed">
                This action cannot be undone. This will permanently delete all your financial records and reset your credit score.
              </p>
              
              <div className="flex flex-col gap-3 mb-10">
                <label className="text-xs font-bold text-cs-text-muted uppercase tracking-widest text-center">Type DELETE to confirm</label>
                <input 
                  type="text" 
                  value={deleteInput}
                  onChange={(e) => setDeleteInput(e.target.value)}
                  className="w-full bg-[#0B0F19] border border-cs-border focus:border-cs-red focus:shadow-[0_0_15px_rgba(239,68,68,0.2)] rounded-2xl h-14 px-4 text-white font-black tracking-widest text-center outline-none transition-all text-lg"
                  placeholder="DELETE"
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 glass-card border border-cs-border text-white font-bold py-4 rounded-2xl hover:bg-cs-surface-high transition-colors"
                >
                  Cancel
                </button>
                <button 
                  disabled={deleteInput !== 'DELETE'}
                  onClick={handleDeleteAll}
                  className="flex-1 bg-cs-red text-white font-bold py-4 rounded-2xl hover:bg-cs-red/90 transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] disabled:opacity-50 disabled:shadow-none"
                >
                  Delete Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
