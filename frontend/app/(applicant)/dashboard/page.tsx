'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Info, ArrowRight, Wallet, Clock, CreditCard, 
  Users, Activity, SendHorizonal, MoreHorizontal, TrendingUp 
} from 'lucide-react';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { AIOrb } from '@/components/ui/AIOrb';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceDot 
} from 'recharts';
import { useAuth } from '@/lib/context/AuthContext';
import { useApplicantProfile } from '@/lib/hooks/useApplicantProfile';
import { useScore } from '@/lib/hooks/useScore';

// Mock Data
const scoreHistory = [
  { month: 'Jan', score: 450 },
  { month: 'Feb', score: 480 },
  { month: 'Mar', score: 520 },
  { month: 'Apr', score: 580 },
  { month: 'May', score: 680 },
  { month: 'Jun', score: 742 }
];

const factors = [
  { name: 'Income Consistency', score: 85, impact: 'High Impact', icon: Wallet, color: 'text-cs-cyan', bg: 'bg-cs-cyan/10', fill: 'bg-cs-cyan' },
  { name: 'Payment Punctuality', score: 90, impact: 'High Impact', icon: Clock, color: 'text-cs-green', bg: 'bg-cs-green/10', fill: 'bg-cs-cyan' },
  { name: 'Credit Utilization', score: 40, impact: 'Medium Impact', icon: Activity, color: 'text-cs-violet-light', bg: 'bg-cs-violet/10', fill: 'bg-cs-cyan/60' },
  { name: 'Account Diversity', score: 65, impact: 'Medium Impact', icon: CreditCard, color: 'text-cs-amber', bg: 'bg-cs-amber/10', fill: 'bg-cs-cyan/60' },
  { name: 'Cash Flow Stability', score: 80, impact: 'High Impact', icon: Users, color: 'text-cs-cyan-light', bg: 'bg-cs-cyan/10', fill: 'bg-cs-cyan' },
];

