'use client';

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Wallet, Calendar, TrendingDown, 
  Sparkles, RotateCcw, ArrowRight, TrendingUp, Info, LineChart
} from 'lucide-react';
import Link from 'next/link';
import ScoreGauge from '@/components/ui/ScoreGauge';

const CustomSlider = ({ 
  value, 
  onChange, 
  fillColor, 
  thumbColor,
  shadowColor,
  reversed = false 
}: { 
  value: number; 
  onChange: (v: number) => void; 
  fillColor: string;
  thumbColor: string;
  shadowColor: string;
  reversed?: boolean;
}) => {
  return (
    <div className="relative w-full h-10 flex items-center">
      {/* Track Background */}
      <div className="absolute left-0 w-full h-2 bg-[#1A2235] rounded-full overflow-hidden shadow-inner">
        {/* Track Fill */}
        <div 
          className="absolute top-0 h-full rounded-full transition-all duration-150 ease-out"
          style={{
            background: fillColor,
            width: reversed ? `${100 - value}%` : `${value}%`,
            right: reversed ? 0 : 'auto',
            left: reversed ? 'auto' : 0
          }}
        />
      </div>
      
      {/* Invisible Native Slider for interaction */}
      <input 
        type="range" 
        min="0" 
        max="100" 
        value={value} 
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full opacity-0 cursor-pointer z-20 h-full"
      />
      
      {/* Custom Thumb */}
      <motion.div 
        className="absolute h-[22px] w-[22px] rounded-full border-[2.5px] border-white pointer-events-none z-10 transition-transform flex items-center justify-center"
        style={{ 
          background: thumbColor,
          left: `calc(${value}% - ${value * 0.22}px)`,
          boxShadow: `0 0 15px ${shadowColor}`
        }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
      />
    </div>
  );
};

const DotIndicator = ({ value, label, percentage }: { value: number, label: string, percentage: string }) => {
  const activeDots = Math.round(value / 10);
  
  let colorClass = 'bg-cs-cyan shadow-[0_0_8px_#06B6D4]';
  if (value < 40) colorClass = 'bg-cs-red shadow-[0_0_8px_#EF4444]';
  else if (value <= 70) colorClass = 'bg-cs-violet-light shadow-[0_0_8px_#8B5CF6]';

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-cs-border/30 last:border-0">
      <span className="text-[13px] font-semibold text-cs-text-secondary w-5/12 pr-4 leading-tight">{label}</span>
      <div className="flex items-center gap-5 justify-end flex-1">
        <div className="flex gap-1.5">
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className={`w-[7px] h-[7px] rounded-full transition-colors duration-500 ${i < activeDots ? colorClass : 'bg-[#1A2235]'}`} 
            />
          ))}
        </div>
        <span className="text-xs font-bold text-white w-10 text-right">{percentage}</span>
      </div>
    </div>
  );
};

