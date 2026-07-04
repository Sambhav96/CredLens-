'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, EyeOff, ArrowLeft, Mail, Lock, 
  AlertCircle, ArrowRight, CreditCard, Shield, Activity
} from 'lucide-react';
import ScoreGauge from '@/components/ui/ScoreGauge';

import { authApi } from '@/lib/api/auth';
import { useAuth } from '@/lib/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Applicant' | 'Loan Officer' | 'Admin'>('Applicant');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const data = await authApi.login(email, password);
      await login(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password');
      setIsLoading(false);
    }
  };

  const getSubtitle = () => {
    if (role === 'Applicant') return 'Check your score and unlock financial access';
    if (role === 'Loan Officer') return 'Manage applications and portfolio analytics';
    return 'Manage platform settings and users';
  };

  return (
    <div className="min-h-screen bg-cs-bg dot-grid-bg flex overflow-hidden selection:bg-cs-cyan selection:text-cs-bg font-inter relative">
      {/* Left Ambient Glow */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-cs-cyan/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-cs-violet/10 blur-[120px] rounded-full" />
      </div>

      {/* Left Panel (55%) */}
      <div className="w-full lg:w-[55%] flex flex-col relative z-10 px-8 py-8 lg:px-16 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-auto">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <Eye className="text-cs-cyan" size={24} />
            <span className="text-white font-bold text-xl font-space-grotesk tracking-tight">
              CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
            </span>
          </Link>
          <Link href="/" className="flex items-center gap-2 text-cs-text-secondary hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft size={16} /> Back to home
          </Link>
        </div>

        {/* Login Form Container */}
        <div className="w-full max-w-md mx-auto my-12">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="glass-card-elevated p-8 rounded-[24px] border border-cs-border shadow-card"
          >
            <h2 className="text-2xl font-bold text-white mb-2 font-space-grotesk tracking-tight">Welcome back</h2>
            <p className="text-cs-text-secondary text-sm mb-6">{getSubtitle()}</p>

            {/* Role Tabs */}
            <div className="flex p-1 bg-[#111827] rounded-xl border border-cs-border/50 mb-6">
              {['Applicant', 'Loan Officer', 'Admin'].map((t) => (
                <button
                  key={t}
                  onClick={() => setRole(t as any)}
                  className={`flex-1 py-2 text-[11px] font-bold tracking-wide uppercase rounded-lg transition-all ${
                    role === t 
                      ? 'gradient-bg text-white shadow-glow-cyan' 
                      : 'text-cs-text-secondary hover:text-white hover:bg-cs-surface-high'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Error State */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-cs-red/10 border border-cs-red/20 text-cs-red px-4 py-3 rounded-xl flex items-center gap-3 mb-6">
                    <AlertCircle size={18} />
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com" 
                  className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:outline-none focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70"
                />
              </div>

              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••" 
                  className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-12 text-white text-sm focus:outline-none focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70 tracking-wider"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-cs-text-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-cs-cyan text-sm font-semibold hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full gradient-bg text-white rounded-xl h-12 font-semibold flex items-center justify-center gap-2 mt-2 hover:shadow-glow-cyan transition-shadow disabled:opacity-70 disabled:hover:shadow-none"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-cs-border" />
              <span className="text-[10px] text-cs-text-muted uppercase tracking-[0.2em] font-bold">or continue with</span>
              <div className="flex-1 h-px bg-cs-border" />
            </div>

            <button className="w-full glass-card h-12 rounded-xl flex items-center justify-center gap-3 text-white text-sm font-medium hover:bg-cs-surface-mid transition-colors border border-cs-border">
              <svg viewBox="0 0 24 24" className="w-5 h-5">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-sm text-cs-text-secondary mt-8">
              Don't have an account?{' '}
              <Link href="/signup" className="text-cs-cyan font-bold hover:underline">
                Sign up
              </Link>
            </p>
          </motion.div>
        </div>
        <div className="mt-auto" />
      </div>

      {/* Right Panel (45%) */}
      <div className="hidden lg:flex w-[45%] bg-[#0B0F19] relative items-center justify-center border-l border-cs-border p-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="relative w-full max-w-md flex flex-col items-center z-10">
          
          <div className="relative w-full flex justify-center h-[380px] items-center mb-10">
            <div className="absolute w-[320px] h-[320px] rounded-full border border-cs-cyan/20 shadow-glow-cyan animate-pulse-glow" />
            <ScoreGauge score={742} size="lg" animated={true} showLabel={true} showDelta={true} delta={72} />

            {/* Floating Cards */}
            <motion.div 
              className="absolute top-[10%] -left-[10%]"
              animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="glass-card p-4 rounded-2xl border border-cs-border/50 shadow-card">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded bg-cs-violet/20 flex items-center justify-center border border-cs-violet/30">
                    <Activity size={12} className="text-cs-violet-light" />
                  </div>
                  <span className="text-[10px] text-cs-text-secondary font-medium">Income Stability</span>
                </div>
                <div className="text-lg font-bold text-white">High</div>
              </div>
            </motion.div>

            <motion.div 
              className="absolute bottom-[15%] -right-[15%]"
              animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              <div className="glass-card p-4 rounded-2xl border border-cs-border/50 flex flex-col gap-2 shadow-card">
                <div className="text-[10px] text-cs-text-secondary font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-cs-cyan animate-pulse" />
                  Model Confidence
                </div>
                <div className="flex items-end gap-3">
                  <div className="w-24 h-1.5 bg-[#151B2B] rounded-full overflow-hidden mb-1">
                    <div className="h-full bg-cs-cyan rounded-full w-[92%] shadow-[0_0_8px_#06B6D4]" />
                  </div>
                  <div className="text-xl font-bold text-white leading-none">92%</div>
                </div>
              </div>
            </motion.div>
          </div>

          <h3 className="text-2xl font-bold text-white font-space-grotesk text-center mb-8 tracking-tight">
            Join 10,000+ users who've improved their credit score
          </h3>

          <div className="flex flex-col gap-3 w-full">
            {[
              { name: 'Raj Kumar', initial: 'R', pts: 142 },
              { name: 'Priya S.', initial: 'P', pts: 85 },
              { name: 'Amit P.', initial: 'A', pts: 110 }
            ].map((t, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="glass-card rounded-full p-2 pr-5 flex items-center gap-4 border border-cs-border/50 bg-[#111827]/40 hover:bg-[#151B2B] transition-colors"
              >
                <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-sm font-bold text-white shadow-glow-cyan border border-white/10 shrink-0">
                  {t.initial}
                </div>
                <div className="flex-1 flex justify-between items-center">
                  <span className="text-sm font-medium text-white">{t.name}</span>
                  <span className="text-xs font-semibold text-cs-green flex items-center gap-1">
                    +{t.pts} points
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
