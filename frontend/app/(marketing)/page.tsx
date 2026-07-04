'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Eye, ChevronDown, ArrowRight, Brain, Database, Zap,
  Shield, Check, Lock, CreditCard, Activity, PieChart,
  LayoutDashboard, FileText, BarChart3, Settings,
  Twitter, Linkedin, Github
} from 'lucide-react';
import Link from 'next/link';
import ScoreGauge from '@/components/ui/ScoreGauge';

function Navbar() {
  const navLinks = ['Product', 'Solutions', 'Resources', 'Pricing', 'Company'];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-cs-surface/70 border-b border-cs-border h-16 flex items-center justify-between px-8"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 cursor-pointer">
        <Eye className="text-cs-cyan" size={24} />
        <span className="text-white font-bold text-xl font-space-grotesk tracking-tight">
          CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
        </span>
      </div>

      {/* Center Links */}
      <div className="hidden lg:flex items-center gap-8">
        {navLinks.map(link => (
          <div key={link} className="relative group cursor-pointer flex items-center gap-1.5 text-cs-text-secondary hover:text-cs-text-primary transition-colors text-sm font-medium">
            {link}
            <ChevronDown size={14} className="opacity-70 group-hover:opacity-100" />
            <motion.div
              className="absolute -bottom-1 left-0 right-0 h-0.5 bg-cs-cyan origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
            />
          </div>
        ))}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-6">
        <Link href="/login" className="text-cs-text-secondary hover:text-white text-sm font-medium transition-colors hidden md:block">
          Login
        </Link>
        <Link href="/signup" className="flex items-center gap-2 gradient-bg text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-[0_4px_14px_rgba(124,58,237,0.4)] hover:shadow-[0_6px_20px_rgba(124,58,237,0.6)] hover:-translate-y-0.5 transition-all duration-300">
          Book a Demo <ArrowRight size={16} />
        </Link>
      </div>
    </motion.nav>
  );
}

