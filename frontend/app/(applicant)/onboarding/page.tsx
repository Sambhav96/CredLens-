'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, Upload, CheckCircle2, 
  X, ArrowRight, FileText, 
  ShieldCheck, Check, Zap
} from 'lucide-react';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { AIOrb } from '@/components/ui/AIOrb';
import Link from 'next/link';

const ConfettiBurst = () => {
  const colors = ['#06B6D4', '#7C3AED', '#10B981'];
  return (
    <div className="absolute top-[30%] left-1/2 -translate-x-1/2 pointer-events-none z-0">
      {[...Array(30)].map((_, i) => {
        const angle = (Math.random() * Math.PI * 2);
        const velocity = 80 + Math.random() * 250;
        const x = Math.cos(angle) * velocity;
        const y = Math.sin(angle) * velocity;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
            animate={{ 
              opacity: 0, 
              scale: Math.random() * 1.2 + 0.5, 
              x: x, 
              y: y + 100, // add gravity effect
              rotate: Math.random() * 720 
            }}
            transition={{ duration: 1.5 + Math.random(), ease: "easeOut" }}
            className="absolute w-2.5 h-2.5 rounded-sm shadow-[0_0_8px_currentColor]"
            style={{ backgroundColor: colors[i % colors.length], color: colors[i % colors.length] }}
          />
        );
      })}
    </div>
  );
};

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  // File States
  const [zone1File, setZone1File] = useState<File | null>(null);
  const [zone2Files, setZone2Files] = useState<File[]>([]);
  const [zone3File, setZone3File] = useState<File | null>(null);
  
  // Drag States
  const [drag1, setDrag1] = useState(false);
  const [drag2, setDrag2] = useState(false);
  const [drag3, setDrag3] = useState(false);

  const hasFiles = zone1File || zone2Files.length > 0 || zone3File;

  // Step 3 States
  const [progress, setProgress] = useState(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const messages = [
    "Parsing your documents...",
    "Extracting financial signals...",
    "Running ML model...",
    "Computing SHAP explanations...",
    "Generating your report..."
  ];

  useEffect(() => {
    if (step === 3) {
      const msgInterval = setInterval(() => {
        setMsgIdx((prev) => Math.min(prev + 1, messages.length - 1));
      }, 2500);

      const progInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(progInterval);
            setTimeout(() => setStep(4), 600);
            return 100;
          }
          return Math.min(prev + (Math.random() * 12 + 4), 100);
        });
      }, 600);

      return () => {
        clearInterval(msgInterval);
        clearInterval(progInterval);
      };
    }
  }, [step]);

  const slideVariants = {
    initial: { opacity: 0, y: 30 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    exit: { opacity: 0, y: -30, transition: { duration: 0.3, ease: 'easeIn' } }
  };

  return (
    <div className="min-h-screen bg-cs-bg relative font-inter overflow-hidden flex flex-col">
      {/* Fixed Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1.5 bg-[#151B2B] z-50">
        <div 
          className="h-full gradient-bg transition-all duration-700 ease-out shadow-glow-cyan"
          style={{ width: `${((step === 4 ? 4 : step) / totalSteps) * 100}%` }}
        />
      </div>

      {/* Top Header */}
      <header className="w-full px-8 py-6 flex justify-between items-center relative z-20 mt-1">
        <div className="flex items-center gap-2">
          <Eye className="text-cs-cyan" size={28} />
          <span className="text-white font-bold text-2xl font-space-grotesk tracking-tight">
            CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
          </span>
        </div>
        <div className="text-xs font-bold text-cs-text-secondary uppercase tracking-widest bg-[#151B2B] border border-cs-border px-4 py-2 rounded-lg shadow-inner">
          Step {step} of {totalSteps}
        </div>
      </header>

      {/* Ambient Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[10%] left-[10%] w-[600px] h-[600px] bg-cs-cyan/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-cs-violet/5 blur-[150px] rounded-full" />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center px-4 py-8 relative z-10 w-full max-w-2xl mx-auto overflow-y-auto">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: Welcome Screen */}
          {step === 1 && (
            <motion.div key="step1" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="w-full flex flex-col items-center mt-4">
              <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text gradient-bg mb-4 font-space-grotesk text-center tracking-tight leading-tight">
                Let's build your credit profile, Raj
              </h1>
              <p className="text-cs-text-secondary text-center mb-12 max-w-md leading-relaxed">
                We'll analyze your financial history and generate your personalized credit score. The whole process takes about 2 minutes.
              </p>

              <div className="glass-card-elevated w-full p-8 md:p-10 rounded-[32px] border border-cs-border shadow-card mb-10 bg-[#0B0F19]/80">
                <div className="flex flex-col gap-10 relative">
                  {/* Vertical Line */}
                  <div className="absolute left-[27px] top-10 bottom-10 w-0.5 bg-[#1A2235]" />
                  
                  {[
                    { num: 1, title: 'Upload Documents', desc: 'UPI statements, utility bills, earnings data', time: '30 sec' },
                    { num: 2, title: 'AI Analysis', desc: 'Our ML model processes your data securely', time: '1-2 min' },
                    { num: 3, title: 'Get Your Score', desc: 'View your score and improvement tips', time: 'Instant' }
                  ].map((s, i) => (
                    <div key={i} className="flex gap-6 relative z-10 items-start">
                      <div className="w-14 h-14 rounded-full bg-[#151B2B] border border-cs-border flex items-center justify-center font-bold text-white shadow-inner shrink-0 text-xl font-space-grotesk">
                        {s.num}
                      </div>
                      <div className="flex flex-col pt-1.5">
                        <div className="flex items-center gap-3 mb-1.5">
                          <h3 className="text-white font-bold text-lg">{s.title}</h3>
                          <span className="text-[10px] text-cs-text-muted uppercase tracking-widest font-bold bg-[#111827] px-2.5 py-1 rounded-md border border-cs-border shadow-sm">
                            {s.time}
                          </span>
                        </div>
                        <p className="text-sm text-cs-text-secondary">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => setStep(2)} className="w-full max-w-[300px] gradient-bg text-white rounded-2xl h-14 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow text-lg">
                Let's Get Started <ArrowRight size={20} />
              </button>
            </motion.div>
          )}

          {/* STEP 2: Document Upload */}
          {step === 2 && (
            <motion.div key="step2" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="w-full flex flex-col">
              <h2 className="text-3xl font-bold text-white mb-3 font-space-grotesk tracking-tight text-center">Upload your financial records</h2>
              <p className="text-cs-text-secondary text-center mb-10 px-4">
                Upload at least one document to generate your credit score. More documents = more accurate score.
              </p>

              <div className="flex flex-col gap-5 mb-8">
                {/* ZONE 1 */}
                <label 
                  onDragOver={(e) => { e.preventDefault(); setDrag1(true); }}
                  onDragLeave={() => setDrag1(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag1(false); if(e.dataTransfer.files[0]) setZone1File(e.dataTransfer.files[0]); }}
                  className={`glass-card p-6 rounded-2xl border-2 border-dashed flex flex-col items-center text-center cursor-pointer transition-all ${
                    drag1 ? 'border-cs-cyan bg-cs-cyan/5 shadow-glow-cyan' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'
                  }`}
                >
                  <input type="file" className="hidden" accept=".csv,.xlsx" onChange={(e) => e.target.files && setZone1File(e.target.files[0])} />
                  {!zone1File ? (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-cs-cyan/10 flex items-center justify-center mb-4 text-cs-cyan shadow-[0_0_15px_rgba(6,182,212,0.2)] border border-cs-cyan/20">
                        <Upload size={24} />
                      </div>
                      <h3 className="text-white font-bold mb-1.5 text-lg">UPI Transaction Statement</h3>
                      <p className="text-sm text-cs-text-secondary mb-4">Drag & drop your CSV export from PhonePe, GPay, Paytm, or bank</p>
                      <div className="text-[10px] text-cs-text-muted uppercase tracking-widest font-bold bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border shadow-inner">.csv, .xlsx — Max 10MB</div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between w-full px-2 py-1">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-cs-green/10 flex items-center justify-center text-cs-green border border-cs-green/20 shadow-glow-green">
                          <CheckCircle2 size={24} />
                        </div>
                        <div className="text-left">
                          <div className="text-white font-bold text-sm truncate max-w-[200px] mb-0.5">{zone1File.name}</div>
                          <div className="text-xs text-cs-text-muted font-medium uppercase tracking-wider">{(zone1File.size / 1024).toFixed(1)} KB</div>
                        </div>
                      </div>
                      <button onClick={(e) => { e.preventDefault(); setZone1File(null); }} className="text-cs-text-muted hover:text-cs-red transition-colors p-2 bg-[#151B2B] rounded-lg border border-cs-border">
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </label>

                {/* ZONE 2 */}
                <label 
                  onDragOver={(e) => { e.preventDefault(); setDrag2(true); }}
                  onDragLeave={() => setDrag2(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag2(false); if(e.dataTransfer.files) setZone2Files([...zone2Files, ...Array.from(e.dataTransfer.files)]); }}
                  className={`glass-card p-6 rounded-2xl border-2 border-dashed flex flex-col items-center text-center cursor-pointer transition-all ${
                    drag2 ? 'border-cs-violet bg-cs-violet/5 shadow-[0_0_15px_rgba(124,58,237,0.15)]' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'
                  }`}
                >
                  <input type="file" multiple className="hidden" accept=".pdf" onChange={(e) => e.target.files && setZone2Files([...zone2Files, ...Array.from(e.target.files)])} />
                  {zone2Files.length === 0 ? (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-cs-violet/10 flex items-center justify-center mb-4 text-cs-violet-light shadow-[0_0_15px_rgba(124,58,237,0.2)] border border-cs-violet/20">
                        <FileText size={24} />
                      </div>
                      <h3 className="text-white font-bold mb-1.5 text-lg">Utility Bill (PDF)</h3>
                      <p className="text-sm text-cs-text-secondary mb-4">Electricity, water, or gas bills from last 6 months</p>
                      <div className="text-[10px] text-cs-text-muted uppercase tracking-widest font-bold bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border shadow-inner">.pdf — Max 10MB — Multiple allowed</div>
                    </>
                  ) : (
                    <div className="w-full flex flex-col gap-3">
                      <div className="text-sm font-bold text-white text-left mb-1 uppercase tracking-wider">Uploaded Utilities ({zone2Files.length})</div>
                      {zone2Files.map((f, i) => (
                        <div key={i} className="flex items-center justify-between bg-[#151B2B] rounded-xl p-3 border border-cs-border shadow-sm">
                          <div className="flex items-center gap-3">
                            <CheckCircle2 size={18} className="text-cs-green" />
                            <span className="text-sm font-semibold text-cs-text-secondary truncate max-w-[200px]">{f.name}</span>
                          </div>
                          <button onClick={(e) => { e.preventDefault(); setZone2Files(zone2Files.filter((_, idx) => idx !== i)); }} className="text-cs-text-muted hover:text-cs-red p-1">
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                      <div className="mt-2 text-cs-cyan text-sm font-bold hover:underline self-start">+ Add another bill</div>
                    </div>
                  )}
                </label>

                {/* ZONE 3 */}
                <label 
                  onDragOver={(e) => { e.preventDefault(); setDrag3(true); }}
                  onDragLeave={() => setDrag3(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag3(false); if(e.dataTransfer.files[0]) setZone3File(e.dataTransfer.files[0]); }}
                  className={`glass-card p-6 rounded-2xl border-2 border-dashed flex flex-col items-center text-center cursor-pointer transition-all ${
                    drag3 ? 'border-cs-amber bg-cs-amber/5 shadow-[0_0_15px_rgba(245,158,11,0.15)]' : 'border-cs-border hover:border-cs-text-muted/60 bg-[#111827]/40'
                  }`}
                >
                  <input type="file" className="hidden" accept=".csv,.pdf" onChange={(e) => e.target.files && setZone3File(e.target.files[0])} />
                  {!zone3File ? (
                    <>
                      <div className="w-14 h-14 rounded-2xl bg-cs-amber/10 flex items-center justify-center mb-4 text-cs-amber shadow-[0_0_15px_rgba(245,158,11,0.2)] border border-cs-amber/20">
                        <Zap size={24} />
                      </div>
                      <h3 className="text-white font-bold mb-1.5 text-lg">Gig Platform Earnings</h3>
                      <p className="text-sm text-cs-text-secondary mb-4">Download your earnings export from Swiggy, Zomato, Ola, Uber, Dunzo etc.</p>
                      <div className="text-[10px] text-cs-text-muted uppercase tracking-widest font-bold bg-[#151B2B] px-3 py-1.5 rounded-md border border-cs-border shadow-inner">.csv, .pdf — Max 10MB</div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between w-full px-2 py-1">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-cs-green/10 flex items-center justify-center text-cs-green border border-cs-green/20 shadow-glow-green">
                          <CheckCircle2 size={24} />
                        </div>
                        <div className="text-left">
                          <div className="text-white font-bold text-sm truncate max-w-[200px] mb-0.5">{zone3File.name}</div>
                          <div className="text-xs text-cs-text-muted font-medium uppercase tracking-wider">{(zone3File.size / 1024).toFixed(1)} KB</div>
                        </div>
                      </div>
                      <button onClick={(e) => { e.preventDefault(); setZone3File(null); }} className="text-cs-text-muted hover:text-cs-red transition-colors p-2 bg-[#151B2B] rounded-lg border border-cs-border">
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </label>
              </div>

              <div className="glass-card bg-cs-amber/5 border-cs-amber/20 p-5 rounded-2xl flex items-start gap-4 mb-10 shadow-sm">
                <ShieldCheck className="text-cs-amber shrink-0 mt-0.5" size={24} />
                <p className="text-sm text-cs-amber/90 leading-relaxed font-semibold">
                  Your documents are encrypted in transit and at rest. We never share your data with third parties.
                </p>
              </div>

              <div className="flex flex-col items-center gap-5 w-full max-w-sm mx-auto">
                <button 
                  disabled={!hasFiles}
                  onClick={() => setStep(3)} 
                  className="w-full gradient-bg text-white rounded-2xl h-14 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-all disabled:opacity-50 disabled:grayscale disabled:hover:shadow-none text-lg"
                >
                  Analyze My Documents <ArrowRight size={20} />
                </button>
                
                <button onClick={() => setStep(3)} className="text-sm font-semibold text-cs-text-muted hover:text-white transition-colors flex flex-col items-center group">
                  <span className="mb-1">Skip for now</span>
                  <span className="text-[10px] text-cs-red/90 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest font-bold">Skip will limit score accuracy</span>
                </button>
              </div>

            </motion.div>
          )}

          {/* STEP 3: Processing */}
          {step === 3 && (
            <motion.div key="step3" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="w-full flex flex-col items-center mt-8">
              
              <div className="relative w-64 h-64 flex items-center justify-center mb-12">
                {/* Rotating Border */}
                <div className="absolute inset-0 rounded-full border-[3px] border-cs-border border-t-cs-cyan border-r-cs-violet animate-[spin_3s_linear_infinite] shadow-glow-cyan" />
                <div className="absolute inset-5 rounded-full border border-cs-border border-b-cs-cyan/60 animate-[spin_5s_linear_infinite_reverse]" />
                <div className="absolute inset-8 rounded-full border-2 border-dashed border-cs-border/50 animate-[spin_10s_linear_infinite]" />
                
                <AIOrb />

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none mt-2">
                  <span className="text-4xl font-black text-white font-space-grotesk tracking-tighter drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                    {Math.round(progress)}<span className="text-cs-cyan text-2xl">%</span>
                  </span>
                </div>
              </div>

              <div className="h-12 flex items-center justify-center mb-10">
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={msgIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-xl md:text-2xl font-bold text-white font-space-grotesk tracking-tight text-center"
                  >
                    {messages[msgIdx]}
                  </motion.h2>
                </AnimatePresence>
              </div>
              
              <div className="glass-card-elevated w-full max-w-md p-8 rounded-3xl border border-cs-border shadow-card relative overflow-hidden bg-[#0B0F19]/90">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-[#151B2B]">
                  <div className="h-full bg-cs-cyan shadow-glow-cyan transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
                </div>
                <h3 className="text-xs font-bold text-cs-text-secondary mb-6 uppercase tracking-widest">What's happening?</h3>
                
                <div className="flex flex-col gap-6">
                  {[
                    { label: 'Documents uploaded securely', pct: 0 },
                    { label: 'Extracting income patterns', pct: 25 },
                    { label: 'Running credit model', pct: 60 },
                    { label: 'Building your report', pct: 85 }
                  ].map((item, i) => {
                    const isDone = progress >= item.pct + 10;
                    const isActive = progress >= item.pct && progress < item.pct + 10;
                    
                    return (
                      <div key={i} className={`flex items-center gap-5 transition-all duration-500 ${isDone ? 'text-white' : isActive ? 'text-cs-cyan' : 'text-cs-text-muted'}`}>
                        {isDone ? (
                          <div className="w-7 h-7 rounded-full bg-cs-green/20 text-cs-green flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.3)] border border-cs-green/30">
                            <Check size={16} strokeWidth={3} />
                          </div>
                        ) : isActive ? (
                          <div className="w-7 h-7 rounded-full border-[3px] border-cs-cyan border-t-transparent animate-spin shrink-0 shadow-glow-cyan" />
                        ) : (
                          <div className="w-7 h-7 rounded-full border-[3px] border-[#1A2235] shrink-0" />
                        )}
                        <span className={`text-[15px] font-medium ${isDone ? 'opacity-100' : isActive ? 'opacity-100 font-bold' : 'opacity-50'}`}>
                          {item.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <p className="text-cs-text-muted text-sm mt-8 font-medium">This usually takes 1–2 minutes</p>
            </motion.div>
          )}

          {/* STEP 4: Score Ready */}
          {step === 4 && (
            <motion.div key="step4" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="w-full flex flex-col items-center mt-4">
              <ConfettiBurst />

              <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text gradient-bg mb-12 font-space-grotesk tracking-tight text-center relative z-10 leading-tight">
                Your CreditSight+ Score is ready!
              </h2>

              <div className="relative w-full max-w-sm flex flex-col items-center mb-10 z-10">
                <div className="absolute w-[380px] h-[380px] rounded-full border border-cs-cyan/20 shadow-glow-cyan animate-pulse-glow pointer-events-none" />
                <ScoreGauge score={742} size="xl" animated={true} showLabel={true} showDelta={false} />
                
                <div className="mt-10">
                  <RiskBadge tier="low" />
                </div>
              </div>

              <div className="glass-card-elevated w-full p-6 text-center rounded-[20px] border border-cs-green/30 bg-cs-green/10 shadow-[0_0_30px_rgba(16,185,129,0.1)] mb-12 z-10">
                <p className="text-cs-green-light font-bold text-lg tracking-wide">
                  Excellent! You qualify for competitive loan rates.
                </p>
              </div>

              <div className="flex flex-col w-full max-w-sm gap-4 relative z-10">
                <Link href="/dashboard" className="w-full gradient-bg text-white rounded-2xl h-14 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow text-lg">
                  View My Full Dashboard <ArrowRight size={20} />
                </Link>
                <button className="w-full glass-card border border-cs-border text-white rounded-2xl h-14 font-semibold flex items-center justify-center hover:bg-[#111827] transition-colors">
                  See Improvement Tips <ArrowRight size={18} className="ml-2 opacity-70" />
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
