'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, CheckCircle2, Activity, TrendingUp, ChevronDown, 
  ArrowRight, ShieldCheck, AlertTriangle, ShieldAlert
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';
import TopBar from '@/components/layout/TopBar';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import Link from 'next/link';

const kpis = [
  { label: 'Total Applications', value: '12,540', change: '+18.6%', isUp: true, icon: Users },
  { label: 'Approved', value: '7,842', change: '+21.4%', isUp: true, icon: CheckCircle2 },
  { label: 'Avg Credit Score', value: '701', change: '+45pts', isUp: true, icon: Activity },
  { label: 'Approval Rate', value: '62.4%', change: '+9.3%', isUp: true, icon: TrendingUp }
];

const scoreDist = [
  { score: '300', count: 10 },
  { score: '400', count: 40 },
  { score: '500', count: 150 },
  { score: '600', count: 400 },
  { score: '670', count: 850 },
  { score: '700', count: 1200 },
  { score: '740', count: 900 },
  { score: '800', count: 300 },
  { score: '900', count: 50 },
];

const segments = [
  { label: 'Low Risk', value: 52, color: 'bg-cs-green', shadow: 'shadow-glow-green' },
  { label: 'Medium Risk', value: 31, color: 'bg-cs-amber', shadow: 'shadow-glow-amber' },
  { label: 'High Risk', value: 17, color: 'bg-cs-red', shadow: 'shadow-glow-red' }
];

const decisions = [
  { name: 'James Wilson', score: 742, decision: 'Approved', date: '2 mins ago', color: 'text-cs-green bg-cs-green/10 border-cs-green/20' },
  { name: 'Sarah Connor', score: 610, decision: 'Review', date: '15 mins ago', color: 'text-cs-amber bg-cs-amber/10 border-cs-amber/20' },
  { name: 'Michael Bay', score: 520, decision: 'Declined', date: '1 hour ago', color: 'text-cs-red bg-cs-red/10 border-cs-red/20' },
  { name: 'Emily Blunt', score: 789, decision: 'Approved', date: '2 hours ago', color: 'text-cs-green bg-cs-green/10 border-cs-green/20' },
  { name: 'John Krasinski', score: 680, decision: 'Approved', date: '3 hours ago', color: 'text-cs-green bg-cs-green/10 border-cs-green/20' },
];

const AUCGauge = () => (
  <div className="relative w-48 h-48 flex items-center justify-center mx-auto">
    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#151B2B" strokeWidth="8" />
      <motion.circle 
        initial={{ strokeDashoffset: 264 }}
        animate={{ strokeDashoffset: 29 }} 
        transition={{ duration: 1.5, ease: "easeOut" }}
        cx="50" cy="50" r="42" fill="none" stroke="#10B981" strokeWidth="8" 
        strokeDasharray="264" strokeLinecap="round" 
        className="drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]" 
      />
    </svg>
    <div className="absolute flex flex-col items-center">
      <span className="text-4xl font-black text-white font-space-grotesk tracking-tight">0.89</span>
      <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">AUC Score</span>
    </div>
  </div>
);

