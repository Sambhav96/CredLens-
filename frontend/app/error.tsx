'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { AlertOctagon, RotateCcw, Home, ChevronDown, ChevronUp } from 'lucide-react';

export default function ErrorBoundaryPage({ 
  error, 
  reset 
}: { 
  error: Error & { digest?: string }, 
  reset: () => void 
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-cs-bg flex flex-col items-center justify-center relative overflow-hidden text-white font-inter p-6">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(ellipse_at_center,rgba(239,68,68,0.08)_0%,transparent_70%)] rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="relative z-10 glass-card-elevated p-8 md:p-12 rounded-[32px] border border-cs-red/20 shadow-[0_0_80px_rgba(239,68,68,0.1)] flex flex-col items-center text-center max-w-2xl w-full bg-[#080C14]/90"
      >
        
        <div className="w-24 h-24 rounded-full bg-cs-red/10 border border-cs-red/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
          <AlertOctagon size={48} className="text-cs-red drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold text-white font-space-grotesk tracking-tight mb-3">Something went wrong</h2>
        <p className="text-cs-text-secondary text-sm md:text-base font-medium mb-10 max-w-md">
          {process.env.NODE_ENV === 'development' 
            ? error.message 
            : "We encountered an unexpected error while processing your request. Our team has been notified."}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 w-full">
          <button 
            onClick={reset} 
            className="w-full sm:w-auto bg-gradient-to-r from-cs-red to-rose-600 hover:from-rose-600 hover:to-cs-red text-white px-8 py-3.5 rounded-xl font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)] flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} /> Try Again
          </button>
          <Link 
            href="/" 
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-cs-border bg-[#0B0F19] hover:bg-[#111827] text-white text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-inner"
          >
            <Home size={16} /> Go Home
          </Link>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <div className="w-full text-left mt-4 border-t border-cs-border/50 pt-6">
            <button 
              onClick={() => setShowDetails(!showDetails)} 
              className="flex items-center gap-2 text-xs font-bold text-cs-text-muted hover:text-white uppercase tracking-widest transition-colors mx-auto"
            >
              {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />} Error Details (Dev Only)
            </button>
            <AnimatePresence>
              {showDetails && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }} 
                  animate={{ height: 'auto', opacity: 1 }} 
                  exit={{ height: 0, opacity: 0 }} 
                  className="overflow-hidden mt-6"
                >
                  <div className="bg-[#0B0F19] border border-cs-border rounded-xl p-5 overflow-x-auto shadow-inner text-left">
                    <p className="text-cs-red font-mono text-sm font-bold mb-3 border-b border-cs-border/50 pb-3">{error.message}</p>
                    <pre className="text-cs-text-muted font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words">
                      {error.stack}
                    </pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

      </motion.div>
    </div>
  );
}
