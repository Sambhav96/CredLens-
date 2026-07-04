'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, X, ShieldCheck, AlertTriangle, ShieldAlert, 
  Clock, Check, Info, ArrowRight, BrainCircuit
} from 'lucide-react';
import Link from 'next/link';
import AppSidebar from '@/components/layout/AppSidebar';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const mockApplicants = [
  {
    id: 1, name: 'Jessica Davis', email: 'jessica.davis@email.com', score: 742, risk: 'Low', status: 'Pending Review',
    trend: [650, 680, 710, 700, 730, 742], percentile: 'Top 28%',
    shap: { 'Payment History': 0.42, 'Credit Utilization': 0.31, 'DTI Ratio': -0.22, 'New Accounts': -0.31 },
    finances: { income: '$62,500', dti: 48, stability: 85, employment: 'Full-time' },
    loan: { type: 'Personal Loan', amount: '$25,000', term: '36 months', status: 'Pending Review' }
  },
  {
    id: 2, name: 'Michael Thompson', email: 'michael.t@email.com', score: 689, risk: 'Medium', status: 'Pending Review',
    trend: [640, 650, 640, 670, 680, 689], percentile: 'Top 45%',
    shap: { 'Payment History': 0.18, 'Credit Utilization': 0.25, 'DTI Ratio': -0.15, 'New Accounts': -0.10 },
    finances: { income: '$54,000', dti: 35, stability: 72, employment: 'Contractor' },
    loan: { type: 'Auto Loan', amount: '$18,500', term: '60 months', status: 'Pending Review' }
  }
];

const shapFeatures = ['Payment History', 'Credit Utilization', 'DTI Ratio', 'New Accounts'];

