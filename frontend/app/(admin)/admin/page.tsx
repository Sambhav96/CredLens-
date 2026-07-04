'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, CheckCircle2, Activity, TrendingUp, Briefcase, 
  Download, Calendar, Loader2, ShieldCheck, FileText, AlertTriangle, Info
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid 
} from 'recharts';

const kpis = [
  { label: 'Total Applications', value: '45,280', icon: Users, trend: '+12.5%', isUp: true },
  { label: 'Approved This Month', value: '1,245', icon: CheckCircle2, trend: '+8.2%', isUp: true },
  { label: 'Average Score', value: '695', icon: Activity, trend: '+12pts', isUp: true },
  { label: 'Approval Rate', value: '64.8%', icon: TrendingUp, trend: '+2.1%', isUp: true },
  { label: 'Active Officers', value: '24', icon: Briefcase, trend: '+2', isUp: true },
];

const scoreDist = [
  { range: '300-400', count: 120, fill: '#EF4444' },
  { range: '401-500', count: 280, fill: '#F59E0B' },
  { range: '501-600', count: 850, fill: '#F59E0B' },
  { range: '601-700', count: 1400, fill: '#10B981' },
  { range: '701-800', count: 1800, fill: '#10B981' },
  { range: '801-900', count: 500, fill: '#10B981' },
];

const approvalTrend = [
  { month: 'Jul', approval: 58, risk: 22 },
  { month: 'Aug', approval: 60, risk: 21 },
  { month: 'Sep', approval: 59, risk: 20 },
  { month: 'Oct', approval: 61, risk: 18 },
  { month: 'Nov', approval: 63, risk: 17 },
  { month: 'Dec', approval: 62, risk: 16 },
  { month: 'Jan', approval: 64, risk: 15 },
  { month: 'Feb', approval: 65, risk: 14 },
  { month: 'Mar', approval: 64, risk: 15 },
  { month: 'Apr', approval: 66, risk: 13 },
  { month: 'May', approval: 67, risk: 12 },
  { month: 'Jun', approval: 68, risk: 11 },
];

const empBreakdown = [
  { name: 'Gig Workers', value: 47, fill: '#06B6D4' },
  { name: 'Informal Earners', value: 31, fill: '#8B5CF6' },
  { name: 'Small Merchants', value: 22, fill: '#F59E0B' },
];

const decBreakdown = [
  { name: 'Approved', value: 65, fill: '#10B981' },
  { name: 'Rejected', value: 20, fill: '#EF4444' },
  { name: 'Pending', value: 10, fill: '#F59E0B' },
  { name: 'Flagged', value: 5, fill: '#8B5CF6' },
];

