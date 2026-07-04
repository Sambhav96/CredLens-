'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, TrendingUp, Download, RefreshCw, 
  CheckCircle2, AlertTriangle, Info, Clock,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { AIOrb } from '@/components/ui/AIOrb';
import { 
  BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
  ComposedChart, Area, LabelList
} from 'recharts';
import { useAuth } from '@/lib/context/AuthContext';
import { useApplicantProfile } from '@/lib/hooks/useApplicantProfile';
import { useScore } from '@/lib/hooks/useScore';

// MOCK DATA
const shapData = [
  { name: 'Income Consistency', value: 0.38 },
  { name: 'Payment Punctuality', value: 0.31 },
  { name: 'Cash Flow Stability', value: 0.19 },
  { name: 'Gig Earnings Trend', value: 0.12 },
  { name: 'Utility Punctuality', value: 0.08 },
  { name: 'Record Age', value: -0.09 },
  { name: 'Expense Ratio', value: -0.11 },
  { name: 'Income Volatility', value: -0.19 },
];

const scoreHistory = [
  { month: 'Jan', score: 450 },
  { month: 'Feb', score: 480 },
  { month: 'Mar', score: 605 },
  { month: 'Apr', score: 620 },
  { month: 'May', score: 680 },
  { month: 'Jun', score: 742 }
];

const timeRanges = ['3M', '6M', '1Y', 'All'];

const CustomLabel = (props: any) => {
  const { x, y, width, height, value } = props;
  const isPos = value > 0;
  const fill = isPos ? '#06B6D4' : '#EC4899';
  const text = isPos ? `+${value}` : `${value}`;
  const xPos = isPos ? x + width + 8 : x - 8;
  return (
    <text x={xPos} y={y + height / 2} dy={4} fill={fill} fontSize={12} fontWeight="bold" textAnchor={isPos ? "start" : "end"}>
      {text}
    </text>
  );
};