function HeroSection() {
  return (
    <section className="relative min-h-screen pt-32 pb-20 overflow-hidden dot-grid-bg flex items-center">
      {/* Ambient Glows */}
      <div className="absolute top-[10%] -left-[5%] w-[500px] h-[500px] bg-cs-cyan/15 blur-[200px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[5%] right-[0%] w-[600px] h-[600px] bg-cs-violet/15 blur-[250px] rounded-full pointer-events-none mix-blend-screen" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(8,12,20,0.8)_100%)] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 grid xl:grid-cols-2 gap-10 md:gap-16 items-center relative z-10">
        {/* Left Column */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.15 } }
          }}
          className="flex flex-col gap-8"
        >
          <motion.div variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
            <div className="backdrop-blur-md bg-white/5 px-4 py-1.5 inline-flex items-center gap-2 rounded-full border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
              <div className="w-2 h-2 rounded-full gradient-bg animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              <span className="text-cs-text-primary text-xs font-semibold tracking-wide">Trusted by 50+ Lenders</span>
            </div>
          </motion.div>

          <motion.h1 variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] font-space-grotesk tracking-tight">
            <span className="text-white block">AI-Powered</span>
            <span className="gradient-text block py-1">Credit Intelligence</span>
            <span className="text-white block">for the Underserved</span>
          </motion.h1>

          <motion.p variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="text-cs-text-secondary text-lg max-w-lg leading-relaxed">
            CreditSight+ uses alternative data and advanced AI models to evaluate real creditworthiness — unlocking financial access for millions.
          </motion.p>

          <motion.div variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="flex flex-wrap items-center gap-4 mt-2">
            <Link href="/signup" className="gradient-bg text-white px-7 py-3.5 rounded-full font-semibold shadow-[0_4px_14px_rgba(124,58,237,0.4)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(124,58,237,0.6)] transition-all duration-300 flex items-center gap-2">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <button className="backdrop-blur-xl bg-white/5 border border-white/10 text-white px-7 py-3.5 rounded-full font-medium hover:bg-white/10 hover:border-white/20 hover:-translate-y-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.2)] transition-all duration-300 flex items-center gap-2 group">
              See How It Works <span className="text-cs-cyan pl-1 group-hover:text-white transition-colors">▷</span>
            </button>
          </motion.div>

          <motion.div variants={{ hidden: { y: 30, opacity: 0 }, visible: { y: 0, opacity: 1 } }} className="flex flex-wrap items-center gap-6 mt-4">
            {[
              { label: 'AI/ML Models', icon: Brain },
              { label: 'Privacy-First', icon: Shield },
              { label: 'Bank-Grade Security', icon: Lock },
              { label: 'SOC 2 Type II', icon: Check }
            ].map((badge, i) => {
              const Icon = badge.icon;
              return (
                <div key={i} className="flex items-center gap-2">
                  <Icon size={14} className="text-cs-cyan" />
                  <span className="text-cs-text-muted text-xs font-semibold uppercase tracking-wider">{badge.label}</span>
                </div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Right Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative h-[450px] sm:h-[550px] md:h-[650px] w-full flex items-center justify-center lg:mt-0 mt-8 -translate-y-8 scale-[0.7] sm:scale-90 md:scale-100 origin-center"
        >
          {/* Background radial glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.2)_0%,rgba(124,58,237,0.1)_40%,transparent_70%)] pointer-events-none blur-3xl" />

          {/* Outer Glowing Ring */}
          <div className="absolute w-[380px] h-[380px] rounded-full border border-cs-cyan/40 shadow-[0_0_80px_rgba(6,182,212,0.5),inset_0_0_40px_rgba(6,182,212,0.2)] animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute w-[460px] h-[460px] rounded-full border border-cs-violet/20 border-dashed" style={{ animation: 'spin 30s linear infinite' }} />
          <div className="absolute w-[520px] h-[520px] rounded-full border border-cs-cyan/10 border-dashed" style={{ animation: 'spin 40s linear infinite reverse' }} />

          {/* Central Gauge */}
          <div className="relative z-10 bg-[#0B101A]/80 rounded-full p-6 backdrop-blur-2xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6),inset_0_0_30px_rgba(6,182,212,0.2)]">
            <ScoreGauge score={742} size="xl" animated={true} showLabel={true} showDelta={true} delta={72} />
          </div>

          {/* Floating Cards */}

          {/* 1. Payment Behaviour (TOP) */}
          <motion.div
            className="absolute top-[8%] left-[10%] z-20"
            animate={{ y: [0, -12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0 }}
          >
            <div className="backdrop-blur-xl bg-[#0D1117]/60 p-4 rounded-[24px] min-w-[180px] border border-white/10 hover:border-cs-cyan/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1.5 transition-all duration-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-cs-cyan/10 flex items-center justify-center border border-cs-cyan/20">
                  <CreditCard size={14} className="text-cs-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                </div>
                <span className="text-xs text-cs-text-secondary font-medium">Payment Behaviour</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">94%</div>
              <div className="text-[11px] text-cs-text-muted">On-time payments</div>
              <svg className="w-full h-10 mt-3" viewBox="0 0 100 20">
                <path d="M0,15 L15,12 L30,16 L45,8 L60,10 L80,4 L100,2" fill="none" stroke="#06B6D4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M0,15 L15,12 L30,16 L45,8 L60,10 L80,4 L100,2 L100,20 L0,20 Z" fill="url(#cyan-glow)" opacity="0.2" />
                <defs>
                  <linearGradient id="cyan-glow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="1" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </motion.div>

          {/* 2. Risk Level (TOP-RIGHT) */}
          <motion.div
            className="absolute top-[12%] right-[5%] z-20"
            animate={{ y: [0, -10, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          >
            <div className="backdrop-blur-xl bg-[#0D1117]/60 p-4 rounded-[24px] min-w-[180px] border border-white/10 hover:border-cs-cyan/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1.5 transition-all duration-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-cs-green/10 flex items-center justify-center border border-cs-green/20">
                  <Shield size={14} className="text-cs-green drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                </div>
                <span className="text-xs text-cs-text-secondary font-medium">Risk Level</span>
              </div>
              <div className="text-xl font-bold text-cs-green-light mb-1 drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]">Low Risk</div>
              <div className="text-[11px] text-cs-text-muted">Better than 78%<br />of population</div>
              <div className="flex items-end gap-1.5 h-10 mt-3">
                {[30, 45, 35, 60, 50, 80].map((h, i) => (
                  <div key={i} className="w-full bg-cs-cyan/20 rounded-t-sm" style={{ height: `${h}%` }} />
                ))}
                <div className="w-full bg-cs-green shadow-[0_0_8px_rgba(16,185,129,0.5)] rounded-t-sm" style={{ height: '100%' }} />
              </div>
            </div>
          </motion.div>

          {/* 3. Income Stability (LEFT) */}
          <motion.div
            className="absolute top-[45%] -left-[2%] z-20"
            animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            <div className="backdrop-blur-xl bg-[#0D1117]/60 p-4 rounded-[24px] min-w-[160px] border border-white/10 hover:border-cs-cyan/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1.5 transition-all duration-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-cs-violet/10 flex items-center justify-center border border-cs-violet/20">
                  <Activity size={14} className="text-cs-violet-light drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                </div>
                <span className="text-xs text-cs-text-secondary font-medium">Income Stability</span>
              </div>
              <div className="text-xl font-bold text-white mb-1">High</div>
              <div className="text-[11px] text-cs-text-muted">Consistent inflow</div>
              <div className="flex items-end gap-1.5 h-10 mt-3">
                {[40, 45, 40, 55, 50, 70, 65, 85].map((h, i) => (
                  <div key={i} className="w-full bg-cs-violet-light rounded-t-sm" style={{ height: `${h}%`, opacity: 0.4 + (i * 0.08) }} />
                ))}
              </div>
            </div>
          </motion.div>

          {/* 4. Utilization (BOTTOM-RIGHT) */}
          <motion.div
            className="absolute bottom-[20%] right-[0%] z-20"
            animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
          >
            <div className="backdrop-blur-xl bg-[#0D1117]/60 p-4 rounded-[24px] min-w-[170px] border border-white/10 hover:border-cs-cyan/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1.5 transition-all duration-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-cs-pink/10 flex items-center justify-center border border-cs-pink/20">
                  <PieChart size={14} className="text-cs-pink drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]" />
                </div>
                <span className="text-xs text-cs-text-secondary font-medium">Utilization</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">24%</div>
              <div className="text-[11px] text-cs-text-muted">Credit utilization</div>
              <svg className="w-full h-10 mt-3" viewBox="0 0 100 20">
                <path d="M0,18 L20,15 L40,16 L60,8 L80,10 L100,5" fill="none" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M0,18 L20,15 L40,16 L60,8 L80,10 L100,5 L100,20 L0,20 Z" fill="url(#pink-fade)" opacity="0.2" />
                <defs>
                  <linearGradient id="pink-fade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EC4899" stopOpacity="1" />
                    <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </motion.div>

          {/* 5. AI Model Confidence (BOTTOM) */}
          <motion.div
            className="absolute bottom-[2%] left-[55%] -translate-x-1/2 z-20"
            animate={{ y: [0, -8, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          >
            <div className="backdrop-blur-xl bg-[#0D1117]/60 p-4 rounded-[24px] min-w-[240px] flex items-center gap-5 border border-white/10 hover:border-cs-cyan/30 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1.5 transition-all duration-500">
              <div className="flex-1">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-[11px] text-cs-text-secondary font-semibold flex items-center gap-1.5 tracking-wide uppercase">
                    <div className="w-1.5 h-1.5 rounded-full bg-cs-cyan animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                    AI Model Confidence
                  </span>
                </div>
                <div className="h-1.5 w-full bg-cs-surface-mid rounded-full overflow-hidden mt-3">
                  <div className="h-full bg-cs-cyan rounded-full w-[92%] shadow-[0_0_10px_#06B6D4]" />
                </div>
              </div>
              <div className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">92%</div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function LogoStrip() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  const logos = ['Kiva', 'Lendible', 'Finstar', 'PayLater', 'Mukuru', 'Branch', 'FairMoney'];

  return (
    <section ref={ref} className="bg-[#080C14] border-y border-white/5 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.03)_0%,transparent_100%)] pointer-events-none" />
      <div className="container mx-auto px-8 relative z-10">
        <p className="text-center text-cs-text-muted text-[11px] tracking-[0.2em] uppercase mb-10 font-semibold">
          Trusted by Innovative Fintechs & Lenders
        </p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex flex-wrap justify-center items-center gap-x-12 lg:gap-x-20 gap-y-12"
        >
          {logos.map((logo, i) => (
            <div key={i} className="flex items-center gap-3 text-cs-text-muted/60 hover:text-white transition-all duration-300 cursor-pointer group grayscale hover:grayscale-0">
              <div className="w-7 h-7 rounded-lg bg-cs-text-muted/5 group-hover:bg-cs-cyan/10 flex items-center justify-center shrink-0 transition-all duration-300 border border-transparent group-hover:border-cs-cyan/30 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                <div className="w-2.5 h-2.5 bg-cs-text-muted/40 group-hover:bg-cs-cyan rounded-full transition-colors group-hover:shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
              </div>
              <span className="text-2xl font-bold tracking-tight opacity-80 group-hover:opacity-100 transition-opacity">{logo}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    {
      title: "AI-Powered Models",
      desc: "Proprietary ML models trained on alternative data for better decisioning.",
      icon: Brain,
      color: "text-cs-cyan"
    },
    {
      title: "Alternative Data",
      desc: "Unlock insights from mobile, utility, cashflow & more.",
      icon: Database,
      color: "text-cs-violet-light"
    },
    {
      title: "Real-time Decisions",
      desc: "Instant credit risk assessment via powerful APIs.",
      icon: Zap,
      color: "text-cs-amber"
    },
    {
      title: "Fair & Transparent",
      desc: "Explainable AI ensures fairness and regulatory compliance.",
      icon: Shield,
      color: "text-cs-green"
    }
  ];

  return (
    <section className="py-32 relative" ref={ref}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.08)_0%,transparent_70%)] pointer-events-none blur-3xl mix-blend-screen" />
      <div className="container mx-auto px-8 relative z-10">
        <div className="flex flex-col items-center text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="backdrop-blur-md bg-white/5 px-4 py-1.5 rounded-full mb-6 border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          >
            <span className="text-cs-cyan text-[11px] font-bold tracking-[0.2em] uppercase drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">Built for Impact</span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 font-space-grotesk tracking-tight">
            Smarter Scores. Bigger Impact.
          </h2>
          <p className="text-cs-text-secondary text-lg max-w-2xl">
            CreditSight+ helps lenders make faster, fairer decisions with deep AI insights designed for the next billion borrowers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                className="backdrop-blur-xl bg-[#0D1117]/60 p-8 rounded-[24px] transition-all duration-500 group cursor-pointer flex flex-col border border-white/10 hover:border-cs-cyan/30 hover:-translate-y-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-cs-cyan/10 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1A2235] to-[#0D1117] border border-white/10 flex items-center justify-center mb-8 group-hover:scale-105 transition-transform duration-500 shadow-[inset_0_2px_10px_rgba(255,255,255,0.05),0_8px_20px_rgba(0,0,0,0.3)] relative`}>
                  <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl ${feature.color.replace('text-', 'bg-')}/20`} />
                  <Icon size={28} className={`${feature.color} drop-shadow-[0_0_12px_rgba(255,255,255,0.4)] group-hover:drop-shadow-[0_0_15px_currentColor] relative z-10 transition-all duration-500`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 tracking-tight group-hover:text-cs-cyan-light transition-colors">{feature.title}</h3>
                <p className="text-cs-text-secondary text-sm leading-relaxed mb-8 flex-1 group-hover:text-cs-text-primary transition-colors">{feature.desc}</p>
                <div className="flex items-center gap-1.5 text-cs-cyan text-sm font-semibold group-hover:drop-shadow-[0_0_5px_rgba(6,182,212,0.5)] transition-all">
                  Learn more <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductPreview() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 relative overflow-hidden" ref={ref}>
      <div className="container mx-auto px-8">
        <div className="grid lg:grid-cols-2 gap-20 items-center">

          {/* Left: Mini Dashboard */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="relative w-full max-w-[600px] mx-auto"
          >
            {/* Background glow behind dashboard */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[140%] bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15)_0%,transparent_60%)] blur-[120px] rounded-[100%] pointer-events-none mix-blend-screen" />

            <motion.div
              animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="backdrop-blur-2xl bg-[#0D1117]/80 p-5 rounded-[24px] border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(6,182,212,0.15)] transform -rotate-1 relative z-10 w-full overflow-hidden after:absolute after:inset-0 after:bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)] after:pointer-events-none"
            >

              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-5 pb-5 border-b border-cs-border/50">
                <div className="flex items-center gap-2">
                  <Eye className="text-cs-cyan" size={18} />
                  <span className="text-white text-sm font-bold font-space-grotesk tracking-tight">CreditSight<span className="text-cs-cyan">+</span></span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-white text-sm font-semibold">Portfolio Overview</span>
                  <div className="bg-cs-surface-mid border border-cs-border px-3 py-1.5 flex items-center gap-2 text-xs text-cs-text-secondary rounded-lg font-medium">
                    This Month <ChevronDown size={14} />
                  </div>
                </div>
              </div>

              <div className="flex gap-6">
                {/* Mini Sidebar */}
                <div className="w-10 flex flex-col items-center gap-6 py-2 border-r border-cs-border/50">
                  <LayoutDashboard size={18} className="text-cs-cyan" />
                  <FileText size={18} className="text-cs-text-muted hover:text-white transition-colors cursor-pointer" />
                  <BarChart3 size={18} className="text-cs-text-muted hover:text-white transition-colors cursor-pointer" />
                  <div className="flex-1" />
                  <Settings size={18} className="text-cs-text-muted hover:text-white transition-colors cursor-pointer" />
                </div>

                {/* Dashboard Main Content */}
                <div className="flex-1 flex flex-col gap-5">
                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Applications', value: '12,540', delta: '+18.6%' },
                      { label: 'Approved', value: '7,842', delta: '+21.4%' },
                      { label: 'Avg. Credit Score', value: '701', delta: '+45 pts' },
                      { label: 'Approval Rate', value: '62.4%', delta: '+9.3%' }
                    ].map((stat, i) => (
                      <div key={i} className="bg-[#151B2B] p-3 rounded-xl border border-cs-border/30">
                        <div className="text-[10px] text-cs-text-secondary mb-1.5 font-medium">{stat.label}</div>
                        <div className="text-[15px] font-bold text-white mb-1.5">{stat.value}</div>
                        <div className="text-[9px] text-cs-green font-semibold flex items-center gap-0.5">{stat.delta}</div>
                      </div>
                    ))}
                  </div>

                  {/* Score Distribution Chart Placeholder */}
                  <div className="bg-[#151B2B] p-4 rounded-xl border border-cs-border/30 h-[140px] relative flex flex-col">
                    <div className="text-[11px] font-medium text-cs-text-secondary mb-3">Score Distribution</div>
                    <div className="flex-1 relative w-full overflow-hidden">
                      <svg viewBox="0 0 400 100" className="w-full h-full preserve-3d" preserveAspectRatio="none">
                        <path d="M0,80 Q50,70 100,50 T200,20 T300,60 T400,90 L400,100 L0,100 Z" fill="url(#area-gradient-dashboard)" opacity="0.4" />
                        <path d="M0,80 Q50,70 100,50 T200,20 T300,60 T400,90" fill="none" stroke="#7C3AED" strokeWidth="2.5" />
                        <defs>
                          <linearGradient id="area-gradient-dashboard" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#151B2B] p-4 rounded-xl border border-cs-border/30">
                      <div className="text-[11px] font-medium text-cs-text-secondary mb-3">Top Risk Segments</div>
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-medium text-cs-text-secondary w-8">Low</span>
                          <div className="flex-1 h-1.5 bg-cs-surface rounded-full"><div className="h-full bg-cs-green rounded-full w-[52%]" /></div>
                          <span className="text-[9px] font-bold text-white w-6 text-right">52%</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-medium text-cs-text-secondary w-8">Med</span>
                          <div className="flex-1 h-1.5 bg-cs-surface rounded-full"><div className="h-full bg-cs-amber rounded-full w-[31%]" /></div>
                          <span className="text-[9px] font-bold text-white w-6 text-right">31%</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-medium text-cs-text-secondary w-8">High</span>
                          <div className="flex-1 h-1.5 bg-cs-surface rounded-full"><div className="h-full bg-cs-red rounded-full w-[17%]" /></div>
                          <span className="text-[9px] font-bold text-white w-6 text-right">17%</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-[#151B2B] p-4 rounded-xl border border-cs-border/30 flex flex-col items-center justify-center relative">
                      <div className="absolute top-3 left-4 text-[11px] font-medium text-cs-text-secondary">Model Performance</div>
                      <div className="relative w-20 h-12 mt-6 overflow-hidden">
                        <svg viewBox="0 0 100 50" className="w-full h-full">
                          <path d="M10,45 A40,40 0 0,1 90,45" fill="none" stroke="#1A2235" strokeWidth="10" strokeLinecap="round" />
                          <path d="M10,45 A40,40 0 0,1 90,45" fill="none" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" strokeDasharray="125 125" strokeDashoffset="15" />
                        </svg>
                        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center">
                          <span className="text-[9px] font-bold text-cs-text-muted mb-0.5">AUC</span>
                          <span className="text-base font-black text-white leading-none">0.89</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Avatar row */}
                  <div className="flex items-center gap-3 mt-1 pt-4 border-t border-cs-border/30">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cs-cyan to-cs-violet flex items-center justify-center text-[9px] font-black text-white shadow-glow-cyan">AK</div>
                    <div className="text-[11px] text-cs-text-secondary">
                      <span className="text-white font-semibold">Aisha Khan</span>, Admin
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right: Value Prop */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col gap-8"
          >
            <div>
              <div className="inline-block backdrop-blur-md bg-white/5 px-4 py-1.5 rounded-full border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.3)]">
                <span className="text-cs-cyan text-[11px] font-bold tracking-[0.2em] uppercase drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">
                  Powerful. Intuitive. Actionable.
                </span>
              </div>
            </div>
            <h2 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white font-space-grotesk leading-[1.1] tracking-tight">
              Everything you need to make better credit decisions.
            </h2>
            <motion.div
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.15 } } }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="flex flex-col gap-5 mt-2"
            >
              {[
                'End-to-end credit lifecycle management',
                'Customizable scorecards & rules engine',
                'Advanced portfolio analytics & reporting',
                'Seamless API integrations with your stack'
              ].map((bullet, i) => (
                <motion.div
                  key={i}
                  variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                  transition={{ type: "spring", stiffness: 100, damping: 20 }}
                  className="flex items-center gap-4 group cursor-default"
                >
                  <div className="w-6 h-6 rounded-full bg-cs-cyan/10 border border-cs-cyan/30 flex items-center justify-center shrink-0 group-hover:bg-cs-cyan/20 group-hover:border-cs-cyan/50 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all duration-300">
                    <Check size={14} className="text-cs-cyan group-hover:drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all duration-300" />
                  </div>
                  <span className="text-cs-text-primary text-lg group-hover:text-white transition-colors duration-300">{bullet}</span>
                </motion.div>
              ))}
            </motion.div>
            <div className="mt-6">
              <motion.div variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
                <Link href="/signup" className="gradient-bg text-white px-8 py-4 rounded-full font-semibold shadow-[0_4px_14px_rgba(124,58,237,0.4)] hover:-translate-y-1 hover:shadow-[0_8px_24px_rgba(124,58,237,0.6)] transition-all duration-300 flex items-center gap-2 w-fit text-lg group">
                  Explore the Platform <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function SecuritySection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <section className="py-20 pb-40 relative" ref={ref}>
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-6xl h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.08)_0%,transparent_70%)] pointer-events-none blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="container mx-auto px-8 relative z-10"
      >
        <div className="backdrop-blur-xl bg-[#0D1117]/60 max-w-5xl mx-auto p-8 lg:p-12 rounded-[24px] border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.2)] flex flex-col lg:flex-row items-center gap-12 relative overflow-hidden group hover:border-cs-cyan/30 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(6,182,212,0.15)] transition-all duration-500">

          <div className="absolute -top-32 -right-32 w-[400px] h-[400px] bg-cs-cyan/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-cs-cyan/15 transition-colors duration-700 mix-blend-screen" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-cs-violet/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-cs-violet/15 transition-colors duration-700 mix-blend-screen" />

          <div className="flex-1 flex gap-8 items-start relative z-10">
            <div className="relative">
              <div className="absolute inset-0 bg-cs-cyan/20 blur-[30px] rounded-full pointer-events-none" />
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1A2235] to-[#111827] border border-white/10 flex items-center justify-center shrink-0 shadow-[inset_0_2px_10px_rgba(255,255,255,0.05),0_10px_20px_rgba(0,0,0,0.4)] relative z-10 group-hover:scale-105 transition-transform duration-500">
                <Lock size={36} className="text-cs-cyan drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]" />
              </div>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-white mb-3 font-space-grotesk tracking-tight">Security. Privacy. Trust.</h3>
              <p className="text-cs-text-secondary text-base mb-5 leading-relaxed">
                Enterprise-grade security with end-to-end encryption and strict data privacy controls. We protect your data so you can focus on growth.
              </p>
              <div className="flex items-center gap-1.5 text-cs-cyan font-semibold cursor-pointer group/link w-fit">
                Learn more about our security <ArrowRight size={16} className="group-hover/link:translate-x-1.5 transition-transform" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-5 justify-center relative z-10">
            {[
              { label: 'SOC 2', sub: 'Type II', icon: Shield },
              { label: 'ISO', sub: '27001', icon: Lock },
              { label: 'GDPR', sub: 'Compliant', icon: Check }
            ].map((badge, i) => {
              const Icon = badge.icon;
              return (
                <div key={i} className="backdrop-blur-xl bg-[#111827]/60 px-6 py-5 rounded-[16px] flex items-center gap-4 border border-white/10 min-w-[160px] shadow-[0_4px_15px_rgba(0,0,0,0.2)] hover:-translate-y-1 hover:border-cs-cyan/30 hover:shadow-[0_12px_30px_rgba(0,0,0,0.4),0_0_20px_rgba(6,182,212,0.15)] transition-all duration-300 cursor-default group/badge">
                  <Icon size={24} className="text-cs-text-muted group-hover/badge:text-cs-cyan transition-colors duration-300 group-hover/badge:drop-shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
                  <div className="flex flex-col">
                    <span className="text-white font-bold text-base leading-tight mb-0.5 group-hover/badge:text-cs-cyan-light transition-colors duration-300">{badge.label}</span>
                    <span className="text-cs-text-muted text-xs font-medium uppercase tracking-wider group-hover/badge:text-cs-text-secondary transition-colors duration-300">{badge.sub}</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#080C14] border-t border-white/5 pt-20 pb-8 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-cs-cyan/20 to-transparent" />
      <div className="container mx-auto px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <Eye className="text-cs-cyan" size={28} />
              <span className="text-white font-bold text-2xl font-space-grotesk tracking-tight">
                CreditSight<span className="text-cs-cyan align-super text-sm font-black">+</span>
              </span>
            </div>
            <p className="text-cs-text-muted text-sm max-w-sm mb-8 leading-relaxed">
              AI-powered alternative credit scoring for gig workers and informal earners in emerging markets. Unlocking financial inclusion through smarter data.
            </p>
            <div className="flex items-center gap-5 text-cs-text-muted">
              <a href="#" className="hover:text-white transition-all duration-300 hover:-translate-y-1 bg-white/5 p-2 rounded-lg border border-white/5 hover:border-cs-cyan/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]"><Twitter size={20} /></a>
              <a href="#" className="hover:text-white transition-all duration-300 hover:-translate-y-1 bg-white/5 p-2 rounded-lg border border-white/5 hover:border-cs-cyan/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]"><Linkedin size={20} /></a>
              <a href="#" className="hover:text-white transition-all duration-300 hover:-translate-y-1 bg-white/5 p-2 rounded-lg border border-white/5 hover:border-cs-cyan/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]"><Github size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Product</h4>
            <ul className="flex flex-col gap-4 text-sm text-cs-text-muted">
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Alternative Scoring</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">API Platform</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Decision Engine</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Portfolio Analytics</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Company</h4>
            <ul className="flex flex-col gap-4 text-sm text-cs-text-muted">
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">About Us</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Careers</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Blog</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Contact Sales</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Partners</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="flex flex-col gap-4 text-sm text-cs-text-muted">
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Terms of Service</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Security</a></li>
              <li><a href="#" className="hover:text-cs-cyan-light hover:translate-x-1 transition-all duration-300 inline-block">Compliance</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 mt-8">
          <p className="text-cs-text-muted text-sm">
            © 2026 CreditSight+. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cs-bg text-cs-text-primary selection:bg-cs-cyan selection:text-cs-bg font-inter">
      <Navbar />
      <main>
        <HeroSection />
        <LogoStrip />
        <FeaturesSection />
        <ProductPreview />
        <SecuritySection />
      </main>
      <Footer />
    </div>
  );
}