const AUCGauge = () => (
  <div className="relative w-36 h-36 flex items-center justify-center mx-auto my-4">
    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#151B2B" strokeWidth="8" />
      <motion.circle 
        initial={{ strokeDashoffset: 264 }}
        animate={{ strokeDashoffset: 29 }} 
        transition={{ duration: 1.5, ease: "easeOut" }}
        cx="50" cy="50" r="42" fill="none" stroke="#10B981" strokeWidth="8" 
        strokeDasharray="264" strokeLinecap="round" 
        className="drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
      />
    </svg>
    <div className="absolute flex flex-col items-center">
      <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">0.89</span>
      <span className="text-[10px] font-bold text-cs-green uppercase tracking-widest mt-0.5 shadow-glow-green">Excellent</span>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => setIsExporting(false), 2000);
  };

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="admin" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] bg-cs-cyan/5 blur-[150px] rounded-full pointer-events-none z-0" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-cs-violet/5 blur-[150px] rounded-full pointer-events-none z-0" />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative z-10 hide-scrollbar pb-32">
          <div className="max-w-[1600px] mx-auto flex flex-col gap-6">
            
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Organization Analytics</h1>
              <span className="text-sm font-medium text-cs-text-muted bg-[#111827] px-4 py-2 rounded-xl border border-cs-border">CreditSight Financial</span>
            </div>

            {/* TOP KPI STRIP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {kpis.map((kpi, i) => {
                const Icon = kpi.icon;
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={i} 
                    className="glass-card-elevated p-5 rounded-2xl border border-cs-border shadow-sm flex flex-col gap-4 group hover:border-cs-cyan/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cs-text-muted uppercase tracking-widest">{kpi.label}</span>
                      <div className="w-8 h-8 rounded-lg bg-[#111827] flex items-center justify-center border border-cs-border group-hover:border-cs-cyan/50 transition-colors shadow-inner">
                        <Icon size={14} className="text-cs-text-secondary group-hover:text-cs-cyan transition-colors" />
                      </div>
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">{kpi.value}</span>
                      <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded bg-[#111827] border border-cs-border ${kpi.isUp ? 'text-cs-green' : 'text-cs-red'}`}>
                        {kpi.isUp ? '▲' : '▼'} {kpi.trend}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* CHARTS ROW 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
              
              {/* Score Distribution */}
              <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-6 border-b border-cs-border/50 pb-4">Portfolio Score Distribution</h3>
                <div className="h-[260px] w-full -ml-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scoreDist} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 'bold' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 'bold' }} />
                      <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={true}>
                        {scoreDist.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-6 glass-card-elevated bg-[#111827]/60 border-cs-border p-4 rounded-xl flex items-start gap-3">
                  <Info size={16} className="text-cs-cyan shrink-0 mt-0.5" />
                  <span className="text-xs font-medium text-cs-text-secondary">Distribution is healthiest when bell-shaped around 650-750. Current shape indicates strong portfolio quality with lower tail risks.</span>
                </div>
              </div>

              {/* Approval Rate Trend */}
              <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-6 border-b border-cs-border/50 pb-4">Approval Rate Trend (12m)</h3>
                <div className="h-[260px] w-full -ml-4 mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={approvalTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 'bold' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 10, fontWeight: 'bold' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="approval" name="Approval Rate %" stroke="#10B981" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#10B981', stroke: '#0B0F19', strokeWidth: 2 }} />
                      <Line type="monotone" dataKey="risk" name="High Risk Rate %" stroke="#EF4444" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#EF4444', stroke: '#0B0F19', strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* CHARTS ROW 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
              
              {/* Employment Type */}
              <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2 text-center">Employment Segments</h3>
                <div className="h-[220px] w-full relative flex items-center justify-center mt-2">
                  <div className="absolute flex flex-col items-center justify-center pointer-events-none mt-[-20px]">
                    <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">100%</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">Total Market</span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={empBreakdown} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={3} dataKey="value" stroke="none">
                        {empBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} className="drop-shadow-md" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} itemStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Decision Breakdown */}
              <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2 text-center">Decision Breakdown</h3>
                <div className="h-[220px] w-full mt-2 relative flex items-center justify-center">
                  <div className="absolute flex flex-col items-center justify-center pointer-events-none mt-[-20px]">
                    <span className="text-3xl font-black text-white font-space-grotesk tracking-tight">45k</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">Decisions</span>
                  </div>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={decBreakdown} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={3} dataKey="value" stroke="none">
                        {decBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} className="drop-shadow-md" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#fff' }} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Model Performance */}
              <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-widest">Model Performance</h3>
                  <div className="bg-cs-cyan/10 border border-cs-cyan/30 text-[9px] font-bold text-cs-cyan px-2 py-1 rounded uppercase tracking-widest">v2.1</div>
                </div>
                
                <AUCGauge />
                
                <div className="grid grid-cols-4 gap-2 text-center bg-[#111827] border border-cs-border rounded-xl py-4 shadow-inner mb-4">
                  <div className="flex flex-col gap-1 border-r border-cs-border/50">
                    <span className="text-[15px] font-bold text-white">0.87</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">Prec</span>
                  </div>
                  <div className="flex flex-col gap-1 border-r border-cs-border/50">
                    <span className="text-[15px] font-bold text-white">0.91</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">Rec</span>
                  </div>
                  <div className="flex flex-col gap-1 border-r border-cs-border/50">
                    <span className="text-[15px] font-bold text-white">0.89</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">F1</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-bold text-white">0.88</span>
                    <span className="text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">Acc</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-cs-green/10 border border-cs-green/20 rounded-xl p-3.5 mb-4 shadow-sm">
                  <ShieldCheck className="text-cs-green shrink-0" size={20} />
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-white uppercase tracking-widest">Officer Agreement: 84%</span>
                    <span className="text-[10px] font-medium text-cs-text-secondary mt-0.5">% of decisions match model tier</span>
                  </div>
                </div>
                
                <p className="text-[9px] font-medium italic text-cs-text-muted text-center mt-auto opacity-80 uppercase tracking-widest">
                  Descriptive only — no auto-retrain. Last Eval: Jun 1, 2025
                </p>
              </div>

            </div>

            {/* EXPORT SECTION */}
            <div className="glass-card-elevated p-6 md:p-8 mt-4 rounded-[24px] border border-cs-border bg-[#111827]/80 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
              <div className="flex items-center gap-6 w-full md:w-auto">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1A2235] to-[#111827] flex items-center justify-center border border-cs-border shadow-inner shrink-0">
                  <FileText className="text-cs-text-secondary" size={20} />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Export Portfolio Report</h3>
                  <span className="text-xs font-medium text-cs-text-secondary">Generate compliance and audit reports</span>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                <div className="flex items-center gap-2 bg-[#0B0F19] border border-cs-border px-4 py-3 rounded-xl text-xs font-bold text-white cursor-pointer hover:border-cs-cyan/50 transition-colors shadow-inner">
                  <Calendar size={14} className="text-cs-text-muted" />
                  <span>Jun 01, 2025 - Jun 30, 2025</span>
                </div>
                
                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="bg-[#1A2235] text-white border border-cs-border hover:bg-[#151B2B] px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                >
                  Export CSV
                </button>
                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="gradient-bg text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center gap-2 min-w-[150px] justify-center"
                >
                  {isExporting ? <Loader2 size={16} className="animate-spin" /> : <><Download size={16} /> Export PDF</>}
                </button>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
