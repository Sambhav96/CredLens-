'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Download, CheckCircle2, Copy, ShieldCheck, 
  Info, AlertTriangle, ChevronDown, SendHorizonal, Plus,
  MoreHorizontal, FileText, Check, X, Flag, Clock
} from 'lucide-react';
import Link from 'next/link';
import AppSidebar from '@/components/layout/AppSidebar';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { AIOrb } from '@/components/ui/AIOrb';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const shapData = [
  { name: 'Payment History', value: 0.42 },
  { name: 'Credit Utilization', value: 0.31 },
  { name: 'Length of Credit History', value: 0.19 },
  { name: 'Recent Credit Behavior', value: 0.08 },
  { name: 'Account Mix', value: 0.05 },
  { name: 'Hard Inquiries (12m)', value: -0.14 },
  { name: 'Debt-to-Income Ratio', value: -0.22 },
  { name: 'Derogatory Marks', value: -0.28 },
  { name: 'New Accounts (6m)', value: -0.31 },
  { name: 'Public Records', value: -0.36 }
];

const finStats = [
  { label: 'Annual Income', value: '$62,500' },
  { label: 'Home Value', value: '$185,000' },
  { label: 'Monthly Debt', value: '$23,400' },
  { label: 'Debt-to-Income', value: '48%' },
  { label: 'Credit History', value: '6.2 yrs' },
  { label: 'Total Accounts', value: '12' }
];

const aiChat = [
  { id: 1, sender: 'user', text: 'Why is the applicant\'s score considered low risk?' },
  { id: 2, sender: 'ai', text: 'The applicant\'s score is considered low risk primarily due to their perfect payment history, low credit utilization (24%), and established credit history of over 6 years. These positive factors outweigh the recent credit seeking behavior.', sources: [1, 2, 3] },
  { id: 3, sender: 'user', text: 'What specific factors are hurting their score the most?' },
  { id: 4, sender: 'ai', text: 'The top negative factors impacting their score are the presence of derogatory marks, high debt-to-income ratio (48%), and multiple recent inquiries (7 in the past 12 months).', sources: [1, 2, 4] }
];

