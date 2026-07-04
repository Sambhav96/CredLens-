'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ArrowLeft, Key, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [isSent, setIsSent] = useState(false);
  const [email, setEmail] = useState('');
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSent && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isSent, countdown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setIsSent(true);
  };

  return (
    <div className="min-h-screen bg-cs-bg dot-grid-bg flex flex-col selection:bg-cs-cyan selection:text-cs-bg font-inter relative px-6 py-8">
      {/* Ambient Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[50%] -translate-x-1/2 w-[800px] h-[800px] bg-cs-cyan/8 blur-[160px] rounded-full" />
      </div>

      <div className="relative z-10 container mx-auto flex flex-col items-center">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 cursor-pointer mb-12">
            <Eye className="text-cs-cyan" size={24} />
            <span className="text-white font-bold text-xl font-space-grotesk tracking-tight">
              CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
            </span>
          </Link>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-card-elevated w-full max-w-md p-8 md:p-10 rounded-[24px] border border-cs-border shadow-card mt-10"
        >
          <div className="mb-8">
            <Link href="/login" className="flex items-center gap-2 text-cs-text-secondary hover:text-white transition-colors text-sm font-medium w-fit">
              <ArrowLeft size={16} /> Back to login
            </Link>
          </div>

          <AnimatePresence mode="wait">
            {!isSent ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 rounded-[20px] bg-cs-cyan/10 border border-cs-cyan/20 flex items-center justify-center mb-6 shadow-glow-cyan">
                  <Key size={32} className="text-cs-cyan" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-3 font-space-grotesk tracking-tight">Reset your password</h2>
                <p className="text-cs-text-secondary text-sm mb-8 leading-relaxed px-4">
                  Enter your email address and we'll send you a link to reset your password securely.
                </p>

                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-cs-text-muted" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com" 
                      className="w-full bg-[#151B2B] border border-cs-border rounded-xl h-12 pl-11 pr-4 text-white text-sm focus:outline-none focus:border-cs-cyan focus:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all placeholder:text-cs-text-muted/70"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full gradient-bg text-white rounded-xl h-12 font-bold flex items-center justify-center gap-2 hover:shadow-glow-cyan transition-shadow mt-2"
                  >
                    Send Reset Link <ArrowRight size={18} />
                  </button>
                </form>

                <p className="text-center text-sm text-cs-text-secondary mt-8">
                  Remember your password?{' '}
                  <Link href="/login" className="text-cs-cyan font-bold hover:underline">
                    Sign in
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center text-center"
              >
                <motion.div 
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="w-16 h-16 rounded-[20px] bg-cs-green/10 border border-cs-green/20 flex items-center justify-center mb-6 shadow-glow-green"
                >
                  <CheckCircle2 size={32} className="text-cs-green" />
                </motion.div>
                <h3 className="text-2xl font-bold text-white mb-3 font-space-grotesk tracking-tight">Check your inbox</h3>
                <p className="text-cs-text-secondary text-sm mb-8 leading-relaxed">
                  We've sent a password reset link to <span className="text-white font-semibold">{email}</span>. Check your spam folder if you don't see it.
                </p>

                <button 
                  disabled={countdown > 0}
                  onClick={() => setCountdown(60)}
                  className="w-full glass-card border border-cs-border text-white rounded-xl h-12 font-semibold hover:bg-cs-surface-mid transition-colors disabled:opacity-50 disabled:hover:bg-[#0D1117]"
                >
                  {countdown > 0 ? `Resend email in ${countdown}s` : 'Resend email'}
                </button>

                <Link href="/login" className="text-cs-text-secondary hover:text-white text-sm font-semibold mt-8 transition-colors">
                  Back to login
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
