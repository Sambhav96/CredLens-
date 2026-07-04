'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, Activity, ShieldCheck, FileText } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-cs-bg flex flex-col items-center justify-center relative overflow-hidden text-white font-inter">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.05)_0%,transparent_50%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.05)_0%,transparent_70%)] rounded-full blur-[100px] pointer-events-none" />
      
      {/* Floating Cards */}
      <motion.div 
        animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }} 
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} 
        className="absolute top-1/4 left-1/4 glass-card p-5 rounded-2xl border border-cs-cyan/30 bg-cs-cyan/5 shadow-[0_0_30px_rgba(6,182,212,0.1)]"
      >
        <Activity className="text-cs-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" size={40} />
      </motion.div>
      <motion.div 
        animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }} 
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }} 
        className="absolute bottom-1/4 right-1/4 glass-card p-5 rounded-2xl border border-cs-violet/30 bg-cs-violet/5 shadow-[0_0_30px_rgba(124,58,237,0.1)]"
      >
        <ShieldCheck className="text-cs-violet drop-shadow-[0_0_8px_rgba(124,58,237,0.8)]" size={40} />
      </motion.div>
      <motion.div 
        animate={{ y: [0, -15, 0], rotate: [0, 10, 0] }} 
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }} 
        className="absolute top-1/3 right-1/4 glass-card p-5 rounded-2xl border border-cs-green/30 bg-cs-green/5 shadow-[0_0_30px_rgba(16,185,129,0.1)] hidden md:block"
      >
        <FileText className="text-cs-green drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" size={40} />
      </motion.div>

      {/* Main Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ type: 'spring', damping: 15 }} 
        className="relative z-10 flex flex-col items-center text-center max-w-lg px-6"
      >
        <motion.h1 
          initial={{ y: -50 }} 
          animate={{ y: 0 }} 
          transition={{ type: 'spring', bounce: 0.6 }} 
          className="text-[150px] md:text-[200px] leading-none font-black font-space-grotesk tracking-tighter gradient-text drop-shadow-[0_0_40px_rgba(6,182,212,0.3)]"
        >
          404
        </motion.h1>
        <h2 className="text-3xl md:text-4xl font-bold text-white mt-4 font-space-grotesk tracking-tight drop-shadow-md">Page not found</h2>
        <p className="text-cs-text-secondary mt-4 text-sm md:text-base font-medium max-w-sm leading-relaxed">
          The page you're looking for doesn't exist or has been moved to a different universe.
        </p>
        
        <div className="flex items-center justify-center gap-4 mt-10 w-full sm:w-auto flex-col sm:flex-row">
          <button 
            onClick={() => router.back()} 
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-cs-border bg-[#0B0F19] hover:bg-[#111827] text-white text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-inner"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link 
            href="/" 
            className="w-full sm:w-auto gradient-bg px-8 py-3.5 rounded-xl text-white text-xs font-bold uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center justify-center gap-2"
          >
            <Home size={16} /> Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