const RiskBadge = ({ risk }: { risk: string }) => {
  let color = 'text-cs-green border-cs-green/30 bg-cs-green/10';
  let Icon = ShieldCheck;
  if (risk === 'Medium') { color = 'text-cs-amber border-cs-amber/30 bg-cs-amber/10'; Icon = AlertTriangle; }
  if (risk === 'High') { color = 'text-cs-red border-cs-red/30 bg-cs-red/10'; Icon = ShieldAlert; }
  return (
    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[9px] font-bold uppercase tracking-wider shadow-sm ${color}`}>
      <Icon size={12} /> {risk} Risk
    </div>
  )
}

const StatusBadge = ({ status }: { status: string }) => {
  let color = 'text-cs-amber border-cs-amber/30 bg-cs-amber/10';
  let Icon = Clock;
  return (
    <div className={`inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded border ${color}`}>
      <Icon size={12} /> {status}
    </div>
  )
}

const Sparkline = ({ data }: { data: number[] }) => (
  <div className="h-8 w-24">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data.map((val, i) => ({ val, i }))}>
        <Line type="monotone" dataKey="val" stroke="#10B981" strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

const ShapBar = ({ value }: { value: number }) => {
  const isPos = value > 0;
  const width = Math.min(Math.abs(value) * 200, 100);
  return (
    <div className="flex items-center gap-2.5 w-full max-w-[140px]">
      <div className="flex-1 h-1.5 bg-[#1A2235] rounded-full overflow-hidden flex">
        <div className={`h-full rounded-full ${isPos ? 'bg-cs-cyan shadow-glow-cyan' : 'bg-cs-pink shadow-[0_0_8px_#EC4899]'}`} style={{ width: `${width}%` }} />
      </div>
      <span className={`text-[10px] font-bold w-8 text-right ${isPos ? 'text-cs-cyan' : 'text-cs-pink'}`}>
        {isPos ? '+' : ''}{value}
      </span>
    </div>
  )
}

export default function CompareApplicants() {
  const [isMounted, setIsMounted] = useState(false);
  const [applicants, setApplicants] = useState(mockApplicants);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;
  }

  const removeApplicant = (id: number) => {
    setApplicants(prev => prev.filter(a => a.id !== id));
  };

  const getWinner = (featureKey: string) => {
    let bestVal = -Infinity;
    let winnerId = null;
    applicants.forEach(app => {
      if ((app.shap as any)[featureKey] > bestVal) {
        bestVal = (app.shap as any)[featureKey];
        winnerId = app.id;
      }
    });
    return winnerId;
  };

  const getLowerWinner = (valKey: string) => {
    let minVal = Infinity;
    let winnerId = null;
    applicants.forEach(app => {
      if ((app.finances as any)[valKey] < minVal) {
        minVal = (app.finances as any)[valKey];
        winnerId = app.id;
      }
    });
    return winnerId;
  };

  const aiRecommend = (score: number) => {
    if (score >= 700) return { action: 'Approve', color: 'text-cs-green bg-cs-green/10 border-cs-green/30' };
    if (score >= 580) return { action: 'Review', color: 'text-cs-amber bg-cs-amber/10 border-cs-amber/30' };
    return { action: 'Reject', color: 'text-cs-red bg-cs-red/10 border-cs-red/30' };
  };

  const colsClass = applicants.length === 2 ? 'grid-cols-[240px_1fr_1fr]' : applicants.length === 3 ? 'grid-cols-[240px_1fr_1fr_1fr]' : 'grid-cols-[240px_1fr]';

  const CompareRow = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className={`grid ${colsClass} border-b border-cs-border/50 hover:bg-[#111827]/80 transition-colors group`}>
      <div className="p-4 flex items-center border-r border-cs-border/50 bg-[#0B0F19]/40 group-hover:bg-[#0B0F19]/60">
        <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">{label}</span>
      </div>
      {children}
    </div>
  );

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="officer" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cs-cyan/5 blur-[120px] rounded-full pointer-events-none z-0" />
        
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative z-10 hide-scrollbar pb-40 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.02)_0%,transparent_50%)]">
          <div className="max-w-[1400px] mx-auto flex flex-col">
            
            {/* PAGE HEADER */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-6">
                <Link href="/officer/queue" className="flex items-center gap-2 text-xs font-bold text-cs-text-secondary hover:text-white transition-colors uppercase tracking-widest bg-[#111827] px-4 py-2.5 rounded-xl border border-cs-border hover:bg-[#151B2B] shadow-sm">
                  <ArrowLeft size={16} /> Back to Queue
                </Link>
                <div className="flex flex-col gap-1">
                  <h1 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Compare Applicants</h1>
                  <span className="text-xs font-bold text-cs-cyan bg-cs-cyan/10 border border-cs-cyan/20 px-3 py-1 rounded-lg w-fit uppercase tracking-widest shadow-sm">
                    {applicants.length} of 3 max selected
                  </span>
                </div>
              </div>
            </div>

            {applicants.length === 0 ? (
              <div className="glass-card flex flex-col items-center justify-center p-16 rounded-[24px] border border-cs-border">
                <ShieldAlert size={48} className="text-cs-text-muted mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Applicants Selected</h3>
                <p className="text-sm text-cs-text-secondary mb-6">Go back to the queue to select applicants for comparison.</p>
                <Link href="/officer/queue" className="gradient-bg text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md">
                  Return to Queue
                </Link>
              </div>
            ) : (
              <div className="w-full border border-cs-border rounded-[24px] overflow-hidden glass-card shadow-card bg-[#0B0F19]/90 flex flex-col mb-12">
                
                {/* HEADER ROW */}
                <div className={`grid ${colsClass} border-b border-cs-border/60 bg-[#0B0F19]`}>
                  <div className="p-6 flex items-end pb-4 border-r border-cs-border/50">
                    <span className="text-[11px] font-bold text-cs-text-muted uppercase tracking-widest">Attributes</span>
                  </div>
                  
                  {applicants.map((app, i) => (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} key={app.id} className="p-6 border-l border-cs-border/50 bg-[#111827]/40 relative flex flex-col items-center justify-center">
                      <button onClick={() => removeApplicant(app.id)} className="absolute top-4 right-4 text-cs-text-muted hover:text-white p-1 hover:bg-[#1A2235] rounded-md transition-colors"><X size={16} /></button>
                      <div className="w-16 h-16 rounded-full bg-[#1A2235] border border-cs-border flex items-center justify-center text-white font-black text-xl shadow-inner mb-3 overflow-hidden">
                        <img src={`https://ui-avatars.com/api/?name=${app.name.replace(' ', '+')}&background=1A2235&color=fff&size=128`} alt="Avatar" className="w-full h-full object-cover" />
                      </div>
                      <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight text-center mb-2">{app.name}</h3>
                      <div className="flex items-center gap-2">
                        <RiskBadge risk={app.risk} />
                        <StatusBadge status={app.status} />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* ROW GROUP: SCORE OVERVIEW */}
                <div className="col-span-full bg-[#111827]/80 border-b border-cs-border/50 px-6 py-2.5 flex items-center gap-2 shadow-inner">
                  <span className="w-2 h-2 rounded-full bg-cs-cyan shadow-glow-cyan" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-widest">Score Overview</span>
                </div>
                
                <CompareRow label="Credit Score">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex flex-col justify-center items-center">
                      <span className={`text-4xl font-black font-space-grotesk tracking-tight ${app.score >= 700 ? 'text-cs-green drop-shadow-[0_0_12px_rgba(16,185,129,0.3)]' : app.score >= 580 ? 'text-cs-amber' : 'text-cs-red'}`}>
                        {app.score}
                      </span>
                    </div>
                  ))}
                </CompareRow>

                <CompareRow label="Risk Tier">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                      <RiskBadge risk={app.risk} />
                    </div>
                  ))}
                </CompareRow>

                <CompareRow label="Score Trend (6mo)">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                      <Sparkline data={app.trend} />
                    </div>
                  ))}
                </CompareRow>

                <CompareRow label="Percentile">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                      <span className="text-xs font-bold text-cs-text-secondary uppercase tracking-widest">{app.percentile}</span>
                    </div>
                  ))}
                </CompareRow>

                {/* ROW GROUP: SHAP FEATURES */}
                <div className="col-span-full bg-[#111827]/80 border-b border-cs-border/50 px-6 py-2.5 flex items-center justify-between shadow-inner">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cs-violet shadow-glow-violet" />
                    <span className="text-[11px] font-bold text-white uppercase tracking-widest">Feature Importance (SHAP)</span>
                  </div>
                  <Info size={14} className="text-cs-text-muted" />
                </div>

                {shapFeatures.map(feat => {
                  const winnerId = getWinner(feat);
                  return (
                    <CompareRow key={feat} label={feat}>
                      {applicants.map(app => {
                        const val = (app.shap as any)[feat];
                        const isWinner = app.id === winnerId && val > 0;
                        return (
                          <div key={app.id} className="p-4 border-l border-cs-border/50 flex items-center justify-center gap-3 relative">
                            <ShapBar value={val} />
                            {isWinner && <Check size={16} className="absolute right-4 text-cs-green drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />}
                          </div>
                        )
                      })}
                    </CompareRow>
                  )
                })}

                {/* ROW GROUP: FINANCIAL PROFILE */}
                <div className="col-span-full bg-[#111827]/80 border-b border-cs-border/50 px-6 py-2.5 flex items-center gap-2 shadow-inner">
                  <span className="w-2 h-2 rounded-full bg-cs-green shadow-glow-green" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-widest">Financial Profile</span>
                </div>

                <CompareRow label="Annual Income">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                      <span className="text-sm font-bold text-white tracking-widest">{app.finances.income}</span>
                    </div>
                  ))}
                </CompareRow>

                <CompareRow label="Debt-to-Income">
                  {applicants.map(app => {
                    const isWinner = app.id === getLowerWinner('dti');
                    return (
                      <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center relative">
                        <span className={`text-sm font-bold tracking-widest ${isWinner ? 'text-cs-green' : 'text-cs-text-secondary'}`}>{app.finances.dti}%</span>
                        {isWinner && <Check size={14} className="absolute right-6 text-cs-green" />}
                      </div>
                    )
                  })}
                </CompareRow>

                <CompareRow label="Employment Type">
                  {applicants.map(app => (
                    <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                      <span className="text-[10px] font-bold text-cs-text-secondary bg-[#1A2235] border border-cs-border px-3 py-1.5 rounded-lg uppercase tracking-widest">{app.finances.employment}</span>
                    </div>
                  ))}
                </CompareRow>

                {/* ROW GROUP: AI RECOMMENDATION */}
                <div className="col-span-full bg-[#111827]/80 border-b border-cs-border/50 px-6 py-2.5 flex items-center gap-2 shadow-inner">
                  <span className="w-2 h-2 rounded-full bg-[#EAB308] shadow-[0_0_8px_#EAB308]" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-widest">AI Recommendation</span>
                </div>

                <CompareRow label="Model Suggestion">
                  {applicants.map(app => {
                    const rec = aiRecommend(app.score);
                    return (
                      <div key={app.id} className="p-4 border-l border-cs-border/50 flex justify-center items-center">
                        <div className={`glass-card p-3 rounded-xl border text-center w-full max-w-[200px] shadow-sm ${rec.color}`}>
                          <span className="text-[10px] font-bold uppercase tracking-widest block mb-1 opacity-80">AI Suggests</span>
                          <span className="text-sm font-black uppercase tracking-widest">{rec.action}</span>
                        </div>
                      </div>
                    )
                  })}
                </CompareRow>

              </div>
            )}
          </div>
        </main>

        {/* BOTTOM ACTION BAR */}
        {applicants.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 z-40 bg-[#080C14]/95 backdrop-blur-xl border-t border-cs-border shadow-[0_-10px_40px_rgba(0,0,0,0.5)] flex flex-col">
            <div className="max-w-[1400px] w-full mx-auto px-6 py-4 flex flex-col gap-2">
              <div className={`grid ${colsClass} w-full items-center`}>
                <div className="flex items-center gap-2 pl-2">
                  <BrainCircuit size={18} className="text-cs-cyan" />
                  <span className="text-sm font-bold text-white uppercase tracking-widest">Record Decision</span>
                </div>
                
                {applicants.map(app => (
                  <div key={app.id} className="flex flex-col items-center justify-center gap-3 px-4 border-l border-cs-border/50">
                    <div className="flex items-center gap-2">
                      <button className="bg-cs-green/10 text-cs-green border border-cs-green/30 hover:bg-cs-green hover:text-[#080C14] px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm">Approve</button>
                      <button className="bg-cs-red/10 text-cs-red border border-cs-red/30 hover:bg-cs-red hover:text-white px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all shadow-sm">Reject</button>
                    </div>
                    <Link href={`/officer/applicants/${app.id}`} className="text-[10px] font-bold text-cs-text-muted hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1 group">
                      Go to Full Detail <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