export default function OfficerHome() {
  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="officer" />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cs-violet/5 blur-[120px] rounded-full pointer-events-none z-0" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-cs-cyan/5 blur-[100px] rounded-full pointer-events-none z-0" />
        
        <TopBar role="officer" userName="Michael Thompson" userInitials="MT" notificationCount={3} />
        
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 pt-24 lg:pt-28 relative z-10 hide-scrollbar">
          <div className="max-w-[1400px] mx-auto flex flex-col gap-6">
            
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Good morning, Michael 👋</h1>
              <span className="text-sm font-medium text-cs-text-muted">Today is Monday, June 22, 2026</span>
            </div>

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.map((kpi, i) => {
                const Icon = kpi.icon;
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="glass-card-elevated p-6 rounded-2xl border border-cs-border flex flex-col gap-4 shadow-sm hover:border-cs-cyan/30 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-cs-text-muted uppercase tracking-widest">{kpi.label}</span>
                      <div className="w-8 h-8 rounded-lg bg-[#151B2B] flex items-center justify-center border border-cs-border shadow-inner">
                        <Icon size={16} className="text-cs-cyan" />
                      </div>
                    </div>
                    <div className="flex items-end justify-between mt-2">
                      <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">{kpi.value}</span>
                      <div className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-[#111827] border border-cs-border ${kpi.isUp ? 'text-cs-green' : 'text-cs-red'}`}>
                        {kpi.isUp ? '▲' : '▼'} {kpi.change}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* SCORE DISTRIBUTION */}
            <div className="glass-card p-6 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 mt-2">
              <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Score Distribution</h3>
                  <span className="text-xs font-medium text-cs-text-secondary">Distribution of all incoming applications</span>
                </div>
                <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#151B2B] border border-cs-border px-4 py-2.5 rounded-xl hover:bg-[#1A2235] transition-all">
                  This Month <ChevronDown size={14} className="text-cs-text-muted" />
                </button>
              </div>

              <div className="h-[200px] w-full -ml-4 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreDist} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="score" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 11, fontWeight: 'bold' }} dy={10} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px', fontWeight: 'bold' }} />
                    <ReferenceLine x="670" stroke="#F59E0B" strokeDasharray="4 4" strokeOpacity={0.6} label={{ position: 'insideTopLeft', value: 'Good (670)', fill: '#F59E0B', fontSize: 10, fontWeight: 'bold' }} />
                    <ReferenceLine x="740" stroke="#10B981" strokeDasharray="4 4" strokeOpacity={0.6} label={{ position: 'insideTopLeft', value: 'Very Good (740)', fill: '#10B981', fontSize: 10, fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="count" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" activeDot={{ r: 6, fill: '#8B5CF6', stroke: '#0B0F19', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
                
                {/* Annotation Box */}
                <div className="absolute top-4 right-10 bg-[#111827]/80 backdrop-blur-md border border-cs-border px-4 py-2 rounded-xl shadow-sm hidden md:block">
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">Peak Score Range</span>
                  <p className="text-sm font-bold text-white mt-0.5">670 - 760</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-6 pt-6 border-t border-cs-border/50">
                <span className="text-[11px] font-bold text-cs-green bg-cs-green/10 border border-cs-green/20 px-4 py-1.5 rounded-lg shadow-[0_0_10px_rgba(16,185,129,0.1)]">Low Risk 52%</span>
                <span className="text-[11px] font-bold text-cs-amber bg-cs-amber/10 border border-cs-amber/20 px-4 py-1.5 rounded-lg shadow-[0_0_10px_rgba(245,158,11,0.1)]">Medium Risk 31%</span>
                <span className="text-[11px] font-bold text-cs-red bg-cs-red/10 border border-cs-red/20 px-4 py-1.5 rounded-lg shadow-[0_0_10px_rgba(239,68,68,0.1)]">High Risk 17%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* TOP RISK SEGMENTS */}
              <div className="xl:col-span-1 glass-card p-6 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90">
                <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight mb-8">Top Risk Segments</h3>
                <div className="flex flex-col gap-6">
                  {segments.map(seg => (
                    <div key={seg.label} className="flex flex-col gap-2.5">
                      <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-widest">
                        <span className="text-cs-text-secondary">{seg.label}</span>
                        <span className="text-white bg-[#151B2B] px-2 py-0.5 rounded border border-cs-border">{seg.value}%</span>
                      </div>
                      <div className="h-2.5 w-full bg-[#1A2235] rounded-full overflow-hidden shadow-inner">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${seg.value}%` }} transition={{ duration: 1, ease: "easeOut" }} className={`h-full rounded-full ${seg.color} ${seg.shadow}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* MODEL PERFORMANCE */}
              <div className="xl:col-span-1 glass-card p-6 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col items-center">
                <div className="w-full flex justify-start mb-4">
                  <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Model Performance</h3>
                </div>
                <AUCGauge />
                <div className="flex flex-col items-center mt-6 gap-2 bg-[#111827] w-full py-4 rounded-xl border border-cs-border">
                  <div className="flex items-center gap-2 text-cs-green font-bold text-sm uppercase tracking-widest">
                    <ShieldCheck size={18} /> Excellent
                  </div>
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">Last evaluated: Jun 2025</span>
                </div>
              </div>

              {/* RECENT DECISIONS */}
              <div className="xl:col-span-1 glass-card p-6 rounded-[24px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Recent Decisions</h3>
                  <Link href="/officer/queue" className="text-[10px] font-bold text-cs-cyan hover:text-white uppercase tracking-widest transition-colors flex items-center gap-1">
                    View All <ArrowRight size={12} />
                  </Link>
                </div>
                
                <div className="flex flex-col gap-3">
                  {decisions.map((dec, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-cs-border/50 bg-[#111827]/40 hover:bg-[#1A2235]/60 transition-colors">
                      <div className="flex flex-col gap-1">
                        <span className="text-[13px] font-bold text-white">{dec.name}</span>
                        <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">{dec.date}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-black text-white font-space-grotesk">{dec.score}</span>
                        <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded border ${dec.color}`}>
                          {dec.decision}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