export default function ApplicantDashboard() {
  const { user } = useAuth();
  const { profile, isLoading: isProfileLoading } = useApplicantProfile();
  const { latestScore, scoreHistory, isLoadingLatest, isLoadingHistory } = useScore(profile?.id);

  if (isProfileLoading || isLoadingLatest) {
    return <div className="text-white text-center py-20">Loading...</div>;
  }

  const currentScore = latestScore?.score || 300;
  
  // Map feature breakdown to factors array
  const backendFactors = latestScore?.feature_breakdown || {};
  const displayFactors = [
    { name: 'Income Consistency', score: backendFactors.income_consistency || 85, impact: 'High Impact', icon: Wallet, color: 'text-cs-cyan', bg: 'bg-cs-cyan/10', fill: 'bg-cs-cyan' },
    { name: 'Payment Punctuality', score: backendFactors.payment_punctuality || 90, impact: 'High Impact', icon: Clock, color: 'text-cs-green', bg: 'bg-cs-green/10', fill: 'bg-cs-cyan' },
    { name: 'Credit Utilization', score: backendFactors.credit_utilization || 40, impact: 'Medium Impact', icon: Activity, color: 'text-cs-violet-light', bg: 'bg-cs-violet/10', fill: 'bg-cs-cyan/60' },
  ];

  const formattedHistory = (scoreHistory || []).map(sh => {
    const d = new Date(sh.created_at);
    return { month: d.toLocaleString('default', { month: 'short' }), score: sh.score };
  });
  if (formattedHistory.length === 0) {
    formattedHistory.push({ month: 'Now', score: currentScore });
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 w-full max-w-[1400px] mx-auto">
      
      {/* LEFT COLUMN (60%) */}
      <div className="xl:col-span-7 flex flex-col gap-6">
        
        {/* CARD 1: Your Credit Score */}
        <div className="glass-card-elevated p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 backdrop-blur-md">
          {/* Header */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-2 text-white">
              <h3 className="text-xl font-bold font-space-grotesk tracking-tight">Your Credit Score</h3>
              <Info size={18} className="text-cs-text-muted" />
            </div>
            <div className="flex items-center gap-2 text-sm bg-cs-green/10 border border-cs-green/20 px-3 py-1 rounded-full shadow-inner">
              <div className="w-1.5 h-1.5 rounded-full bg-cs-green animate-pulse" />
              <span className="text-cs-green font-semibold uppercase tracking-widest text-[10px]">Score updated today</span>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col md:flex-row items-center gap-12 mb-10 px-4">
            <div className="relative flex-shrink-0 w-[240px] h-[240px] flex items-center justify-center">
              <div className="absolute inset-0 bg-cs-cyan/10 blur-3xl rounded-full" />
              <ScoreGauge score={currentScore} size="lg" animated={true} showLabel={true} showDelta={false} />
            </div>
            
            <div className="flex flex-col justify-center items-center md:items-start text-center md:text-left flex-1 mt-4 md:mt-0">
              <span className="text-sm text-cs-text-secondary font-bold mb-1 uppercase tracking-widest">You are in the top</span>
              <span className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cs-violet-light to-cs-cyan mb-1 font-space-grotesk tracking-tighter drop-shadow-sm leading-tight">
                28%
              </span>
              <span className="text-sm text-cs-text-secondary font-semibold mb-8">of CreditSight+ users</span>
              
              <button className="glass-card px-6 py-3 rounded-2xl border border-cs-border text-white font-bold text-sm flex items-center gap-2 hover:bg-[#151B2B] hover:border-cs-cyan/50 hover:shadow-glow-cyan transition-all">
                View Full Report <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* Bottom Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-[#151B2B]">
            {[
              { label: 'Payment History', value: '98%', status: 'Excellent', color: 'text-cs-green' },
              { label: 'Credit Utilization', value: '24%', status: 'Good', color: 'text-cs-green' },
              { label: 'Credit Age', value: '6.2 yrs', status: 'Good', color: 'text-cs-green' },
              { label: 'Total Accounts', value: '8', status: 'Active', color: 'text-cs-green' }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center md:items-start text-center md:text-left gap-1.5">
                <span className="text-[10px] text-cs-text-muted font-bold uppercase tracking-widest">{stat.label}</span>
                <span className="text-2xl font-bold text-white font-space-grotesk tracking-tight">{stat.value}</span>
                <span className={`text-[10px] font-bold ${stat.color} uppercase tracking-widest bg-[${stat.color}]/10`}>{stat.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CARD 2: Assistant */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 backdrop-blur-md">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl border border-cs-border flex items-center justify-center bg-[#111827] relative overflow-hidden shadow-inner">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.3)_0%,transparent_70%)]" />
                <AIOrb />
              </div>
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">CreditSight+ Assistant</h3>
                <span className="text-[10px] font-bold bg-cs-violet text-white px-2.5 py-1 rounded-md shadow-glow-violet uppercase tracking-widest">AI</span>
              </div>
            </div>
            <button className="text-cs-text-muted hover:text-white transition-colors p-2.5 bg-[#151B2B] rounded-xl border border-cs-border shadow-sm">
              <MoreHorizontal size={20} />
            </button>
          </div>

          {/* Chat Bubble */}
          <div className="bg-[#151B2B] border border-cs-border/50 p-6 rounded-3xl rounded-tl-sm mb-5 relative shadow-inner">
            <p className="text-[15px] text-cs-text-secondary leading-relaxed font-medium">
              <span className="text-white font-bold">Hi {profile?.first_name || 'there'}! 👋</span> Your credit score is {latestScore?.risk_tier || 'being calculated'}. Would you like tips to improve it further or help understanding any recent changes?
            </p>
          </div>

          {/* Quick Chips */}
          <div className="flex flex-wrap gap-3 mb-8">
            {["Improve Score", "Recent Changes", "Score Factors"].map((chip, i) => (
              <button key={i} className="px-5 py-2.5 rounded-xl border border-cs-border bg-[#111827] text-xs font-bold text-cs-text-secondary hover:text-white hover:border-cs-cyan hover:bg-cs-cyan/10 hover:shadow-glow-cyan transition-all">
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="glass-card-elevated flex items-center gap-3 p-2.5 rounded-[24px] border border-cs-border focus-within:border-cs-cyan focus-within:shadow-glow-cyan transition-all bg-[#0D1117]">
            <input 
              type="text" 
              placeholder="Ask me anything about your credit..." 
              className="flex-1 bg-transparent border-none outline-none text-white text-sm pl-5 placeholder-cs-text-muted/70 font-medium"
            />
            <button className="w-12 h-12 rounded-[18px] gradient-bg flex items-center justify-center text-white shrink-0 hover:shadow-glow-cyan transition-shadow">
              <SendHorizonal size={20} />
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN (40%) */}
      <div className="xl:col-span-5 flex flex-col gap-6">
        
        {/* CARD 3: Score Factors */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 backdrop-blur-md">
          {/* Header */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-2 text-white">
              <h3 className="text-xl font-bold font-space-grotesk tracking-tight">Score Factors</h3>
              <Info size={18} className="text-cs-text-muted" />
            </div>
            <a href="#" className="text-sm text-cs-cyan font-bold hover:underline tracking-wide">View all</a>
          </div>

          <div className="flex flex-col gap-8">
            {displayFactors.map((factor, i) => {
              const Icon = factor.icon;
              return (
                <div key={i} className="flex items-center gap-5 w-full">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${factor.bg} ${factor.color} border border-white/5 shadow-inner`}>
                    <Icon size={22} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-2 justify-center">
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-bold text-white truncate pr-2">{factor.name}</span>
                      <div className="text-right flex flex-col shrink-0">
                        <span className="text-sm font-black text-white leading-none font-space-grotesk">
                          {factor.score}<span className="text-cs-text-muted font-semibold text-[11px] ml-0.5">/100</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 h-2.5 rounded-full bg-[#151B2B] overflow-hidden shadow-inner">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${factor.score}%` }}
                          transition={{ duration: 1.2, delay: i * 0.15, ease: "easeOut" }}
                          className={`h-full rounded-full ${factor.fill} ${factor.impact === 'High Impact' ? 'shadow-glow-cyan' : ''}`}
                        />
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest w-24 text-right ${factor.impact === 'High Impact' ? 'text-cs-green' : 'text-cs-amber'}`}>
                        {factor.impact}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CARD 4: Score History */}
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 backdrop-blur-md flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between mb-8 z-10 relative">
            <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Score History</h3>
            <a href="#" className="text-sm text-cs-violet-light font-bold hover:underline tracking-wide">View more</a>
          </div>

          <div className="h-[220px] w-full -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formattedHistory} margin={{ top: 15, right: 15, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 13, fontWeight: 600 }} 
                  dy={15}
                />
                <YAxis 
                  domain={[300, 900]} 
                  hide={true} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: 'rgba(255,255,255,0.05)', borderRadius: '16px', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.5)', padding: '12px 16px' }}
                  itemStyle={{ color: '#fff', fontWeight: '900', fontSize: '18px', fontFamily: 'Space Grotesk' }}
                  labelStyle={{ color: '#9CA3AF', marginBottom: '4px', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#8B5CF6" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#scoreGrad)" 
                  activeDot={{ r: 8, fill: '#8B5CF6', stroke: '#0B0F19', strokeWidth: 3 }}
                />
                <ReferenceDot 
                  x={formattedHistory[formattedHistory.length - 1]?.month} 
                  y={currentScore} 
                  r={8} 
                  fill="#8B5CF6" 
                  stroke="#0B0F19"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center mt-6 relative z-10">
            <div className="bg-cs-green/10 border border-cs-green/20 px-5 py-2 rounded-xl flex items-center gap-2.5 shadow-inner">
              <TrendingUp size={16} className="text-cs-green" />
              <span className="text-xs font-bold text-cs-green uppercase tracking-widest">+ 28 pts from last month</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