const DecisionBottomBar = () => {
  const [showModal, setShowModal] = useState<string | null>(null);

  return (
    <>
      <div className="absolute bottom-0 left-0 right-0 z-40">
        <div className="glass-card-elevated border-t border-cs-border bg-[#080C14]/95 backdrop-blur-xl p-5 flex items-center justify-between shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          <div className="flex items-center gap-6 max-w-[1600px] mx-auto w-full px-4">
            <span className="text-sm font-bold text-cs-text-muted uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cs-cyan animate-pulse shadow-glow-cyan" />
              Record Decision
            </span>
            <div className="h-6 w-px bg-cs-border/50" />
            <div className="flex items-center gap-4">
              <button onClick={() => setShowModal('Approve')} className="flex items-center gap-2 bg-cs-green/10 border border-cs-green/30 text-cs-green hover:bg-cs-green hover:text-[#080C14] transition-all px-6 py-3 rounded-xl font-bold shadow-sm text-xs uppercase tracking-widest">
                <Check size={16} /> Approve
              </button>
              <button onClick={() => setShowModal('Reject')} className="flex items-center gap-2 bg-cs-red/10 border border-cs-red/30 text-cs-red hover:bg-cs-red hover:text-white transition-all px-6 py-3 rounded-xl font-bold shadow-sm text-xs uppercase tracking-widest">
                <X size={16} /> Reject
              </button>
              <button onClick={() => setShowModal('Flag')} className="flex items-center gap-2 bg-cs-amber/10 border border-cs-amber/30 text-cs-amber hover:bg-cs-amber hover:text-[#080C14] transition-all px-6 py-3 rounded-xl font-bold shadow-sm text-xs uppercase tracking-widest">
                <Flag size={16} /> Flag for Review
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#080C14]/80 backdrop-blur-md">
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="glass-card-elevated w-full max-w-xl p-8 rounded-[32px] border border-cs-border bg-[#0B0F19] shadow-[0_20px_80px_rgba(0,0,0,0.8)] relative">
              <button onClick={() => setShowModal(null)} className="absolute top-6 right-6 text-cs-text-muted hover:text-white transition-colors bg-[#151B2B] p-2 rounded-xl"><X size={20} /></button>
              <h3 className="text-2xl font-bold text-white mb-2 font-space-grotesk tracking-tight">Confirm Action: {showModal}</h3>
              <p className="text-sm font-medium text-cs-text-secondary mb-8">Please provide mandatory officer notes for this decision. This will be securely logged in the system.</p>
              
              <div className="flex flex-col gap-2 mb-8">
                <label className="text-[11px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Officer Notes (Required)</label>
                <textarea placeholder="Add your detailed notes here..." className="w-full bg-[#111827] border border-cs-border rounded-2xl p-5 text-white text-[15px] font-medium placeholder:text-cs-text-muted focus:outline-none focus:border-cs-cyan/50 focus:shadow-[0_0_20px_rgba(6,182,212,0.1)] transition-all min-h-[140px] resize-none" />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-cs-border/50">
                <button onClick={() => setShowModal(null)} className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest text-cs-text-secondary hover:text-white bg-[#151B2B] hover:bg-[#1A2235] transition-colors">Cancel</button>
                <button onClick={() => setShowModal(null)} className={`px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md flex items-center gap-2 ${showModal === 'Approve' ? 'bg-cs-green text-[#080C14] hover:shadow-glow-green' : showModal === 'Reject' ? 'bg-cs-red text-white hover:shadow-glow-red' : 'bg-cs-amber text-[#080C14] hover:shadow-glow-amber'}`}>
                  Confirm {showModal}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default function ApplicantDetail() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [isMounted, setIsMounted] = useState(false);
  const tabs = ['Overview', 'Credit Report', 'Financial Profile', 'Documents', 'Notes', 'Activity Log'];

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;
  }

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="officer" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-cs-cyan/5 blur-[120px] rounded-full pointer-events-none z-0" />
        
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative z-10 hide-scrollbar pb-32 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.03)_0%,transparent_50%)]">
          <div className="max-w-[1600px] mx-auto flex flex-col">
            
            {/* TOP NAV BAR */}
            <div className="flex items-center justify-between mb-8">
              <Link href="/officer/queue" className="flex items-center gap-2 text-xs font-bold text-cs-text-secondary hover:text-white transition-colors uppercase tracking-widest bg-[#111827] px-4 py-2.5 rounded-xl border border-cs-border hover:bg-[#151B2B] shadow-sm">
                <ArrowLeft size={16} /> Back to Queue
              </Link>
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <button className="flex items-center gap-2 bg-[#111827] border border-cs-border text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#1A2235] transition-colors shadow-sm">
                    Actions <ChevronDown size={14} className="text-cs-text-muted" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 glass-card border-cs-border bg-[#111827]/95 backdrop-blur-xl rounded-xl p-1.5 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <button className="w-full text-left px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-cs-green hover:bg-[#1A2235] rounded-lg transition-colors">Approve</button>
                    <button className="w-full text-left px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-cs-red hover:bg-[#1A2235] rounded-lg transition-colors">Reject</button>
                    <button className="w-full text-left px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-cs-amber hover:bg-[#1A2235] rounded-lg transition-colors">Flag for Review</button>
                    <div className="h-px bg-cs-border/50 my-1" />
                    <button className="w-full text-left px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-cs-text-secondary hover:text-white hover:bg-[#1A2235] rounded-lg transition-colors">Add Note</button>
                  </div>
                </div>
                <button className="gradient-bg text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center gap-2">
                  <Download size={16} /> Download Report
                </button>
              </div>
            </div>

            {/* APPLICANT HEADER */}
            <div className="glass-card pt-8 px-8 rounded-[32px] border border-cs-border shadow-sm bg-[#0B0F19]/90 mb-8 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cs-violet/10 blur-[80px] rounded-full pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-8 gap-6 relative z-10">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-[#1A2235] border-2 border-cs-border flex items-center justify-center text-white font-black text-xl shadow-inner relative shrink-0 overflow-hidden">
                    <img src="https://ui-avatars.com/api/?name=Jessica+Davis&background=1A2235&color=fff&size=128" alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Jessica Davis</h1>
                      <div className="bg-cs-cyan/10 p-1 rounded-full border border-cs-cyan/20">
                        <CheckCircle2 size={16} className="text-cs-cyan shadow-glow-cyan" />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold text-cs-text-secondary uppercase tracking-widest">
                      <span className="lowercase normal-case">jessica.davis@email.com</span>
                      <span className="w-1 h-1 rounded-full bg-cs-border" />
                      <span>***-**-4321</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 bg-[#111827] w-fit px-3 py-1.5 rounded-lg border border-cs-border shadow-sm hover:border-cs-text-muted transition-colors cursor-pointer group">
                      <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest group-hover:text-white transition-colors">App ID: APP-2025-04321</span>
                      <Copy size={12} className="text-cs-text-muted group-hover:text-white transition-colors" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col lg:items-end gap-3">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-cs-text-muted bg-[#111827] px-4 py-2 rounded-xl border border-cs-border">
                    <span>Submitted:</span>
                    <span className="text-white">May 30, 2025 2:15 PM</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl border border-cs-amber/30 text-cs-amber bg-cs-amber/10 shadow-sm w-fit">
                    <Clock size={16} /> Pending Review
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 border-b border-cs-border/60 overflow-x-auto hide-scrollbar relative z-10">
                {tabs.map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors relative whitespace-nowrap ${activeTab === tab ? 'text-white' : 'text-cs-text-muted hover:text-white'}`}>
                    {tab}
                    {activeTab === tab && <motion.div layoutId="detailTab" className="absolute bottom-[-1px] left-0 w-full h-[3px] bg-cs-cyan shadow-glow-cyan rounded-t-full" />}
                  </button>
                ))}
              </div>
            </div>

            {/* OVERVIEW TAB CONTENT */}
            {activeTab === 'Overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT COLUMN (3/12 = 25%) */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                  <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.05)_0%,transparent_70%)] pointer-events-none" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-6 self-start w-full border-b border-cs-border/50 pb-4">Credit Score Overview</h3>
                    
                    <div className="w-[180px] h-[180px] relative flex flex-col items-center justify-center">
                      <ScoreGauge score={742} size="lg" animated={true} showLabel={false} showDelta={false} />
                    </div>
                    <div className="flex flex-col items-center mt-[-10px] mb-6">
                      <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">742 <span className="text-sm text-cs-text-muted font-inter font-bold">/ 900</span></span>
                      <span className="text-[11px] font-bold text-cs-green uppercase tracking-widest mt-1 shadow-glow-green">Very Good</span>
                    </div>

                    <div className="flex flex-col gap-3 w-full">
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest border-b border-cs-border/50 pb-3">
                        <span className="text-cs-text-muted">Risk Tier</span>
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-cs-green/30 text-cs-green bg-cs-green/10 shadow-[0_0_10px_rgba(16,185,129,0.1)]"><ShieldCheck size={12} /> Low Risk</div>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest border-b border-cs-border/50 pb-3">
                        <span className="text-cs-text-muted">Score Model</span>
                        <span className="text-white">CreditSight+ v2.1</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest border-b border-cs-border/50 pb-3">
                        <span className="text-cs-text-muted">Score Updated</span>
                        <span className="text-white">May 30, 2025</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest border-b border-cs-border/50 pb-3">
                        <span className="text-cs-text-muted">Next Update</span>
                        <span className="text-white">Jun 30, 2025</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest pb-1 pt-1">
                        <span className="text-cs-text-muted">Model Confidence</span>
                        <span className="text-cs-green">High</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {finStats.map((stat, i) => (
                      <div key={i} className="glass-card-elevated border-cs-border bg-[#0B0F19]/80 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm hover:border-cs-cyan/30 transition-colors">
                        <span className="text-lg font-black text-white font-space-grotesk tracking-tight">{stat.value}</span>
                        <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">{stat.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CENTER COLUMN (5/12 = 42%) */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  
                  {/* SHAP CHART */}
                  <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90">
                    <div className="flex items-center justify-between mb-8 border-b border-cs-border/50 pb-4">
                      <div className="flex items-center gap-3">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Feature Importance (SHAP)</h3>
                        <Info size={16} className="text-cs-text-muted" />
                      </div>
                      <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-cs-text-secondary bg-[#151B2B] px-3 py-2 rounded-lg border border-cs-border hover:text-white transition-colors">
                        Impact on Score <ChevronDown size={14} />
                      </button>
                    </div>

                    <div className="h-[360px] w-full -ml-8">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={shapData} layout="vertical" margin={{ top: 0, right: 30, left: 160, bottom: 0 }}>
                          <XAxis type="number" domain={[-0.6, 0.6]} ticks={[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]} axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 'bold' }} height={30} />
                          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 11, fontWeight: 'bold' }} width={150} />
                          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} />
                          <ReferenceLine x={0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
                          <Bar dataKey="value" radius={4} isAnimationActive={true} animationDuration={1500}>
                            {shapData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#06B6D4' : '#EC4899'} className={`shadow-glow-${entry.value > 0 ? 'cyan' : 'red'}`} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="flex flex-col gap-5 mt-6">
                      <div className="glass-card-elevated bg-[#111827]/60 border-cs-border p-4 rounded-xl flex items-start gap-3 shadow-sm">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-white uppercase tracking-widest">What this means</span>
                          <p className="text-xs font-medium text-cs-text-secondary leading-relaxed">
                            Positive factors (<span className="text-cs-cyan font-bold">blue</span>) are increasing the predicted score, while negative factors (<span className="text-cs-pink font-bold">pink</span>) are decreasing it.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between text-[9px] font-bold text-cs-text-muted uppercase tracking-widest pt-3 border-t border-cs-border/50 gap-2">
                        <span>Model: CreditSight+ v2.1</span>
                        <span>Explainer: SHAP (TreeExplainer)</span>
                        <span>Confidence: <span className="text-cs-green">High</span></span>
                        <span>R² Score: 0.68</span>
                      </div>
                    </div>
                  </div>

                  {/* AI SUMMARY */}
                  <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-cs-violet/10 blur-[80px] rounded-full pointer-events-none" />
                    
                    <div className="flex items-center justify-between mb-6 relative z-10 border-b border-cs-border/50 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#111827] flex items-center justify-center border border-cs-border shadow-inner overflow-hidden relative">
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.3)_0%,transparent_70%)]" />
                          <AIOrb />
                        </div>
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Summary</h3>
                      </div>
                      <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-cs-text-secondary bg-[#151B2B] px-3 py-2 rounded-lg border border-cs-border hover:text-white transition-colors">
                        Regenerate
                      </button>
                    </div>

                    <p className="text-[13px] text-cs-text-secondary font-medium leading-relaxed mb-6 relative z-10">
                      Jessica's credit profile reflects strong positives in payment history, low credit utilization (24%), and a long credit history. However, recent credit behavior and a high debt-to-income ratio are the primary factors holding her score back. Addressing these areas could lead to a meaningful score improvement.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 relative z-10">
                      <div className="flex flex-col gap-4">
                        <span className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2"><CheckCircle2 size={14} className="text-cs-green" /> Key Strengths</span>
                        <div className="flex flex-col gap-2">
                          {['100% On-time payments', 'Low credit utilization (24%)', 'Long credit history (6.2 yrs)', 'Diverse credit mix'].map(s => (
                            <div key={s} className="flex items-start gap-2 text-xs font-semibold text-cs-text-secondary"><div className="w-1.5 h-1.5 rounded-full bg-cs-green mt-1.5 shrink-0 shadow-glow-green" /> {s}</div>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col gap-4">
                        <span className="text-[11px] font-bold text-white uppercase tracking-widest flex items-center gap-2"><AlertTriangle size={14} className="text-cs-amber" /> Key Risks</span>
                        <div className="flex flex-col gap-2">
                          {['High number of inquiries (7)', 'Recent account openings (4)', 'High debt-to-income ratio (48%)', 'Derogatory marks present'].map(s => (
                            <div key={s} className="flex items-start gap-2 text-xs font-semibold text-cs-text-secondary"><div className="w-1.5 h-1.5 rounded-full bg-cs-amber mt-1.5 shrink-0 shadow-glow-amber" /> {s}</div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between pt-5 border-t border-cs-border/50 relative z-10 gap-4">
                      <div className="flex flex-wrap items-center gap-3 text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">
                        <span>Last updated: May 30, 2025</span>
                        <span className="w-1 h-1 rounded-full bg-cs-border" />
                        <span>Model Confidence: <span className="text-cs-green">High</span></span>
                      </div>
                      <button className="text-[10px] font-bold uppercase tracking-widest text-cs-cyan hover:text-white transition-colors bg-[#111827] px-4 py-2 rounded-lg border border-cs-border hover:bg-[#151B2B] shadow-sm">
                        View Full Credit Report →
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN (4/12 = 33%) */}
                <div className="lg:col-span-4 sticky top-6 self-start">
                  <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col h-[750px]">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-cs-border/50">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[#111827] flex items-center justify-center border border-cs-border shadow-inner overflow-hidden relative">
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.2)_0%,transparent_70%)]" />
                          <AIOrb />
                        </div>
                        <div className="flex flex-col gap-1">
                          <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Assistant</h3>
                          <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">Ask about this applicant</span>
                        </div>
                      </div>
                      <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-cs-cyan bg-[#111827] px-3 py-2 rounded-lg border border-cs-border hover:bg-[#151B2B] transition-colors shadow-sm">
                        <Plus size={14} /> New Chat
                      </button>
                    </div>
                    
                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-5 hide-scrollbar">
                      {aiChat.map(msg => {
                        const isUser = msg.sender === 'user';
                        return (
                          <div key={msg.id} className={`flex flex-col gap-1.5 w-[90%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}>
                            <div className={`p-4 rounded-2xl text-[13px] leading-relaxed shadow-sm font-medium ${isUser ? 'gradient-bg text-white rounded-tr-sm shadow-[0_5px_15px_rgba(6,182,212,0.1)]' : 'bg-[#111827] border border-cs-border text-cs-text-secondary rounded-tl-sm'}`}>
                              {msg.text}
                            </div>
                            {!isUser && msg.sources && (
                              <div className="flex items-center gap-2 mt-1 ml-1">
                                <span className="text-[9px] text-cs-text-muted uppercase tracking-widest font-bold">Sources:</span>
                                {msg.sources.map(s => (
                                  <span key={s} className="w-5 h-5 rounded-full bg-[#151B2B] border border-cs-border flex items-center justify-center text-[9px] font-bold text-cs-text-secondary cursor-pointer hover:bg-[#1A2235] hover:text-white hover:border-cs-cyan transition-colors shadow-sm">{s}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>

                    {/* Quick Chips */}
                    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-cs-border/50">
                      <button className="text-left px-4 py-3 rounded-xl bg-[#111827] border border-cs-border text-[11px] font-semibold text-cs-cyan hover:bg-[#151B2B] transition-colors truncate shadow-sm">Compare with similar applicants</button>
                      <button className="text-left px-4 py-3 rounded-xl bg-[#111827] border border-cs-border text-[11px] font-semibold text-cs-cyan hover:bg-[#151B2B] transition-colors truncate shadow-sm">What would improve their score most?</button>
                    </div>

                    {/* Input */}
                    <div className="mt-4 relative">
                      <input type="text" placeholder="Ask a follow-up question..." className="w-full bg-[#080C14] border border-cs-border rounded-xl pl-5 pr-14 py-4 text-xs font-medium text-white placeholder:text-cs-text-muted focus:outline-none focus:border-cs-cyan/50 focus:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all shadow-inner" />
                      <button className="absolute right-2 top-2 w-10 h-10 rounded-lg gradient-bg flex items-center justify-center text-white shadow-md hover:shadow-glow-cyan transition-shadow">
                        <SendHorizonal size={18} className="translate-x-[-1px]" />
                      </button>
                    </div>

                    <p className="text-[9px] text-cs-text-muted text-center mt-4 italic font-medium uppercase tracking-widest opacity-70">AI responses may include mistakes. Verify important information.</p>

                    {/* Sources Panel */}
                    <div className="mt-5 pt-5 border-t border-cs-border/50">
                      <span className="text-[10px] font-bold text-white uppercase tracking-widest mb-3 block">RAG Sources Context</span>
                      <div className="flex flex-wrap gap-2">
                        {['1 Credit Report', '2 Financial Profile', '3 Public Records', '4 Model Analysis'].map(s => (
                          <div key={s} className="flex items-center gap-1.5 bg-[#111827] px-2.5 py-1.5 rounded-lg text-[10px] font-semibold text-cs-text-secondary cursor-pointer hover:text-white hover:bg-[#1A2235] hover:border-cs-cyan/50 border border-cs-border transition-all shadow-sm">
                            <span className="w-4 h-4 rounded-full bg-[#1A2235] flex items-center justify-center text-[9px] font-bold text-white">{s[0]}</span>
                            {s.substring(2)}
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}
          </div>
        </main>
        
        {/* Sticky Decision Bar */}
        <DecisionBottomBar />
      </div>
    </div>
  );
}