export default function CreditScoreReport() {
  const [activeFilter, setActiveFilter] = useState('6M');
  const { user } = useAuth();
  const { profile } = useApplicantProfile();
  const { latestScore, scoreHistory, isLoadingLatest, refreshScore, isRefreshing } = useScore(profile?.id);

  if (isLoadingLatest) {
    return <div className="text-white text-center py-20">Loading Score Report...</div>;
  }

  const currentScore = latestScore?.score || 300;
  const currentTier = latestScore?.risk_tier || 'Fair';

  const formattedHistory = (scoreHistory || []).map(sh => {
    const d = new Date(sh.created_at);
    return { month: d.toLocaleString('default', { month: 'short' }), score: sh.score };
  });
  if (formattedHistory.length === 0) {
    formattedHistory.push({ month: 'Now', score: currentScore });
  }

  const handleRefresh = async () => {
    try {
      await refreshScore();
    } catch (err) {
      console.error('Failed to refresh score', err);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1400px] mx-auto font-inter pb-12">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col mb-2 relative z-10">
        <Link href="/dashboard" className="flex items-center gap-2 text-cs-text-secondary hover:text-white transition-colors mb-4 text-sm font-bold w-fit">
          <ArrowLeft size={16} /> Dashboard
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold text-white font-space-grotesk tracking-tight mb-2">Your Credit Score Report</h1>
        <p className="text-cs-text-muted text-sm font-medium">Score updated today • Model: CreditSight+ v2.1</p>
      </div>

      {/* HERO SCORE CARD */}
      <div className="glass-card-elevated p-8 rounded-[32px] border border-cs-border shadow-[0_0_40px_rgba(6,182,212,0.05)] bg-[#0B0F19]/90 relative overflow-hidden mb-2 flex flex-col xl:flex-row gap-8 items-center xl:items-stretch">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cs-cyan/10 blur-[120px] rounded-full pointer-events-none" />
        
        {/* Left Column (40%) */}
        <div className="flex flex-col items-center xl:w-[40%] relative z-10">
          <div className="relative w-[280px] h-[280px] flex items-center justify-center">
            <ScoreGauge score={currentScore} size="xl" animated={true} showLabel={false} showDelta={false} />
          </div>
          <div className="flex items-center justify-between w-full max-w-[280px] -mt-10 px-4">
            <span className="text-xs font-bold text-cs-text-muted">300</span>
            <span className="text-sm font-bold text-cs-green uppercase tracking-widest shadow-glow-green">{currentTier}</span>
            <span className="text-xs font-bold text-cs-text-muted">900</span>
          </div>
          <div className="flex items-center gap-2 mt-6 bg-cs-green/10 border border-cs-green/20 px-4 py-2 rounded-xl shadow-inner">
            <TrendingUp size={16} className="text-cs-green" />
            <span className="text-xs font-bold text-cs-green uppercase tracking-widest">+28 pts from last month</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-[11px] text-cs-text-secondary uppercase tracking-widest font-bold">Model Confidence:</span>
            <span className="text-[10px] bg-cs-green text-[#080C14] font-black px-2 py-0.5 rounded uppercase tracking-wider">High</span>
          </div>
        </div>

        {/* Center Column (35%) */}
        <div className="flex flex-col justify-center xl:w-[35%] w-full max-w-sm relative z-10 xl:border-x border-cs-border/50 xl:px-8">
          <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest text-center xl:text-left">Score Tier Breakdown</h3>
          
          <div className="flex flex-col gap-3 w-full mb-8">
            {[
              { label: 'Poor', range: '300-549', active: false, fill: '15%' },
              { label: 'Fair', range: '550-649', active: false, fill: '30%' },
              { label: 'Good', range: '650-739', active: false, fill: '60%' },
              { label: 'Very Good', range: '740-799', active: true, fill: '80%' },
              { label: 'Excellent', range: '800-900', active: false, fill: '100%' },
            ].map((tier, i) => (
              <div key={tier.label} className="flex flex-col gap-1.5 relative group">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest relative z-10">
                  <span className={tier.active ? 'text-white' : 'text-cs-text-muted group-hover:text-cs-text-secondary'}>{tier.label}</span>
                  <span className={tier.active ? 'text-white' : 'text-cs-text-muted'}>{tier.range}</span>
                </div>
                <div className={`h-1.5 rounded-full ${tier.active ? 'bg-cs-surface-high border border-cs-border' : 'bg-[#151B2B]'} overflow-hidden relative shadow-inner`}>
                  <div className={`absolute top-0 left-0 h-full ${tier.active ? 'bg-[#1A2235]' : 'bg-[#151B2B]'}`} style={{ width: '100%' }} />
                  {tier.active && (
                    <motion.div initial={{ width: 0 }} animate={{ width: tier.fill }} transition={{ duration: 1, ease: "easeOut" }} className="absolute top-0 left-0 h-full bg-cs-cyan shadow-[0_0_10px_#06B6D4] rounded-full" />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center xl:items-start text-center xl:text-left gap-1">
            <span className="text-sm font-bold text-cs-text-secondary">Better than <span className="text-cs-cyan text-lg">78%</span> of users</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] text-cs-text-muted font-semibold bg-[#151B2B] px-2 py-1 rounded border border-cs-border">Peak: 742</span>
              <span className="text-[10px] text-cs-text-muted font-semibold bg-[#151B2B] px-2 py-1 rounded border border-cs-border">Joined: Jan 2025</span>
            </div>
          </div>
        </div>

        {/* Right Column (25%) */}
        <div className="flex flex-col justify-center xl:w-[25%] w-full relative z-10 items-center xl:items-end">
          <div className="flex flex-col items-center xl:items-end mb-8">
            <span className="text-xs font-bold text-cs-text-secondary uppercase tracking-widest flex items-center gap-1.5 mb-2"><Clock size={14} /> Next Update</span>
            <div className="flex items-center gap-2 text-2xl font-black text-white font-space-grotesk tracking-tight">
              <div className="bg-[#111827] px-3 py-2 rounded-lg border border-cs-border shadow-inner">14<span className="text-[10px] text-cs-text-muted ml-0.5">d</span></div>
              <span className="text-cs-text-muted pb-1">:</span>
              <div className="bg-[#111827] px-3 py-2 rounded-lg border border-cs-border shadow-inner">08<span className="text-[10px] text-cs-text-muted ml-0.5">h</span></div>
              <span className="text-cs-text-muted pb-1">:</span>
              <div className="bg-[#111827] px-3 py-2 rounded-lg border border-cs-border shadow-inner">45<span className="text-[10px] text-cs-text-muted ml-0.5">m</span></div>
            </div>
          </div>

          <div className="glass-card w-full max-w-xs p-5 rounded-2xl border border-cs-border flex flex-col items-center shadow-sm mb-6 bg-[#111827]/40">
            <button className="w-full bg-[#1A2235] text-white text-xs font-bold py-2.5 rounded-lg border border-cs-border hover:border-cs-cyan hover:text-cs-cyan transition-colors mb-4 shadow-sm flex justify-center items-center gap-1 uppercase tracking-widest">
              Trigger Manual Update <ArrowRight size={14} />
            </button>
            <div className="flex items-center justify-between w-full text-[11px] font-bold text-cs-text-secondary uppercase tracking-widest">
            <button 
              onClick={handleRefresh} 
              disabled={isRefreshing}
              className="w-full glass-card border border-cs-border rounded-xl p-4 flex items-center justify-center gap-3 text-white hover:bg-cs-surface-mid transition-colors font-bold uppercase tracking-widest text-[11px]"
            >
              <RefreshCw size={14} className={isRefreshing ? "text-cs-cyan animate-spin" : "text-cs-cyan"} />
              {isRefreshing ? 'Recalculating...' : 'Trigger Manual Update'}
            </button>
            <div className="flex items-center justify-between w-full text-[11px] font-bold text-cs-text-secondary uppercase tracking-widest mt-4">
              <span>Total Uploads: 3</span>
              <span className="w-1 h-1 rounded-full bg-cs-border" />
              <span>Data: 6 months</span>
            </div>
          </div>

          <button className="w-full max-w-xs glass-card border border-cs-border text-white rounded-xl h-12 font-bold flex items-center justify-center gap-2 hover:bg-[#111827] transition-all shadow-sm">
            <Download size={18} /> Download Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-2">
        
        {/* SHAP FEATURE BREAKDOWN */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 relative">
          <div className="flex flex-col mb-8">
            <div className="flex items-center gap-2 text-white mb-2">
              <h3 className="text-xl font-bold font-space-grotesk tracking-tight">What's Affecting Your Score</h3>
              <Info size={18} className="text-cs-text-muted cursor-help" />
            </div>
            <p className="text-sm text-cs-text-secondary font-medium leading-relaxed">SHAP analysis shows exactly which factors impact your score and by how much.</p>
          </div>

          <div className="w-full h-[320px] -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shapData} layout="vertical" margin={{ top: 0, right: 40, left: 120, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 600 }} width={140} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '16px', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.5)', padding: '12px 16px' }} itemStyle={{ fontWeight: 'bold' }} />
                <ReferenceLine x={0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
                <Bar dataKey="value" radius={4} barSize={14} isAnimationActive={true} animationDuration={1500}>
                  {shapData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#06B6D4' : '#EC4899'} className="shadow-[0_0_10px_currentColor]" />
                  ))}
                  <LabelList content={<CustomLabel />} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI EXPLANATION CARD */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-cs-violet/5 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[14px] border border-cs-border flex items-center justify-center bg-[#111827] shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.3)_0%,transparent_70%)]" />
                <AIOrb />
              </div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">AI Explanation</h3>
                <span className="text-[10px] font-bold bg-cs-violet text-white px-2.5 py-1 rounded-md shadow-glow-violet uppercase tracking-widest">AI</span>
              </div>
            </div>
            <button className="flex items-center gap-2 text-xs font-bold text-cs-text-secondary hover:text-white uppercase tracking-widest transition-colors bg-[#151B2B] px-3 py-2 rounded-lg border border-cs-border shadow-sm">
              <RefreshCw size={14} /> Regenerate
            </button>
          </div>

          <div className="glass-card-elevated p-6 rounded-3xl border border-cs-border bg-[#111827]/60 relative z-10 mb-8 shadow-inner">
            <p className="text-[15px] text-cs-text-secondary leading-relaxed font-medium">
              Your credit profile shows strong foundations in payment consistency and gig income growth. Your utility bill punctuality (100% on-time) is your biggest strength. The main area holding your score back is cash flow volatility — your income fluctuates significantly month-to-month, which is common for gig workers. Consistent earnings over 3+ months will have the highest impact on improving your score.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 mt-auto">
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2"><CheckCircle2 size={16} className="text-cs-green" /> Key Strengths</h4>
              <ul className="flex flex-col gap-3">
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-green mt-2 shrink-0 shadow-glow-green" />
                  Payment punctuality: <span className="text-white">100% on-time</span>
                </li>
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-green mt-2 shrink-0 shadow-glow-green" />
                  Income growth trend: <span className="text-white">+18%</span>
                </li>
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-green mt-2 shrink-0 shadow-glow-green" />
                  Active platforms: <span className="text-white">3 platforms</span>
                </li>
              </ul>
            </div>
            
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2"><AlertTriangle size={16} className="text-cs-amber" /> Key Areas to Improve</h4>
              <ul className="flex flex-col gap-3">
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-amber mt-2 shrink-0 shadow-glow-amber" />
                  Income volatility: <span className="text-white">high swings</span>
                </li>
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-amber mt-2 shrink-0 shadow-glow-amber" />
                  Cash flow: <span className="text-white">expenses exceed income</span>
                </li>
                <li className="text-sm font-semibold text-cs-text-secondary flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-cs-amber mt-2 shrink-0 shadow-glow-amber" />
                  Document coverage: <span className="text-white">only 6 months</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* SCORE HISTORY CHART */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 relative z-10 gap-4">
            <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Score History</h3>
            <div className="flex items-center gap-1 bg-[#151B2B] p-1 rounded-xl border border-cs-border">
              {timeRanges.map(range => (
                <button
                  key={range}
                  onClick={() => setActiveFilter(range)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${activeFilter === range ? 'bg-[#1A2235] text-cs-cyan shadow-sm border border-cs-cyan/20' : 'text-cs-text-muted hover:text-white'}`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[240px] w-full -ml-4 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formattedHistory} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis domain={[300, 900]} hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '16px', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.5)', padding: '12px 16px' }}
                  itemStyle={{ color: '#fff', fontWeight: '900', fontSize: '18px', fontFamily: 'Space Grotesk' }}
                  labelStyle={{ color: '#9CA3AF', marginBottom: '4px', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
                <ReferenceLine y={740} stroke="#10B981" strokeDasharray="4 4" strokeOpacity={0.5} label={{ position: 'insideBottomLeft', value: 'Very Good (740)', fill: '#10B981', fontSize: 10, fontWeight: 'bold' }} />
                <ReferenceLine y={670} stroke="#F59E0B" strokeDasharray="4 4" strokeOpacity={0.5} label={{ position: 'insideBottomLeft', value: 'Good (670)', fill: '#F59E0B', fontSize: 10, fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={4} fill="url(#histGrad)" activeDot={{ r: 8, fill: '#8B5CF6', stroke: '#0B0F19', strokeWidth: 3 }} dot={{ r: 5, fill: '#8B5CF6', strokeWidth: 0 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-auto relative z-10 pt-4 border-t border-cs-border">
            <span className="text-[11px] font-bold text-white bg-[#151B2B] px-3 py-1.5 rounded border border-cs-border shadow-sm">📈 First upload — Jan 2025 — 450</span>
            <span className="text-[11px] font-bold text-white bg-[#151B2B] px-3 py-1.5 rounded border border-cs-border shadow-sm">🎯 Hit 600 — Mar 2025</span>
            <span className="text-[11px] font-bold text-cs-green bg-cs-green/10 px-3 py-1.5 rounded border border-cs-green/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]">⭐ Very Good tier — Jun 2025 — 742</span>
          </div>
        </div>

        {/* IMPROVEMENT SUGGESTIONS */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 flex flex-col">
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-cs-cyan/10 text-cs-cyan flex items-center justify-center border border-cs-cyan/20 shadow-inner">
                <TrendingUp size={22} />
              </div>
              <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight leading-none pt-1">Personalized Improvement Plan</h3>
            </div>
            <span className="text-[10px] font-bold bg-[#151B2B] border border-cs-border text-white px-2.5 py-1 rounded-md uppercase tracking-widest shadow-sm">AI-Generated</span>
          </div>

          <div className="flex flex-col gap-5 mb-8 overflow-y-auto pr-2">
            {[
              {
                impact: '+40-60 pts potential', impactColor: 'text-cs-cyan', impactBg: 'bg-cs-cyan/10 border-cs-cyan/20',
                title: 'Stabilize Monthly Income',
                desc: 'Your income varies by 45% month-to-month. Maintaining consistent income for 3 consecutive months could significantly boost your score.',
                action: 'Set up monthly income tracking →',
                difficulty: 'Medium • 2-3 months',
                progress: "You're 1/3 months into a consistent streak",
                borderClass: 'border-cs-cyan/40 bg-[#111827]/80 shadow-[0_0_20px_rgba(6,182,212,0.1)]'
              },
              {
                impact: '+20-35 pts potential', impactColor: 'text-cs-violet-light', impactBg: 'bg-cs-violet/10 border-cs-violet/20',
                title: 'Reduce Cash Flow Volatility',
                desc: 'Your expenses exceeded your income in 2 out of the last 6 months. Building a cash buffer will show greater financial resilience.',
                action: 'View cash flow insights →',
                difficulty: 'Hard • 3-6 months',
                progress: "Current buffer: 0.8x monthly expenses",
                borderClass: 'border-cs-border bg-[#111827]/40'
              },
              {
                impact: '+10-15 pts potential', impactColor: 'text-cs-amber', impactBg: 'bg-cs-amber/10 border-cs-amber/20',
                title: 'Add More Financial Records',
                desc: 'We currently have 6 months of data. Providing 12+ months of consistent utility payments strengthens model confidence.',
                action: 'Upload historical documents →',
                difficulty: 'Easy • Instant',
                progress: "6/12 months of history provided",
                borderClass: 'border-cs-border bg-[#111827]/40'
              }
            ].map((sugg, i) => (
              <div key={i} className={`p-6 rounded-2xl border ${sugg.borderClass} flex flex-col gap-3 relative transition-all hover:border-cs-text-muted`}>
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-[15px] font-bold text-white">{sugg.title}</h4>
                  <span className={`text-[10px] font-bold ${sugg.impactColor} ${sugg.impactBg} border px-2 py-1 rounded uppercase tracking-wider shadow-sm shrink-0`}>
                    {sugg.impact}
                  </span>
                </div>
                <p className="text-[13px] text-cs-text-secondary font-medium leading-relaxed mb-1">{sugg.desc}</p>
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest mt-1">
                  <span className="text-cs-text-muted">{sugg.difficulty}</span>
                  <span className="text-white bg-[#151B2B] px-2 py-1 rounded border border-cs-border">{sugg.progress}</span>
                </div>
                <button className="text-xs font-bold text-cs-cyan hover:text-white transition-colors mt-2 text-left flex items-center gap-1 uppercase tracking-wider">
                  {sugg.action}
                </button>
              </div>
            ))}
          </div>

          <button className="w-full gradient-bg text-white rounded-2xl h-14 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow mt-auto shadow-md text-lg">
            Apply My Changes <ArrowRight size={20} />
          </button>
        </div>

      </div>

    </div>
  );
}
