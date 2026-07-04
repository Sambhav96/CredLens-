'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Bell, Filter, SlidersHorizontal, ArrowRight,
  ShieldCheck, AlertTriangle, ShieldAlert, Clock, Info, XCircle,
  MoreHorizontal, Eye, ChevronLeft, ChevronRight, Check, ChevronDown
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';
import ScoreGauge from '@/components/ui/ScoreGauge';
import Link from 'next/link';

const queueData = [
  { id: 1, name: 'Jessica Davis', email: 'jessica.davis@email.com', ssn: '***-**-4321', score: 742, risk: 'Low', type: 'Personal Loan', amount: '$25,000', term: '36 months', status: 'Pending Review', time: '2 hours ago', date: 'May 30, 2025' },
  { id: 2, name: 'Michael Thompson', email: 'michael.t@email.com', ssn: '***-**-5678', score: 689, risk: 'Medium', type: 'Auto Loan', amount: '$18,500', term: '60 months', status: 'Pending Review', time: '4 hours ago', date: 'May 30, 2025' },
  { id: 3, name: 'Ashley Rodriguez', email: 'ashley.r@email.com', ssn: '***-**-9101', score: 612, risk: 'Medium', type: 'Personal Loan', amount: '$15,000', term: '24 months', status: 'Requires Info', time: '6 hours ago', date: 'May 30, 2025' },
  { id: 4, name: 'David Wilson', email: 'david.w@email.com', ssn: '***-**-2468', score: 548, risk: 'High', type: 'Debt Consolidation', amount: '$30,000', term: '48 months', status: 'Pending Review', time: '8 hours ago', date: 'May 30, 2025' },
  { id: 5, name: 'Sarah Johnson', email: 'sarah.j@email.com', ssn: '***-**-1357', score: 765, risk: 'Low', type: 'Home Improvement', amount: '$35,000', term: '60 months', status: 'Pending Review', time: '12 hours ago', date: 'May 30, 2025' },
  { id: 6, name: 'Robert Brown', email: 'robert.b@email.com', ssn: '***-**-7890', score: 498, risk: 'High', type: 'Personal Loan', amount: '$10,000', term: '36 months', status: 'Declined', time: '1 day ago', date: 'May 29, 2025' },
  { id: 7, name: 'Amanda Martinez', email: 'amanda.m@email.com', ssn: '***-**-3456', score: 701, risk: 'Low', type: 'Auto Loan', amount: '$22,000', term: '48 months', status: 'Requires Info', time: '1 day ago', date: 'May 29, 2025' }
];

