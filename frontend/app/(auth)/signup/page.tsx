'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, ArrowLeft, ArrowRight, User, Mail, Lock, 
  Calendar, Phone, MapPin, CreditCard, 
  Truck, Briefcase, Store, Shield, EyeOff, Check
} from 'lucide-react';

import { authApi } from '@/lib/api/auth';
import { useAuth } from '@/lib/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('gig');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignup = async () => {
    try {
      setIsLoading(true);
      setError(null);
      await authApi.signup({
        email,
        password,
        role: 'applicant'
      });
      // Optionally auto login or redirect to login
      router.push('/login');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed');
      setIsLoading(false);
    }
  };

  const getStrength = (pass: string) => {
    if (!pass) return 0;
    if (pass.length < 6) return 1;
    if (pass.length < 8) return 2;
    if (!/\d/.test(pass)) return 3;
    return 4;
  };

  const str = getStrength(password);
  const strengthColors = ['bg-[#151B2B]', 'bg-cs-red shadow-[0_0_8px_#EF4444]', 'bg-cs-amber shadow-[0_0_8px_#F59E0B]', 'bg-cs-cyan shadow-[0_0_8px_#06B6D4]', 'bg-cs-green shadow-[0_0_8px_#10B981]'];
  
  const slideVariants = {
    initial: { x: 40, opacity: 0 },
    enter: { x: 0, opacity: 1, transition: { duration: 0.4, ease: 'easeOut' } },
    exit: { x: -40, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }
  };

  const steps = [
    { num: 1, label: 'Account' },
    { num: 2, label: 'Profile' },
    { num: 3, label: 'Employment' }
  ];

  const employmentTypes = [
    { id: 'gig', title: 'Gig Worker', desc: 'Delivery, rides, freelance tasks', icon: Truck },
    { id: 'informal', title: 'Informal Earner', desc: 'Daily wages, small trades, hawkers', icon: Briefcase },
    { id: 'merchant', title: 'Small Merchant', desc: 'Kirana shops, street vendors, micro-business', icon: Store }
  ];

  return (
    <div className="min-h-screen bg-cs-bg dot-grid-bg flex overflow-hidden selection:bg-cs-cyan selection:text-cs-bg font-inter relative">
      <div className="w-full lg:w-[55%] flex flex-col relative z-10 px-8 py-8 lg:px-16 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Eye className="text-cs-cyan" size={24} />
            <span className="text-white font-bold text-xl font-space-grotesk tracking-tight">
              CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
            </span>
          </Link>
          <Link href="/login" className="flex items-center gap-2 text-cs-text-secondary hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft size={16} /> Back to login
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          {/* Step Indicator */}
          <div className="flex items-center justify-between mb-10 relative px-2">
            <div className="absolute top-4 left-6 right-6 h-[2px] bg-[#151B2B] -z-10" />
            <div className="absolute top-4 left-6 h-[2px] bg-cs-cyan -z-10 transition-all duration-500 shadow-glow-cyan" style={{ width: `calc(${((step - 1) / 2) * 100}% - 24px)` }} />
            
            {steps.map((s) => (
              <div key={s.num} className="flex flex-col items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  step >= s.num ? 'gradient-bg text-white shadow-glow-cyan border border-white/20' : 'bg-[#0D1117] border border-cs-border text-cs-text-muted'
                }`}>
                  {step > s.num ? <Check size={14} strokeWidth={3} /> : s.num}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${
                  step >= s.num ? 'text-white' : 'text-cs-text-muted'
                }`}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          <div className="relative min-h-[460px]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  variants={slideVariants}
                  initial="initial"
                  animate="enter"
                  exit="exit"
                  className="glass-card-elevated p-8 rounded-[24px] border border-cs-border shadow-card"
                >
                  <h2 className="text-2xl font-bold text-white mb-6 font-space-grotesk tracking-tight">Create your account</h2>
                  <div className="flex flex-col gap-4">
                    <div className="relative">
                      <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none" />
                    </div>
                    <div className="relative">
                      <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none" />
                    </div>
                    <div>
                      <div className="relative">
                        <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                        <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-12 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 tracking-wider outline-none" />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-cs-text-muted hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {/* Strength indicator */}
                      <div className="flex gap-1.5 mt-3">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${str >= i ? strengthColors[str] : 'bg-[#151B2B]'}`} />
                        ))}
                      </div>
                    </div>
                    <div className="relative mt-1">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type={showConfirmPassword ? "text" : "password"} placeholder="Confirm Password" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-12 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 tracking-wider outline-none" />
                      <button 
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-cs-text-muted hover:text-white transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    
                    <div className="flex items-start gap-3 mt-3 cursor-pointer group" onClick={() => setAgreed(!agreed)}>
                      <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center transition-colors border ${agreed ? 'bg-cs-cyan border-cs-cyan text-cs-bg' : 'border-cs-border group-hover:border-cs-cyan'}`}>
                        {agreed && <Check size={12} strokeWidth={4} />}
                      </div>
                      <span className="text-xs text-cs-text-secondary leading-snug select-none flex-1">
                        I agree to the <span className="text-cs-cyan font-medium hover:underline">Terms of Service</span> and <span className="text-cs-cyan font-medium hover:underline">Privacy Policy</span>
                      </span>
                    </div>

                    <button onClick={() => setStep(2)} disabled={!email || !password || !name || !agreed} className="w-full gradient-bg text-white rounded-xl h-12 font-bold flex items-center justify-center gap-2 mt-4 hover:shadow-glow-cyan transition-shadow disabled:opacity-50 disabled:cursor-not-allowed">
                      Continue <ArrowRight size={18} />
                    </button>
                    {error && <p className="text-cs-red text-sm mt-2 text-center">{error}</p>}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  variants={slideVariants}
                  initial="initial"
                  animate="enter"
                  exit="exit"
                  className="glass-card-elevated p-8 rounded-[24px] border border-cs-border shadow-card"
                >
                  <h2 className="text-2xl font-bold text-white mb-6 font-space-grotesk tracking-tight">Tell us about yourself</h2>
                  <div className="flex flex-col gap-4">
                    <div className="relative">
                      <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type="text" placeholder="Date of Birth (DD/MM/YYYY)" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none" />
                    </div>
                    
                    <div className="flex gap-3">
                      <div className="w-20 bg-[#151B2B] border border-cs-border rounded-xl h-12 flex items-center justify-center text-white text-sm font-semibold">
                        +91
                      </div>
                      <div className="relative flex-1">
                        <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                        <input type="tel" placeholder="Mobile Number" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none" />
                      </div>
                    </div>

                    <div className="relative">
                      <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type="text" placeholder="State / City" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none" />
                    </div>

                    <div className="relative mt-2">
                      <CreditCard size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                      <input type="text" placeholder="PAN Number (Optional)" className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 outline-none uppercase" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-cs-text-secondary bg-[#1A2235] px-2 py-1 rounded-md font-medium uppercase tracking-wide">for faster verification</span>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <button onClick={() => setStep(1)} className="glass-card border border-cs-border text-white rounded-xl h-12 font-semibold px-6 hover:bg-cs-surface-mid transition-colors flex items-center justify-center">
                        Back
                      </button>
                      <button onClick={() => setStep(3)} className="flex-1 gradient-bg text-white rounded-xl h-12 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow">
                        Continue <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  variants={slideVariants}
                  initial="initial"
                  animate="enter"
                  exit="exit"
                  className="glass-card-elevated p-8 rounded-[24px] border border-cs-border shadow-card"
                >
                  <h2 className="text-2xl font-bold text-white mb-6 font-space-grotesk tracking-tight">How do you earn your income?</h2>
                  <div className="flex flex-col gap-4">
                    
                    {employmentTypes.map((type) => {
                      const Icon = type.icon;
                      const selected = type.id === selectedType;
                      return (
                        <div 
                          key={type.id} 
                          onClick={() => setSelectedType(type.id)}
                          className={`glass-card p-4 rounded-xl cursor-pointer transition-all border ${
                          selected ? 'border-cs-cyan shadow-glow-cyan bg-cs-cyan/10' : 'border-cs-border hover:border-cs-text-secondary bg-[#111827]/50'
                        } flex items-center gap-5`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                            selected ? 'bg-cs-cyan/20 text-cs-cyan border-cs-cyan/30' : 'bg-[#151B2B] text-cs-text-muted border-cs-border'
                          }`}>
                            <Icon size={24} />
                          </div>
                          <div>
                            <div className={`font-bold mb-0.5 ${selected ? 'text-white' : 'text-cs-text-secondary'}`}>{type.title}</div>
                            <div className="text-[11px] text-cs-text-muted leading-snug">{type.desc}</div>
                          </div>
                        </div>
                      )
                    })}

                    <div className="flex gap-3 mt-6">
                      <button onClick={() => setStep(2)} className="glass-card border border-cs-border text-white rounded-xl h-12 font-semibold px-6 hover:bg-cs-surface-mid transition-colors flex items-center justify-center">
                        Back
                      </button>
                      <button onClick={handleSignup} disabled={isLoading} className="flex-1 gradient-bg text-white rounded-xl h-12 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow disabled:opacity-50">
                        {isLoading ? 'Creating...' : 'Create Account'} <ArrowRight size={18} />
                      </button>
                    </div>
                    {error && <p className="text-cs-red text-sm mt-2 text-center">{error}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="hidden lg:flex w-[45%] bg-[#0B0F19] relative items-center justify-center border-l border-cs-border p-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.08)_0%,transparent_60%)] pointer-events-none" />
        
        <div className="relative w-full max-w-sm flex flex-col items-center text-center z-10">
          <div className="w-56 h-56 relative mb-14 flex items-center justify-center">
            {/* Background rings */}
            <div className="absolute inset-0 border-[1.5px] border-cs-border/80 rounded-full" />
            <div className="absolute inset-6 border border-cs-border/50 rounded-full border-dashed animate-[spin_30s_linear_infinite]" />
            <div className="absolute inset-12 border border-cs-cyan/20 rounded-full" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
                className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center shadow-glow-cyan z-10 relative"
              >
                <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-pulse" />
                {step === 1 && <User size={32} className="text-white" />}
                {step === 2 && <MapPin size={32} className="text-white" />}
                {step === 3 && <Briefcase size={32} className="text-white" />}
              </motion.div>
            </AnimatePresence>

            {/* Orbiting elements */}
            <motion.div 
              className="absolute w-full h-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-cs-cyan shadow-[0_0_12px_#06B6D4]" />
            </motion.div>
            
            <motion.div 
              className="absolute w-[75%] h-[75%]"
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            >
              <div className="absolute bottom-0 left-0 w-3 h-3 rounded-full bg-cs-violet-light shadow-[0_0_12px_#8B5CF6]" />
            </motion.div>
          </div>

          <h3 className="text-2xl font-bold text-white font-space-grotesk mb-4 tracking-tight">
            Your data is encrypted and never sold
          </h3>
          <p className="text-cs-text-secondary text-sm mb-10 leading-relaxed">
            CreditSight+ uses bank-grade security to protect your personal information at every step.
          </p>

          <div className="flex gap-5">
            {[Lock, Shield, EyeOff].map((Icon, i) => (
              <div key={i} className="glass-card w-14 h-14 rounded-2xl flex items-center justify-center border border-cs-border bg-[#111827]/50 shadow-inner hover:border-cs-text-secondary transition-colors cursor-default">
                <Icon size={24} className="text-cs-text-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