export default function SimulatorPage() {
  const baselineScore = 714;
  
  const [incomeConsistency, setIncomeConsistency] = useState(80);
  const [paymentPunctuality, setPaymentPunctuality] = useState(90);
  const [cashFlowVolatility, setCashFlowVolatility] = useState(40);

  const simulatedScore = useMemo(() => {
    return Math.min(900, Math.max(300, Math.round(
      300 +
      (incomeConsistency * 1.5) +
      (paymentPunctuality * 2.2) +
      ((100 - cashFlowVolatility) * 1.1)
    )));
  }, [incomeConsistency, paymentPunctuality, cashFlowVolatility]);

  const delta = simulatedScore - baselineScore;

  let tipText = "You're on the right track! Small improvements will compound over time.";
  if (paymentPunctuality < 70) {
    tipText = "Focus on payment punctuality — it has the highest single impact on your score.";
  } else if (incomeConsistency < 60) {
    tipText = "Stabilizing your income for 3 months could add 30-50 points.";
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1400px] mx-auto font-inter pb-12">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col mb-2 relative z-10">
        <Link href="/dashboard/score" className="flex items-center gap-2 text-cs-text-secondary hover:text-white transition-colors mb-4 text-sm font-bold w-fit">
          <ArrowLeft size={16} /> Credit Score Report
        </Link>
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-2">
          <h1 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text gradient-bg font-space-grotesk tracking-tight">Score Simulator</h1>
          <div className="bg-cs-cyan/10 border border-cs-cyan/20 px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-inner w-fit">
            <TrendingUp size={14} className="text-cs-cyan" />
            <span className="text-[10px] font-bold text-cs-cyan uppercase tracking-widest shadow-glow-cyan">Live Simulation</span>
          </div>
        </div>
        <p className="text-cs-text-muted text-sm font-medium">Adjust the factors below to see how they impact your credit score</p>
      </div>

      {/* MAIN 2-PANEL CARD */}
      <div className="glass-card p-0 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90 relative overflow-hidden flex flex-col xl:flex-row">
        
        {/* LEFT PANEL (55%) */}
        <div className="xl:w-[55%] flex flex-col">
          <div className="p-8 lg:p-10 flex-1">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-14 h-14 rounded-2xl bg-cs-violet/10 text-cs-violet-light flex items-center justify-center border border-cs-violet/20 shadow-[0_0_20px_rgba(124,58,237,0.15)]">
                <LineChart size={28} />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Simulator Controls</h2>
                <p className="text-sm font-medium text-cs-text-secondary">Drag the sliders to project future score changes</p>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              
              {/* SLIDER 1 */}
              <div className="glass-card-elevated p-7 rounded-[24px] border border-cs-border bg-[#0B0F19]/80 shadow-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#151B2B] flex items-center justify-center border border-cs-border shadow-inner">
                      <Wallet size={24} className="text-cs-cyan" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-white text-[15px]">Income Consistency</span>
                      <span className="text-xs text-cs-text-muted font-medium">Steady income improves creditworthiness</span>
                    </div>
                  </div>
                  <div className="bg-cs-cyan/10 border border-cs-cyan/20 px-3 py-1.5 rounded-lg shadow-inner">
                    <span className="text-cs-cyan font-black text-sm">{incomeConsistency}%</span>
                  </div>
                </div>
                
                <CustomSlider 
                  value={incomeConsistency} 
                  onChange={setIncomeConsistency}
                  fillColor="linear-gradient(90deg, #0891B2, #06B6D4)"
                  thumbColor="#06B6D4"
                  shadowColor="rgba(6,182,212,0.4)"
                />
                
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mt-1">
                  <span className="text-cs-text-muted">0 <span className="opacity-60 ml-0.5">Low</span></span>
                  <span className="text-cs-text-muted opacity-60">25</span>
                  <span className="text-cs-text-muted opacity-60">50</span>
                  <span className="text-cs-text-muted opacity-60">75</span>
                  <span className="text-cs-green">100 <span className="opacity-60 ml-0.5">High</span></span>
                </div>
              </div>

              {/* SLIDER 2 */}
              <div className="glass-card-elevated p-7 rounded-[24px] border border-cs-border bg-[#0B0F19]/80 shadow-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#151B2B] flex items-center justify-center border border-cs-border shadow-inner">
                      <Calendar size={24} className="text-cs-violet-light" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-white text-[15px]">Payment Punctuality</span>
                      <span className="text-xs text-cs-text-muted font-medium">On-time payments boost your score heavily</span>
                    </div>
                  </div>
                  <div className="bg-cs-violet/10 border border-cs-violet/20 px-3 py-1.5 rounded-lg shadow-inner">
                    <span className="text-cs-violet-light font-black text-sm">{paymentPunctuality}%</span>
                  </div>
                </div>
                
                <CustomSlider 
                  value={paymentPunctuality} 
                  onChange={setPaymentPunctuality}
                  fillColor="linear-gradient(90deg, #6D28D9, #8B5CF6)"
                  thumbColor="#8B5CF6"
                  shadowColor="rgba(139,92,246,0.4)"
                />
                
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mt-1">
                  <span className="text-cs-text-muted">0 <span className="opacity-60 ml-0.5">Low</span></span>
                  <span className="text-cs-text-muted opacity-60">25</span>
                  <span className="text-cs-text-muted opacity-60">50</span>
                  <span className="text-cs-text-muted opacity-60">75</span>
                  <span className="text-cs-violet-light">100 <span className="opacity-60 ml-0.5">High</span></span>
                </div>
              </div>

              {/* SLIDER 3 */}
              <div className="glass-card-elevated p-7 rounded-[24px] border border-cs-border bg-[#0B0F19]/80 shadow-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#151B2B] flex items-center justify-center border border-cs-border shadow-inner">
                      <TrendingDown size={24} className="text-cs-cyan" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-white text-[15px]">Cash Flow Volatility</span>
                      <span className="text-xs text-cs-text-muted font-medium">Lower volatility indicates better stability</span>
                    </div>
                  </div>
                  <div className="bg-cs-cyan/10 border border-cs-cyan/20 px-3 py-1.5 rounded-lg shadow-inner">
                    <span className="text-cs-cyan font-black text-sm">{cashFlowVolatility}%</span>
                  </div>
                </div>
                
                <CustomSlider 
                  value={cashFlowVolatility} 
                  onChange={setCashFlowVolatility}
                  fillColor="linear-gradient(90deg, #0891B2, #06B6D4)"
                  thumbColor="#06B6D4"
                  shadowColor="rgba(6,182,212,0.4)"
                  reversed={true}
                />
                
                <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mt-1">
                  <span className="text-cs-violet-light">0 <span className="opacity-60 ml-0.5">High</span></span>
                  <span className="text-cs-text-muted opacity-60">25</span>
                  <span className="text-cs-text-muted opacity-60">50</span>
                  <span className="text-cs-text-muted opacity-60">75</span>
                  <span className="text-cs-green">100 <span className="opacity-60 ml-0.5">Low</span></span>
                </div>
              </div>

              {/* TIP CARD */}
              <div className="glass-card bg-cs-violet/5 border-cs-violet/20 p-6 rounded-2xl flex items-start gap-4 mt-2 shadow-[0_0_20px_rgba(124,58,237,0.05)]">
                <Sparkles className="text-cs-violet-light shrink-0 mt-0.5" size={24} />
                <p className="text-sm text-white/90 leading-relaxed font-medium">
                  <span className="font-bold text-cs-violet-light mr-1">Tip:</span> {tipText}
                </p>
              </div>

            </div>
          </div>

          {/* FOOTER BAR */}
          <div className="border-t border-cs-border/50 p-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-5 bg-[#0B0F19]/50 mt-auto">
            <button 
              onClick={() => { setIncomeConsistency(80); setPaymentPunctuality(90); setCashFlowVolatility(40); }}
              className="text-xs font-bold uppercase tracking-widest text-cs-text-secondary hover:text-white flex items-center gap-2 transition-colors border border-transparent hover:border-cs-border bg-transparent hover:bg-[#151B2B] px-5 py-3 rounded-xl w-full md:w-auto justify-center"
            >
              <RotateCcw size={16} /> Reset to Current
            </button>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-cs-text-muted font-bold uppercase tracking-widest">Current Score:</span>
              <span className="text-cs-violet-light font-black text-xl font-space-grotesk tracking-tight">{baselineScore}</span>
            </div>
            
            <Link href="/dashboard/documents" className="gradient-bg text-white px-7 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow shadow-md w-full md:w-auto text-sm uppercase tracking-wider">
              Apply My Changes <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* RIGHT PANEL (45%) */}
        <div className="xl:w-[45%] p-8 lg:p-10 bg-[#0B0F19]/40 border-t xl:border-t-0 xl:border-l border-cs-border relative overflow-hidden flex flex-col">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cs-cyan/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-cs-violet/10 blur-[120px] rounded-full pointer-events-none" />
          
          <div className="flex items-center justify-between mb-10 relative z-10">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Your Simulated Score</h3>
              <span className="text-xs font-medium text-cs-text-secondary uppercase tracking-widest">Based on your adjustments</span>
            </div>
            <div className="bg-cs-green/10 border border-cs-green/20 px-3 py-1.5 rounded-md flex items-center gap-2 shadow-inner">
              <div className="w-2 h-2 rounded-full bg-cs-green animate-pulse shadow-glow-green" />
              <span className="text-[10px] font-bold text-cs-green uppercase tracking-widest">Live Update</span>
            </div>
          </div>

          <div className="flex justify-center mb-10 relative z-10 w-full max-w-[320px] mx-auto">
            <ScoreGauge score={simulatedScore} size="xl" animated={true} showLabel={true} showDelta={false} />
          </div>

          <div className="glass-card border-cs-green/30 p-6 rounded-3xl text-center mb-12 shadow-[0_0_30px_rgba(16,185,129,0.05)] relative z-10 w-full max-w-sm mx-auto bg-[#111827]/60">
            <div className="flex items-center justify-center gap-3 mb-2">
              <TrendingUp size={24} className={delta >= 0 ? "text-cs-green" : "text-cs-red rotate-180"} />
              <span className={`text-3xl font-black font-space-grotesk tracking-tight ${delta >= 0 ? "text-cs-green drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "text-cs-red drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"}`}>
                {delta >= 0 ? '+' : ''}{delta} points
              </span>
            </div>
            <span className="text-xs font-bold text-cs-text-muted uppercase tracking-widest">vs. Current Score ({baselineScore})</span>
          </div>

          <div className="flex flex-col relative z-10 mt-auto">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-cs-border/50">
              <h4 className="text-sm font-bold text-white uppercase tracking-widest">Score Breakdown</h4>
              <Info size={16} className="text-cs-text-muted" />
            </div>

            <div className="flex flex-col gap-1">
              <DotIndicator value={paymentPunctuality} label="Payment History" percentage={`${paymentPunctuality}%`} />
              <DotIndicator value={incomeConsistency} label="Credit Utilization" percentage={`${incomeConsistency}%`} />
              <DotIndicator value={100 - cashFlowVolatility} label="Length of Credit History" percentage={`${100 - cashFlowVolatility}%`} />
              <DotIndicator value={85} label="Credit Mix" percentage="85%" />
              <DotIndicator value={40} label="Recent Inquiries" percentage="40%" />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