const RiskBadge = ({ risk }: { risk: string }) => {
  let color = 'text-cs-green border-cs-green/30 bg-cs-green/10';
  let Icon = ShieldCheck;
  if (risk === 'Medium') { color = 'text-cs-amber border-cs-amber/30 bg-cs-amber/10'; Icon = AlertTriangle; }
  if (risk === 'High') { color = 'text-cs-red border-cs-red/30 bg-cs-red/10'; Icon = ShieldAlert; }
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${color}`}>
      <Icon size={12} /> {risk} Risk
    </div>
  )
}

const StatusBadge = ({ status }: { status: string }) => {
  let color = 'text-cs-amber';
  let Icon = Clock;
  if (status === 'Requires Info') { color = 'text-cs-cyan'; Icon = Info; }
  if (status === 'Declined') { color = 'text-cs-red'; Icon = XCircle; }
  return (
    <div className={`flex items-center gap-1.5 text-xs font-semibold ${color}`}>
      <Icon size={14} /> {status}
    </div>
  )
}

const getScoreLabel = (score: number) => {
  if (score >= 740) return <span className="text-cs-green">Very Good</span>;
  if (score >= 670) return <span className="text-cs-green">Good</span>;
  if (score >= 580) return <span className="text-cs-amber">Fair</span>;
  return <span className="text-cs-red">Poor</span>;
}

const ActionMenu = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)} 
        onBlur={() => setTimeout(() => setOpen(false), 200)} 
        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1A2235] border border-transparent hover:border-cs-border text-cs-text-secondary hover:text-white transition-colors"
      >
        <MoreHorizontal size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -10 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: -10 }} 
            className="absolute right-0 top-full mt-1 w-44 glass-card-elevated border-cs-border bg-[#111827]/95 backdrop-blur-xl rounded-xl p-1.5 z-50 shadow-[0_10px_40px_rgba(0,0,0,0.8)]"
          >
            {['View Details', 'Approve Application', 'Reject Application', 'Flag for Review', 'Add Note'].map((item, i) => (
              <button 
                key={item} 
                className={`w-full text-left px-3 py-2 text-xs font-bold uppercase tracking-wider text-cs-text-secondary hover:text-white hover:bg-[#1A2235] rounded-lg transition-colors ${i === 1 ? 'hover:text-cs-green' : ''} ${i === 2 ? 'hover:text-cs-red' : ''}`}
              >
                {item}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ApplicantQueue() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const toggleRow = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="officer" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-cs-cyan/5 blur-[120px] rounded-full pointer-events-none z-0" />
        
        {/* CUSTOM TOP BAR */}
        <div className="h-20 border-b border-cs-border/60 bg-[#080C14]/90 backdrop-blur-xl flex items-center justify-between px-6 lg:px-8 shrink-0 z-20 sticky top-0">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-white font-space-grotesk tracking-tight">CreditSight+</h1>
          </div>
          
          <div className="flex items-center bg-[#111827] border border-cs-border rounded-xl px-4 py-2.5 w-full max-w-lg mx-6 focus-within:border-cs-cyan/50 focus-within:bg-[#151B2B] transition-all shadow-inner">
            <Search size={16} className="text-cs-text-muted mr-3" />
            <input type="text" placeholder="Search applicants, SSN, or email..." className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-cs-text-muted font-medium" />
            <div className="bg-[#1A2235] border border-cs-border rounded px-2 py-0.5 text-[10px] text-cs-text-muted font-bold ml-3 shrink-0 shadow-sm">⌘K</div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="relative cursor-pointer hover:bg-[#111827] p-2.5 rounded-xl border border-transparent hover:border-cs-border transition-all">
              <Bell size={20} className="text-cs-text-secondary hover:text-white transition-colors" />
              <div className="absolute top-2 right-2 w-3.5 h-3.5 bg-cs-cyan rounded-full border-[2px] border-[#080C14] flex items-center justify-center text-[8.5px] font-black text-[#080C14] shadow-glow-cyan">8</div>
            </div>
            <button className="gradient-bg text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center gap-2">
              + New Application
            </button>
            <button className="p-2.5 text-cs-text-secondary hover:text-white hover:bg-[#111827] rounded-xl border border-transparent hover:border-cs-border transition-all">
              <Filter size={20} />
            </button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative z-10 hide-scrollbar bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.03)_0%,transparent_50%)]">
          <div className="max-w-[1600px] mx-auto flex flex-col gap-6 pb-20">
            
            {/* PAGE TITLE & STATS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-2">
              <div className="flex flex-col gap-1.5">
                <h2 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Applicant Queue</h2>
                <p className="text-sm font-medium text-cs-text-secondary">Review and manage incoming loan applications</p>
              </div>
              <div className="flex items-center gap-8 bg-[#111827] border border-cs-border px-6 py-3 rounded-2xl shadow-sm">
                <div className="flex flex-col items-center">
                  <span className="text-xl font-black text-white font-space-grotesk">52</span>
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">Total Applicants</span>
                </div>
                <div className="w-px h-8 bg-cs-border" />
                <div className="flex flex-col items-center">
                  <span className="text-xl font-black text-cs-amber font-space-grotesk drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]">18</span>
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">Pending Review</span>
                </div>
                <div className="w-px h-8 bg-cs-border" />
                <div className="flex flex-col items-center">
                  <span className="text-xl font-black text-cs-red font-space-grotesk drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">7</span>
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">High Risk</span>
                </div>
              </div>
            </div>

            {/* FILTER BAR */}
            <div className="glass-card p-3 rounded-2xl border border-cs-border bg-[#0B0F19]/80 shadow-sm flex flex-wrap items-center gap-3 relative z-20">
              <div className="flex items-center bg-[#111827] border border-cs-border rounded-xl px-3 py-2 w-64 focus-within:border-cs-cyan/50 transition-all">
                <Search size={14} className="text-cs-text-muted mr-2 shrink-0" />
                <input type="text" placeholder="Search applicants..." className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder:text-cs-text-muted" />
              </div>
              
              {['Loan Type', 'Loan Amount', 'Risk Tier', 'Status'].map(filter => (
                <button key={filter} className="flex items-center justify-between gap-4 bg-[#111827] border border-cs-border px-4 py-2 rounded-xl hover:bg-[#1A2235] transition-colors text-[13px] font-semibold text-white min-w-[140px]">
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">{filter}</span>
                    <span>All {filter.split(' ')[1]}s</span>
                  </div>
                  <ChevronDown size={14} className="text-cs-text-muted" />
                </button>
              ))}

              <div className="flex-1" />

              <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#151B2B] border border-cs-border text-white px-4 py-3 rounded-xl hover:bg-[#1A2235] transition-all">
                More Filters <SlidersHorizontal size={14} />
              </button>
            </div>

            {/* TABLE */}
            <div className="glass-card rounded-3xl border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col relative z-10 overflow-x-auto">
              
              {/* Header */}
              <div className="grid grid-cols-[auto_2.5fr_1fr_1.5fr_1.5fr_1.5fr_1.5fr_auto] gap-4 px-6 py-4 border-b border-cs-border/60 text-[10px] font-bold text-cs-text-muted uppercase tracking-widest bg-[#111827]/40 min-w-[1000px]">
                <div className="w-8 flex items-center justify-center" />
                <div>Applicant</div>
                <div className="text-center">Credit Score</div>
                <div>Risk Tier</div>
                <div>Loan Details</div>
                <div>Status</div>
                <div>Submitted</div>
                <div className="text-right w-20">Actions</div>
              </div>

              {/* Rows */}
              <div className="flex flex-col min-w-[1000px]">
                {queueData.map((row, i) => {
                  const isSelected = selectedIds.includes(row.id);
                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      key={row.id} 
                      className={`grid grid-cols-[auto_2.5fr_1fr_1.5fr_1.5fr_1.5fr_1.5fr_auto] gap-4 px-6 py-4 border-b border-cs-border/30 last:border-0 items-center transition-all group hover:bg-[#111827]/80 ${isSelected ? 'bg-[#111827] border-l-2 border-l-cs-cyan' : 'border-l-2 border-l-transparent'}`}
                    >
                      {/* Checkbox */}
                      <div className="w-8 flex items-center justify-center">
                        <button 
                          onClick={() => toggleRow(row.id)}
                          className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-cs-cyan border-cs-cyan text-[#080C14]' : 'border-cs-text-muted/50 text-transparent hover:border-cs-cyan opacity-0 group-hover:opacity-100'}`}
                        >
                          <Check size={12} className={isSelected ? 'opacity-100' : 'opacity-0'} />
                        </button>
                      </div>

                      {/* Applicant */}
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#1A2235] border border-cs-border flex items-center justify-center text-white font-bold text-sm shadow-inner shrink-0">
                          {row.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[14px] font-bold text-white">{row.name}</span>
                          <span className="text-xs font-medium text-cs-text-secondary mt-0.5">{row.email}</span>
                          <span className="text-[10px] font-bold text-cs-text-muted mt-0.5 tracking-wider">{row.ssn}</span>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="flex flex-col items-center justify-center relative w-full -ml-2">
                        <div className="w-12 h-12 relative flex items-center justify-center">
                          <ScoreGauge score={row.score} size="sm" animated={true} showLabel={true} showDelta={false} />
                        </div>
                        <span className="absolute -bottom-1 text-[9px] font-bold uppercase tracking-widest whitespace-nowrap bg-[#0B0F19] px-1">{getScoreLabel(row.score)}</span>
                      </div>

                      {/* Risk Tier */}
                      <div>
                        <RiskBadge risk={row.risk} />
                      </div>

                      {/* Loan Details */}
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px] font-bold text-white">{row.type}</span>
                        <span className="text-xs font-medium text-cs-text-secondary">{row.amount}</span>
                        <span className="text-[10px] font-bold text-cs-text-muted tracking-wider">{row.term}</span>
                      </div>

                      {/* Status */}
                      <div>
                        <StatusBadge status={row.status} />
                      </div>

                      {/* Submitted */}
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px] font-medium text-cs-text-secondary">{row.time}</span>
                        <span className="text-[10px] font-bold text-cs-text-muted tracking-wider">{row.date}</span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 w-20">
                        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1A2235] border border-transparent hover:border-cs-border text-cs-text-secondary hover:text-white transition-colors">
                          <Eye size={16} />
                        </button>
                        <ActionMenu />
                      </div>

                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 px-2">
              <span className="text-sm font-medium text-cs-text-muted">Showing <span className="text-white font-bold">1 to 7</span> of 52 applicants</span>
              <div className="flex items-center gap-1.5 p-1 glass-card border-cs-border rounded-xl bg-[#111827]/40 shadow-sm">
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:text-white hover:bg-[#1A2235] text-cs-text-muted transition-colors"><ChevronLeft size={16} /></button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-cs-cyan/10 border border-cs-cyan/30 text-cs-cyan font-bold text-xs shadow-inner">1</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:text-white hover:bg-[#1A2235] text-cs-text-secondary font-bold text-xs transition-colors">2</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:text-white hover:bg-[#1A2235] text-cs-text-secondary font-bold text-xs transition-colors">3</button>
                <span className="w-8 h-8 flex items-center justify-center text-cs-text-muted font-bold tracking-widest">...</span>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:text-white hover:bg-[#1A2235] text-cs-text-secondary font-bold text-xs transition-colors">8</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:text-white hover:bg-[#1A2235] text-cs-text-muted transition-colors"><ChevronRight size={16} /></button>
              </div>
            </div>

          </div>
        </main>

        {/* COMPARISON BOTTOM BAR (Feature #19) */}
        <AnimatePresence>
          {selectedIds.length >= 2 && (
            <motion.div 
              initial={{ y: 150, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }} 
              exit={{ y: 150, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="absolute bottom-6 left-0 right-0 z-50 pointer-events-none px-6 lg:px-8 flex justify-center"
            >
              <div className="glass-card max-w-3xl w-full rounded-2xl border border-cs-cyan/40 shadow-[0_10px_50px_rgba(6,182,212,0.2)] p-4 flex items-center justify-between pointer-events-auto bg-[#0B0F19]/95 backdrop-blur-2xl">
                <div className="flex items-center gap-4 pl-2">
                  <div className="bg-cs-cyan text-[#080C14] w-10 h-10 rounded-full flex items-center justify-center font-black text-lg shadow-glow-cyan">{selectedIds.length}</div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-white uppercase tracking-widest">Applicants Selected</span>
                    <span className="text-xs font-medium text-cs-text-secondary">Ready for deep comparative analysis</span>
                  </div>
                </div>
                <Link href={`/officer/compare?ids=${selectedIds.join(',')}`} className="gradient-bg text-white px-7 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-glow-cyan transition-all text-sm uppercase tracking-wider shadow-md">
                  Compare Side by Side <ArrowRight size={18} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
